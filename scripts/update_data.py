#!/usr/bin/env python3
"""
Refreshes data.json from TheSportsDB (https://www.thesportsdb.com/).

Uses the free test key "123" unless a premium key is supplied in the
THESPORTSDB_API_KEY environment variable (a GitHub Actions secret).
(The old free key "3" has been permanently disabled by TheSportsDB.)
Standard library only.

Core data (team lookup, Motor's and Man Utd's matches) must load or the
script exits non-zero so the workflow run shows as failed. Extras (league
table, match stats, goalscorers) are skipped with a log line if the key
doesn't cover them.
"""
from __future__ import annotations

import json
import os
import sys
import time
import urllib.error
import urllib.parse
import urllib.request
from datetime import datetime, timezone
from pathlib import Path

DATA_PATH = Path(__file__).resolve().parent.parent / "data.json"
API_KEY = (os.environ.get("THESPORTSDB_API_KEY") or "").strip() or "123"
BASE = f"https://www.thesportsdb.com/api/v1/json/{API_KEY}"

MOTOR_NAME = "Motor Lublin"
UTD_NAME = "Manchester United"
MAX_ATTEMPTS = 3

requests_made = 0


class ApiError(RuntimeError):
    pass


def api(endpoint: str, **params) -> dict:
    global requests_made
    url = f"{BASE}/{endpoint}?{urllib.parse.urlencode(params)}"
    last_exc: Exception | None = None
    for attempt in range(1, MAX_ATTEMPTS + 1):
        req = urllib.request.Request(
            url, headers={"User-Agent": "Mozilla/5.0 (match-tracker)", "Accept": "application/json"}
        )
        try:
            requests_made += 1
            with urllib.request.urlopen(req, timeout=20) as resp:
                text = resp.read().decode("utf-8")
            try:
                return json.loads(text) or {}
            except json.JSONDecodeError:
                raise ApiError(f"{endpoint}: not JSON: {text[:200]!r}")
        except urllib.error.HTTPError as exc:
            last_exc = exc
            body = exc.read().decode("utf-8", "replace")[:200] if exc.fp else ""
            if exc.code not in (429, 500, 502, 503, 504):
                raise ApiError(f"{endpoint}: HTTP {exc.code}: {body!r}") from exc
        except (urllib.error.URLError, TimeoutError) as exc:
            last_exc = exc
        if attempt < MAX_ATTEMPTS:
            delay = 2 ** attempt * 2
            print(f"{endpoint}: request failed ({last_exc}); retrying in {delay}s")
            time.sleep(delay)
    raise ApiError(f"{endpoint}: giving up after {MAX_ATTEMPTS} attempts: {last_exc}")


def optional(label: str, fn, *args, **kwargs):
    """Run an extra lookup; log and return None if the key doesn't allow it."""
    try:
        return fn(*args, **kwargs)
    except ApiError as exc:
        print(f"Skipped {label}: {exc}")
        return None


# --- helpers ---------------------------------------------------------------


def season_label(now: datetime) -> str:
    start = now.year if now.month >= 7 else now.year - 1
    return f"{start}-{start + 1}"


def is_motor(name: str | None) -> bool:
    return "motor lublin" in (name or "").lower()


def clean_name(name: str | None) -> str:
    name = name or ""
    if is_motor(name):
        return MOTOR_NAME
    if name.lower() in ("manchester united", "man united", "manchester utd"):
        return UTD_NAME
    return name


def kickoff_iso(ev: dict) -> str | None:
    ts = ev.get("strTimestamp")
    if not ts:
        if not ev.get("dateEvent"):
            return None
        ts = f"{ev['dateEvent']}T{ev.get('strTime') or '00:00:00'}"
    try:
        dt = datetime.fromisoformat(ts.replace("Z", "+00:00"))
    except ValueError:
        return None
    if dt.tzinfo is None:
        dt = dt.replace(tzinfo=timezone.utc)
    return dt.astimezone(timezone.utc).strftime("%Y-%m-%dT%H:%M:%SZ")


def has_score(ev: dict) -> bool:
    return ev.get("intHomeScore") not in (None, "") and ev.get("intAwayScore") not in (None, "")


def round_label(ev: dict) -> str:
    r = ev.get("intRound")
    return f"Round {r}" if r not in (None, "", "0") else ""


def comp_name(ev: dict) -> str:
    league = ev.get("strLeague") or ""
    if "ekstraklasa" in league.lower():
        return "Ekstraklasa"
    return "Premier League" if league == "English Premier League" else league


