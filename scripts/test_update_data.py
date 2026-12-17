import unittest
from datetime import datetime, timezone
from unittest.mock import patch

from scripts import update_data


OLD_KICKOFF = "2027-01-30T17:00:00Z"
OFFICIAL_KICKOFF = "2027-02-01T18:00:00Z"
BEFORE_MATCH = datetime(2026, 12, 17, tzinfo=timezone.utc)
IDS = {"motor": "147435"}


def feed_fixture(kickoff):
    return {
        "_iso": kickoff,
        "strHomeTeam": "Jagiellonia Bialystok",
        "strAwayTeam": "Motor Lublin",
        "strLeague": "Polish Ekstraklasa",
        # The feed can omit round information.
    }


class MotorFixtureTests(unittest.TestCase):
    def load_data(self, kickoff=OFFICIAL_KICKOFF):
        return {
            "nextMatch": {
                "homeTeam": "Jagiellonia Białystok",
                "awayTeam": "Motor Lublin",
                "competition": "Round 19",
                "comp": "Ekstraklasa",
                "kickoffUtc": kickoff,
                "note": "First match after the winter break.",
            },
            "upcoming": [
                {"home": "Motor Lublin", "away": "Pogoń Szczecin", "dateUtc": "2027-02-06T16:30:00Z"},
            ],
        }

    def refresh(self, data, *feed_dates):
        with patch.object(update_data, "team_events", return_value=([], list(map(feed_fixture, feed_dates)))):
            update_data.update_motor(data, IDS, "2026-2027", BEFORE_MATCH)
        match = data["nextMatch"]
        self.assertEqual(match["kickoffUtc"], OFFICIAL_KICKOFF)
        self.assertEqual(match["homeTeam"], "Jagiellonia Białystok")
        self.assertEqual(match["competition"], "Round 19")
        self.assertIn("winter break", match["note"])
        self.assertFalse(any(f["home"].startswith("Jagiellonia") for f in data["upcoming"]))
        self.assertEqual(data["upcoming"][0]["home"], "Motor Lublin")

    def test_stale_feed_does_not_restore_old_kickoff(self):
        self.refresh(self.load_data(), OLD_KICKOFF)

    def test_corrected_feed_replaces_stale_saved_fixture(self):
        self.refresh(self.load_data(OLD_KICKOFF), OFFICIAL_KICKOFF)

    def test_both_feed_dates_produce_one_fixture(self):
        self.refresh(self.load_data(OLD_KICKOFF), OLD_KICKOFF, OFFICIAL_KICKOFF)

    def test_other_matches_and_dates_are_not_overridden(self):
        normalize = update_data.motor_fixture_kickoff
        self.assertEqual(normalize(OLD_KICKOFF, "Pogoń Szczecin", "Motor Lublin", "Ekstraklasa"), OLD_KICKOFF)
        new_date = "2027-02-02T18:00:00Z"
        self.assertEqual(normalize(new_date, "Jagiellonia Białystok", "Motor Lublin", "Ekstraklasa"), new_date)
