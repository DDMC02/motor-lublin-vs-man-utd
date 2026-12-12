#!/usr/bin/env python3
"""
Fetches latest Motor Lublin and Manchester United fixtures/results from TheSportsDB
free public API and updates data.json only when newer matches are available.
Uses Python standard library only.
"""
import json
import os
import time
import urllib.error
import urllib.parse
import urllib.request
from datetime import datetime, timezone
from pathlib import Path

DATA_PATH = Path(__file__).resolve().parent.parent / "data.json"
# Use a personal TheSportsDB key (GitHub secret THESPORTSDB_API_KEY) when set;
# fall back to the shared free key "3".
API_KEY = (os.environ.get("THESPORTSDB_API_KEY") or "").strip() or "3"
BASE = f"https://www.thesportsdb.com/api/v1/json/{API_KEY}"

# TheSportsDB sits behind Cloudflare, which tends to reject non-browser clients
# from CI IP ranges with 403. Send ordinary browser-style headers.
HEADERS = {
    "User-Agent": (
        "Mozilla/5.0 (X11; Linux x86_64) AppleWebKit/537.36 "
        "(KHTML, like Gecko) Chrome/131.0.0.0 Safari/537.36"
    ),
    "Accept": "application/json, text/plain, */*",
    "Accept-Language": "en-GB,en;q=0.9,pl;q=0.8",
    "Referer": "https://www.thesportsdb.com/",
}
RETRY_STATUSES = {403, 429, 500, 502, 503, 504}
MAX_ATTEMPTS = 4


def fetch_json(url: str) -> dict:
    """GET a JSON URL, retrying transient/blocked responses with backoff."""
    last_exc: Exception | None = None
    for attempt in range(1, MAX_ATTEMPTS + 1):
        req = urllib.request.Request(url, headers=HEADERS)
        try:
            with urllib.request.urlopen(req, timeout=20) as resp:
                return json.loads(resp.read().decode("utf-8"))
        except urllib.error.HTTPError as exc:
            last_exc = exc
            if exc.code not in RETRY_STATUSES:
                raise
            retry_after = exc.headers.get("Retry-After") if exc.headers else None
            delay = int(retry_after) if retry_after and retry_after.isdigit() else 2 ** attempt
        except (urllib.error.URLError, TimeoutError) as exc:
            last_exc = exc
            delay = 2 ** attempt
        if attempt < MAX_ATTEMPTS:
            print(f"Request failed ({last_exc}); retry {attempt}/{MAX_ATTEMPTS - 1} in {delay}s")
            time.sleep(min(delay, 30))
    assert last_exc is not None
    raise last_exc


def find_team_id(name: str) -> str | None:
    q = urllib.parse.quote(name)
    data = fetch_json(f"{BASE}/searchteams.php?t={q}")
    for team in data.get("teams") or []:
        if name.lower() in (team.get("strTeam") or "").lower():
            return team.get("idTeam")
    return None


def main() -> None:
    data = json.loads(DATA_PATH.read_text(encoding="utf-8"))
    now = datetime.now(timezone.utc)
    changed = False

    # 1. Update Motor Lublin
    try:
        motor_id = find_team_id("Motor Lublin")
        if motor_id:
            next_ev = (fetch_json(f"{BASE}/eventsnext.php?id={motor_id}").get("events") or [])
            if next_ev:
                first = next_ev[0]
                iso = first.get("strTimestamp") or f"{first.get('dateEvent')}T{first.get('strTime') or '16:30:00'}Z"
                if not iso.endswith("Z"):
                    iso += "Z"
                try:
                    kickoff = datetime.fromisoformat(iso.replace("Z", "+00:00"))
                    if kickoff > now and iso != data["nextMatch"].get("kickoffUtc"):
                        data["nextMatch"]["homeTeam"] = first.get("strHomeTeam", data["nextMatch"]["homeTeam"])
                        data["nextMatch"]["awayTeam"] = first.get("strAwayTeam", data["nextMatch"]["awayTeam"])
                        data["nextMatch"]["kickoffUtc"] = iso
                        if first.get("intRound"):
                            data["nextMatch"]["competition"] = f"Round {first['intRound']}"
                        if first.get("strVenue"):
                            data["nextMatch"]["venue"] = first["strVenue"]
                        changed = True
                except ValueError:
                    pass

            last_ev = (fetch_json(f"{BASE}/eventslast.php?id={motor_id}").get("results") or [])
            latest_local = data["recent"][0]["date"] if data.get("recent") else ""
            for ev in last_ev:
                if ev.get("intHomeScore") is None or ev.get("intAwayScore") is None:
                    continue
                ev_date = ev.get("dateEvent") or ""
                if ev_date > latest_local:
                    entry = {
                        "home": ev.get("strHomeTeam", ""),
                        "away": ev.get("strAwayTeam", ""),
                        "homeScore": int(ev["intHomeScore"]),
                        "awayScore": int(ev["intAwayScore"]),
                        "date": ev_date,
                        "comp": ev.get("strLeague") or "Ekstraklasa",
                        "round": f"Round {ev['intRound']}" if ev.get("intRound") else "",
                        "venue": ev.get("strVenue") or "",
                    }
                    data["recent"].insert(0, entry)
                    data["recent"] = data["recent"][:5]
                    latest_local = ev_date
                    changed = True
    except Exception as exc:
        print(f"Motor Lublin sync skipped: {exc}")

    # 2. Update Manchester United
    try:
        utd_id = find_team_id("Manchester United")
        if utd_id:
            next_ev = (fetch_json(f"{BASE}/eventsnext.php?id={utd_id}").get("events") or [])
            if next_ev:
                first = next_ev[0]
                iso = first.get("strTimestamp") or f"{first.get('dateEvent')}T{first.get('strTime') or '15:00:00'}Z"
                if not iso.endswith("Z"):
                    iso += "Z"
                try:
                    kickoff = datetime.fromisoformat(iso.replace("Z", "+00:00"))
                    if kickoff > now and iso != data["manUtd"]["nextMatch"].get("kickoffUtc"):
                        data["manUtd"]["nextMatch"]["home"] = first.get("strHomeTeam", "")
                        data["manUtd"]["nextMatch"]["away"] = first.get("strAwayTeam", "")
                        data["manUtd"]["nextMatch"]["kickoffUtc"] = iso
                        if first.get("strVenue"):
                            data["manUtd"]["nextMatch"]["venue"] = first["strVenue"]
                        if first.get("strLeague"):
                            data["manUtd"]["nextMatch"]["comp"] = first["strLeague"]
                        changed = True
                except ValueError:
                    pass
    except Exception as exc:
        print(f"Manchester United sync skipped: {exc}")

    if changed:
        data["updatedAt"] = now.strftime("%Y-%m-%dT%H:%M:%SZ")
        DATA_PATH.write_text(json.dumps(data, indent=2, ensure_ascii=False) + "\n", encoding="utf-8")
        print("Updated data.json")
    else:
        print("No newer match data found.")


if __name__ == "__main__":
    main()