def find_team(name: str) -> dict:
    teams = api("searchteams.php", t=name).get("teams") or []
    team = next((t for t in teams if name.lower() in (t.get("strTeam") or "").lower()), None)
    if not team:
        raise ApiError(f"searchteams.php: {name} not found")
    return team


def team_events(team_id: str, league_id: str | None, season: str, now: datetime) -> tuple[list, list]:
    """Return (finished newest-first, upcoming soonest-first) for a team."""
    events: dict[str, dict] = {}
    for endpoint, key in (("eventslast.php", "results"), ("eventsnext.php", "events")):
        got = optional(endpoint, api, endpoint, id=team_id)
        rows = (got or {}).get(key) or []
        print(f"{endpoint}: {len(rows)} events")
        for ev in rows:
            events[ev.get("idEvent") or id(ev)] = ev
    if league_id:
        got = optional("eventsseason.php", api, "eventsseason.php", id=league_id, s=season)
        rows = [
            ev
            for ev in (got or {}).get("events") or []
            if team_id in (ev.get("idHomeTeam"), ev.get("idAwayTeam"))
        ]
        print(f"eventsseason.php: {len(rows)} events for this team")
        for ev in rows:
            events[ev.get("idEvent") or id(ev)] = ev

    done, future = [], []
    for ev in events.values():
        iso = kickoff_iso(ev)
        if not iso:
            continue
        ev["_iso"] = iso
        if has_score(ev) and iso <= now.strftime("%Y-%m-%dT%H:%M:%SZ"):
            done.append(ev)
        elif not has_score(ev) and iso > now.strftime("%Y-%m-%dT%H:%M:%SZ"):
            future.append(ev)
    done.sort(key=lambda e: e["_iso"], reverse=True)
    future.sort(key=lambda e: e["_iso"])
    return done, future


# --- Motor Lublin ----------------------------------------------------------

STAT_MAP = {
    "ball possession": ("Possession", "%"),
    "expected goals": ("Expected Goals (xG)", ""),
    "total shots": ("Total Shots", ""),
    "shots on goal": ("Shots on Target", ""),
    "shots on target": ("Shots on Target", ""),
    "corner kicks": ("Corner Kicks", ""),
    "fouls": ("Fouls", ""),
    "passes %": ("Pass Accuracy", "%"),
    "yellow cards": ("Yellow Cards", ""),
    "red cards": ("Red Cards", ""),
}


def num(value) -> int | float:
    text = str(value or "0").strip().rstrip("%")
    try:
        f = float(text)
    except ValueError:
        return 0
    return int(f) if f.is_integer() and "." not in text else round(f, 2)


def event_stats(event_id: str) -> list | None:
    rows = api("lookupeventstats.php", id=event_id).get("eventstats") or []
    out, seen = [], set()
    for r in rows:
        mapped = STAT_MAP.get((r.get("strStat") or "").lower())
        if not mapped or mapped[0] in seen:
            continue
        seen.add(mapped[0])
        row = {"label": mapped[0], "home": num(r.get("intHome")), "away": num(r.get("intAway"))}
        if mapped[1]:
            row["suffix"] = mapped[1]
        out.append(row)
    return out or None


def event_goals(event_id: str) -> dict | None:
    rows = api("lookuptimeline.php", id=event_id).get("timeline") or []
    goals = {"home": [], "away": []}
    for r in rows:
        if (r.get("strTimeline") or "").lower() != "goal":
            continue
        detail = (r.get("strTimelineDetail") or "").lower()
        if "missed" in detail:
            continue
        player = r.get("strPlayer") or "Unknown"
        if "own" in detail:
            player += " (OG)"
        side = "home" if (r.get("strHome") or "").lower() == "yes" else "away"
        goals[side].append({"player": player, "min": f"{r.get('intTime') or '?'}'"})
    return goals if goals["home"] or goals["away"] else None


