#!/usr/bin/env python3
"""
Refreshes data.json from API-Football (https://www.api-football.com/).

Needs the API key in the API_FOOTBALL_KEY environment variable (a GitHub
Actions secret). Uses the Python standard library only.

Request budget per run (free plan allows 100/day):
  1  team lookup (Motor Lublin)
  1-2 Motor fixtures for the season (plus the previous season early on)
  1  head-to-head for the next fixture
  1  Ekstraklasa standings
  1-2 Manchester United fixtures for the season
  2  per newly finished Motor match (statistics + goal events), max 5 matches
Typically 6-8 requests.

Exits with a non-zero status on any API or network error so the workflow run
shows as failed instead of silently doing nothing.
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
BASE = "https://v3.football.api-sports.io"

EKSTRAKLASA_ID = 106
MAN_UTD_ID = 33
MOTOR_NAME = "Motor Lublin"
UTD_NAME = "Manchester United"

FINISHED = {"FT", "AET", "PEN"}
SCHEDULED = {"NS", "TBD"}
MAX_ATTEMPTS = 3

requests_made = 0


class ApiError(RuntimeError):
    pass


def api(path: str, **params) -> list:
    """Call an API-Football endpoint and return its `response` list."""
    global requests_made
    key = (os.environ.get("API_FOOTBALL_KEY") or "").strip()
    if not key:
        raise ApiError("API_FOOTBALL_KEY is not set (add it as a repository secret).")

    url = f"{BASE}/{path}?{urllib.parse.urlencode(params)}"
    last_exc: Exception | None = None
    for attempt in range(1, MAX_ATTEMPTS + 1):
        req = urllib.request.Request(
            url, headers={"x-apisports-key": key, "Accept": "application/json"}
        )
        try:
            requests_made += 1
            with urllib.request.urlopen(req, timeout=20) as resp:
                body = json.loads(resp.read().decode("utf-8"))
            errors = body.get("errors")
            if errors:
                # API-Football reports bad keys, plan limits and rate limits here
                # with HTTP 200, as either a dict or a list.
                raise ApiError(f"{path}: API error: {errors}")
            return body.get("response") or []
        except urllib.error.HTTPError as exc:
            last_exc = exc
            if exc.code not in (429, 500, 502, 503, 504):
                raise ApiError(f"{path}: HTTP {exc.code}") from exc
        except (urllib.error.URLError, TimeoutError) as exc:
            last_exc = exc
        if attempt < MAX_ATTEMPTS:
            print(f"{path}: request failed ({last_exc}); retrying in {2 ** attempt}s")
            time.sleep(2 ** attempt)
    raise ApiError(f"{path}: giving up after {MAX_ATTEMPTS} attempts: {last_exc}")


# --- helpers ---------------------------------------------------------------


def current_season(now: datetime) -> int:
    """API-Football names a European season by the year it starts in."""
    return now.year if now.month >= 7 else now.year - 1


def to_utc_iso(date_str: str) -> str:
    dt = datetime.fromisoformat(date_str)
    if dt.tzinfo is None:
        dt = dt.replace(tzinfo=timezone.utc)
    return dt.astimezone(timezone.utc).strftime("%Y-%m-%dT%H:%M:%SZ")


def round_label(raw: str | None) -> str:
    # "Regular Season - 18" -> "Round 18"; keep other labels (cup rounds) as-is.
    if not raw:
        return ""
    if raw.startswith("Regular Season - "):
        return "Round " + raw.rsplit("- ", 1)[1]
    return raw


def team_name(team: dict) -> str:
    if team.get("id") == MAN_UTD_ID:
        return UTD_NAME
    name = team.get("name") or ""
    return MOTOR_NAME if "motor lublin" in name.lower() else name


def comp_name(fx: dict) -> str:
    name = fx["league"].get("name") or ""
    return "Ekstraklasa" if fx["league"].get("id") == EKSTRAKLASA_ID else name


def status(fx: dict) -> str:
    return fx["fixture"]["status"]["short"]


def kickoff(fx: dict) -> str:
    return fx["fixture"]["date"]


def season_fixtures(team_id: int, season: int, want_finished: int) -> list:
    """All fixtures for a team this season, adding last season if too few results."""
    fixtures = api("fixtures", team=team_id, season=season)
    if sum(status(f) in FINISHED for f in fixtures) < want_finished:
        fixtures += api("fixtures", team=team_id, season=season - 1)
    return sorted(fixtures, key=kickoff)


def finished(fixtures: list) -> list:
    return sorted((f for f in fixtures if status(f) in FINISHED), key=kickoff, reverse=True)


def upcoming(fixtures: list, now: datetime) -> list:
    return [
        f
        for f in fixtures
        if status(f) in SCHEDULED and datetime.fromisoformat(kickoff(f)) > now
    ]


def score(fx: dict) -> tuple[int, int]:
    goals = fx["goals"]
    return int(goals["home"] or 0), int(goals["away"] or 0)


def venue_parts(fx: dict) -> tuple[str, str]:
    v = fx["fixture"].get("venue") or {}
    return v.get("name") or "", v.get("city") or ""


# --- Motor Lublin ----------------------------------------------------------


STAT_MAP = [
    # (API type, label used by the site, suffix)
    ("Ball Possession", "Possession", "%"),
    ("expected_goals", "Expected Goals (xG)", ""),
    ("Total Shots", "Total Shots", ""),
    ("Shots on Goal", "Shots on Target", ""),
    ("Corner Kicks", "Corner Kicks", ""),
    ("Fouls", "Fouls", ""),
    ("Passes %", "Pass Accuracy", "%"),
    ("Yellow Cards", "Yellow Cards", ""),
    ("Red Cards", "Red Cards", ""),
]


def parse_stat(value) -> float | int:
    if value is None:
        return 0
    text = str(value).strip().rstrip("%")
    try:
        num = float(text)
    except ValueError:
        return 0
    return int(num) if num.is_integer() and "." not in text else round(num, 2)


def match_details(fx: dict) -> dict:
    fixture_id = fx["fixture"]["id"]
    home_id = fx["teams"]["home"]["id"]
    details: dict = {}

    stats = api("fixtures/statistics", fixture=fixture_id)
    by_team = {s["team"]["id"]: {i["type"]: i["value"] for i in s["statistics"]} for s in stats}
    if len(by_team) == 2:
        away_id = next(t for t in by_team if t != home_id)
        rows = []
        for api_type, label, suffix in STAT_MAP:
            h, a = by_team[home_id].get(api_type), by_team[away_id].get(api_type)
            if h is None and a is None:
                continue
            row = {"label": label, "home": parse_stat(h), "away": parse_stat(a)}
            if suffix:
                row["suffix"] = suffix
            rows.append(row)
        if rows:
            details["stats"] = rows

    events = api("fixtures/events", fixture=fixture_id)
    goals = {"home": [], "away": []}
    for ev in events:
        if ev.get("type") != "Goal" or ev.get("detail") == "Missed Penalty":
            continue
        t = ev["time"]
        minute = f"{t['elapsed']}+{t['extra']}'" if t.get("extra") else f"{t['elapsed']}'"
        player = (ev.get("player") or {}).get("name") or "Unknown"
        if ev.get("detail") == "Own Goal":
            player += " (OG)"
        side = "home" if ev["team"]["id"] == home_id else "away"
        goals[side].append({"player": player, "min": minute})
    if goals["home"] or goals["away"]:
        details["goals"] = goals
    return details


def build_recent(results: list, old_recent: list) -> list:
    # Match on date: API-Football spells some club names without Polish
    # characters, and Motor never plays twice on one day.
    old = {r["date"][:10]: r for r in old_recent}
    recent = []
    for fx in results[:5]:
        home, away = team_name(fx["teams"]["home"]), team_name(fx["teams"]["away"])
        date = kickoff(fx)[:10]
        hs, as_ = score(fx)
        name, city = venue_parts(fx)
        entry = {
            "home": home,
            "away": away,
            "homeScore": hs,
            "awayScore": as_,
            "date": date,
            "comp": comp_name(fx),
            "round": round_label(fx["league"].get("round")),
            "venue": f"{name}, {city}" if name and city else name,
        }
        prev = old.get(date)
        if prev and prev.get("stats"):
            # Already have details for this match: keep them (and the existing
            # team spellings) to save requests.
            for k in ("home", "away", "goals", "stats"):
                if k in prev:
                    entry[k] = prev[k]
        else:
            entry.update(match_details(fx))
        recent.append(entry)
    return recent


def build_fixture(fx: dict, old_fixtures: list) -> dict:
    home, away = team_name(fx["teams"]["home"]), team_name(fx["teams"]["away"])
    name, city = venue_parts(fx)
    out = {
        "home": home,
        "away": away,
        "dateUtc": to_utc_iso(kickoff(fx)),
        "comp": comp_name(fx),
        "round": round_label(fx["league"].get("round")),
        "venue": name,
        "city": city,
    }
    # Keep hand-written notes (and Polish spellings) for fixtures we already
    # knew about, matched by date.
    for old in old_fixtures:
        if (old.get("dateUtc") or "")[:10] == out["dateUtc"][:10]:
            for k in ("home", "away", "city", "note"):
                if old.get(k):
                    out[k] = old[k]
            break
    return out


def build_h2h(motor_id: int, opp_id: int, date_before: str) -> list:
    games = api("fixtures/headtohead", h2h=f"{motor_id}-{opp_id}")
    games = [g for g in finished(games) if kickoff(g) < date_before][:4]
    out = []
    for g in games:
        hs, as_ = score(g)
        out.append(
            {
                "date": kickoff(g)[:10],
                "home": team_name(g["teams"]["home"]),
                "away": team_name(g["teams"]["away"]),
                "score": f"{hs}–{as_}",
            }
        )
    return out


def build_standings(season: int, motor_id: int) -> list:
    resp = api("standings", league=EKSTRAKLASA_ID, season=season)
    if not resp:
        return []
    table = resp[0]["league"]["standings"][0]
    motor_pos = next((r["rank"] for r in table if r["team"]["id"] == motor_id), None)
    keep = [r for r in table if r["rank"] <= 3]
    if motor_pos:
        keep += [r for r in table if abs(r["rank"] - motor_pos) <= 2 and r["rank"] > 3]
    out = []
    for r in sorted(keep, key=lambda r: r["rank"]):
        row = {
            "pos": r["rank"],
            "team": team_name(r["team"]),
            "played": r["all"]["played"],
            "gd": f"{r['goalsDiff']:+d}" if r["goalsDiff"] else "0",
            "pts": r["points"],
        }
        desc = (r.get("description") or "").lower()
        if any(w in desc for w in ("champions", "europa", "conference")):
            row["zone"] = "europe"
        if r["team"]["id"] == motor_id:
            row["isMotor"] = True
        out.append(row)
    return out


def update_motor(data: dict, season: int, now: datetime) -> None:
    teams = api("teams", search="Motor Lublin")
    motor = next((t["team"] for t in teams if "motor lublin" in t["team"]["name"].lower()), None)
    if not motor:
        raise ApiError("Could not find Motor Lublin in API-Football.")
    motor_id = motor["id"]

    fixtures = season_fixtures(motor_id, season, want_finished=5)
    results = finished(fixtures)
    if results:
        data["recent"] = build_recent(results, data.get("recent") or [])

    future = upcoming(fixtures, now)
    old_next = data.get("nextMatch") or {}
    old_fixtures = (data.get("upcoming") or []) + [
        {
            "home": old_next.get("homeTeam"),
            "away": old_next.get("awayTeam"),
            "dateUtc": old_next.get("kickoffUtc"),
            "city": old_next.get("city"),
            "note": old_next.get("note"),
        }
    ]
    if future:
        nxt = build_fixture(future[0], old_fixtures)
        opp = future[0]["teams"]["away" if future[0]["teams"]["home"]["id"] == motor_id else "home"]
        data["nextMatch"] = {
            "homeTeam": nxt["home"],
            "awayTeam": nxt["away"],
            "competition": nxt["round"] or nxt["comp"],
            "comp": nxt["comp"],
            "kickoffUtc": nxt["dateUtc"],
            "venue": nxt["venue"],
            "city": nxt["city"],
            "h2h": build_h2h(motor_id, opp["id"], kickoff(future[0])),
        }
        if nxt.get("note"):
            data["nextMatch"]["note"] = nxt["note"]
        data["upcoming"] = [build_fixture(f, old_fixtures) for f in future[1:6]]

    standings = build_standings(season, motor_id)
    if standings:
        data["standings"] = standings


# --- Manchester United -----------------------------------------------------


def update_utd(data: dict, season: int, now: datetime) -> None:
    utd = data.setdefault("manUtd", {})
    fixtures = season_fixtures(MAN_UTD_ID, season, want_finished=5)
    results = finished(fixtures)

    def outcome(fx: dict) -> str:
        hs, as_ = score(fx)
        mine, theirs = (hs, as_) if fx["teams"]["home"]["id"] == MAN_UTD_ID else (as_, hs)
        return "W" if mine > theirs else "L" if mine < theirs else "D"

    if results:
        last = results[0]
        hs, as_ = score(last)
        utd["lastMatch"] = {
            "home": team_name(last["teams"]["home"]),
            "away": team_name(last["teams"]["away"]),
            "homeScore": hs,
            "awayScore": as_,
            "date": kickoff(last)[:10],
            "comp": comp_name(last),
        }
        utd["form"] = [outcome(f) for f in results[:5]]
        win = next((f for f in results if outcome(f) == "W"), None)
        if win:
            utd["lastWinDate"] = kickoff(win)[:10]

    future = upcoming(fixtures, now)
    if future:
        fx = future[0]
        home, away = team_name(fx["teams"]["home"]), team_name(fx["teams"]["away"])
        name, city = venue_parts(fx)
        old = utd.get("nextMatch") or {}
        nxt = {
            "home": home,
            "away": away,
            "kickoffUtc": to_utc_iso(kickoff(fx)),
            "venue": f"{name}, {city}" if name and city else name,
            "comp": comp_name(fx),
        }
        if (old.get("home"), old.get("away")) == (home, away) and old.get("broadcast"):
            nxt["broadcast"] = old["broadcast"]
        utd["nextMatch"] = nxt


# --- main ------------------------------------------------------------------


def main() -> int:
    original = json.loads(DATA_PATH.read_text(encoding="utf-8"))
    data = json.loads(json.dumps(original))
    now = datetime.now(timezone.utc)
    season = current_season(now)

    try:
        update_motor(data, season, now)
        update_utd(data, season, now)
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