def build_recent(results: list, old_recent: list) -> list:
    # Match existing entries by date so hand-entered details and Polish
    # spellings are kept and no requests are spent re-fetching them.
    old = {r["date"][:10]: r for r in old_recent}
    out = []
    for ev in results[:5]:
        date = ev["_iso"][:10]
        venue = ev.get("strVenue") or ""
        entry = {
            "home": clean_name(ev.get("strHomeTeam")),
            "away": clean_name(ev.get("strAwayTeam")),
            "homeScore": int(ev["intHomeScore"]),
            "awayScore": int(ev["intAwayScore"]),
            "date": date,
            "comp": comp_name(ev),
            "round": round_label(ev),
            "venue": venue,
        }
        prev = old.get(date)
        if prev:
            for k in ("home", "away", "venue", "goals", "stats"):
                if prev.get(k):
                    entry[k] = prev[k]
        if "stats" not in entry and ev.get("idEvent"):
            stats = optional("match stats", event_stats, ev["idEvent"])
            if stats:
                entry["stats"] = stats
        if "goals" not in entry and ev.get("idEvent"):
            goals = optional("goalscorers", event_goals, ev["idEvent"])
            if goals:
                entry["goals"] = goals
        out.append(entry)
    return out


def build_fixture(ev: dict, old_fixtures: list) -> dict:
    out = {
        "home": clean_name(ev.get("strHomeTeam")),
        "away": clean_name(ev.get("strAwayTeam")),
        "dateUtc": ev["_iso"],
        "comp": comp_name(ev),
        "round": round_label(ev),
        "venue": ev.get("strVenue") or "",
        "city": ev.get("strCity") or "",
    }
    for old in old_fixtures:
        if (old.get("dateUtc") or "")[:10] == out["dateUtc"][:10]:
            for k in ("home", "away", "venue", "city", "note"):
                if old.get(k):
                    out[k] = old[k]
            break
    return out


def build_standings(league_id: str, season: str, motor_id: str) -> list | None:
    table = api("lookuptable.php", l=league_id, s=season).get("table") or []
    print(f"lookuptable.php: {len(table)} rows")
    if not table:
        return None
    rows = sorted(table, key=lambda r: int(r.get("intRank") or 99))
    motor_pos = next((int(r["intRank"]) for r in rows if r.get("idTeam") == motor_id), None)
    if motor_pos is None:
        print("Motor Lublin not in returned table (test key may return only part of it); keeping old table")
        return None
    out = []
    for r in rows:
        pos = int(r.get("intRank") or 0)
        if pos > 3 and abs(pos - motor_pos) > 2:
            continue
        gd = int(r.get("intGoalDifference") or 0)
        row = {
            "pos": pos,
            "team": clean_name(r.get("strTeam")),
            "played": int(r.get("intPlayed") or 0),
            "gd": f"{gd:+d}" if gd else "0",
            "pts": int(r.get("intPoints") or 0),
        }
        desc = (r.get("strDescription") or "").lower()
        if any(w in desc for w in ("champions", "europa", "conference")) or (not desc and pos <= 3):
            row["zone"] = "europe"
        if r.get("idTeam") == motor_id:
            row["isMotor"] = True
        out.append(row)
    return out


def h2h_from(results: list, opponent_id: str, before: str) -> list:
    out = []
    for ev in results:
        if opponent_id in (ev.get("idHomeTeam"), ev.get("idAwayTeam")) and ev["_iso"] < before:
            out.append(
                {
                    "date": ev["_iso"][:10],
                    "home": clean_name(ev.get("strHomeTeam")),
                    "away": clean_name(ev.get("strAwayTeam")),
                    "score": f"{ev['intHomeScore']}–{ev['intAwayScore']}",
                }
            )
    return out[:4]


def update_motor(data: dict, season: str, now: datetime) -> None:
    team = find_team(MOTOR_NAME)
    motor_id, league_id = team["idTeam"], team.get("idLeague")
    print(f"Motor Lublin id={motor_id} league={league_id} ({team.get('strLeague')}) season={season}")

    results, future = team_events(motor_id, league_id, season, now)
    if not results and not future:
        raise ApiError("No Motor Lublin matches returned at all")

    if results:
        data["recent"] = build_recent(results, data.get("recent") or [])

    old_next = data.get("nextMatch") or {}
    old_fixtures = (data.get("upcoming") or []) + [
        {
            "home": old_next.get("homeTeam"),
            "away": old_next.get("awayTeam"),
            "dateUtc": old_next.get("kickoffUtc"),
            "venue": old_next.get("venue"),
            "city": old_next.get("city"),
            "note": old_next.get("note"),
        }
    ]
    if future:
        ev = future[0]
        nxt = build_fixture(ev, old_fixtures)
        same_match = (old_next.get("kickoffUtc") or "")[:10] == nxt["dateUtc"][:10]
        opp_id = ev.get("idAwayTeam") if ev.get("idHomeTeam") == motor_id else ev.get("idHomeTeam")
        h2h = h2h_from(results, opp_id, nxt["dateUtc"]) if opp_id else []
        data["nextMatch"] = {
            "homeTeam": nxt["home"],
            "awayTeam": nxt["away"],
            "competition": nxt["round"] or nxt["comp"],
            "comp": nxt["comp"],
            "kickoffUtc": nxt["dateUtc"],
            "venue": nxt["venue"],
            "city": nxt["city"],
            # Our own results only go back a few games; keep the richer
            # hand-entered list when it's still the same fixture.
            "h2h": old_next.get("h2h") if same_match and old_next.get("h2h") else h2h,
        }
        if nxt.get("note"):
            data["nextMatch"]["note"] = nxt["note"]
        data["upcoming"] = [build_fixture(e, old_fixtures) for e in future[1:6]]
    else:
        print("No upcoming Motor fixtures returned; keeping the existing next match")

    if league_id:
        standings = optional("league table", build_standings, league_id, season, motor_id)
        if standings:
            data["standings"] = standings


# --- Manchester United -----------------------------------------------------


def update_utd(data: dict, now: datetime) -> None:
    team = find_team(UTD_NAME)
    utd_id = team["idTeam"]
    results, future = team_events(utd_id, None, "", now)
    if not results and not future:
        raise ApiError("No Manchester United matches returned at all")
    utd = data.setdefault("manUtd", {})

    def outcome(ev: dict) -> str:
        hs, as_ = int(ev["intHomeScore"]), int(ev["intAwayScore"])
        mine, theirs = (hs, as_) if ev.get("idHomeTeam") == utd_id else (as_, hs)
        return "W" if mine > theirs else "L" if mine < theirs else "D"

    if results:
        if len(results) >= 5:
            utd["form"] = [outcome(e) for e in results[:5]]
        else:
            # Too few results returned: put the ones newer than our stored
            # last match in front of the existing form.
            prev_date = (utd.get("lastMatch") or {}).get("date") or ""
            new = [outcome(e) for e in results if e["_iso"][:10] > prev_date]
            utd["form"] = (new + (utd.get("form") or []))[:5]
        last = results[0]
        utd["lastMatch"] = {
            "home": clean_name(last.get("strHomeTeam")),
            "away": clean_name(last.get("strAwayTeam")),
            "homeScore": int(last["intHomeScore"]),
            "awayScore": int(last["intAwayScore"]),
            "date": last["_iso"][:10],
            "comp": comp_name(last),
        }
        win = next((e for e in results if outcome(e) == "W"), None)
        if win:
            utd["lastWinDate"] = win["_iso"][:10]

    if future:
        ev = future[0]
        old = utd.get("nextMatch") or {}
        venue = ev.get("strVenue") or ""
        nxt = {
            "home": clean_name(ev.get("strHomeTeam")),
            "away": clean_name(ev.get("strAwayTeam")),
            "kickoffUtc": ev["_iso"],
            "venue": venue,
            "comp": comp_name(ev),
        }
        if (old.get("kickoffUtc") or "")[:10] == nxt["kickoffUtc"][:10]:
            for k in ("venue", "broadcast"):
                if old.get(k):
                    nxt[k] = old[k]
        utd["nextMatch"] = nxt


# --- main ------------------------------------------------------------------


def main() -> int:
    original = json.loads(DATA_PATH.read_text(encoding="utf-8"))
    data = json.loads(json.dumps(original))
    now = datetime.now(timezone.utc)
    print(f"Using {'premium' if API_KEY != '123' else 'free test'} TheSportsDB key")

    try:
        update_motor(data, season_label(now), now)
        update_utd(data, now)
    except ApiError as exc:
        print(f"ERROR: {exc}", file=sys.stderr)
        print(f"Requests used this run: {requests_made}")
        return 1

    print(f"Requests used this run: {requests_made}")
    strip = lambda d: {k: v for k, v in d.items() if k != "updatedAt"}
    if strip(data) == strip(original):
        print("No newer match data found.")
        return 0
    data["updatedAt"] = now.strftime("%Y-%m-%dT%H:%M:%SZ")
    DATA_PATH.write_text(json.dumps(data, indent=2, ensure_ascii=False) + "\n", encoding="utf-8")
    print("Updated data.json")
    return 0


if __name__ == "__main__":
    sys.exit(main())
