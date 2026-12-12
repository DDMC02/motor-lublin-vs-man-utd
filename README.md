# Motor Lublin vs Manchester United

A mobile-first matchday web app tracking **Motor Lublin's** Ekstraklasa schedule, results, and league standing — paired with a **Manchester United** comparison desk and an interactive **"Did Motor win their last match?"** verdict checker.

**Live site:** https://ddmc02.github.io/motor-lublin-vs-man-utd/

## Features

- **Next Motor Fixture & Live Countdown**: Shows Motor Lublin's upcoming Ekstraklasa match in your local timezone with a live ticking countdown. Tap the card to open the fixture preview with recent head-to-head results and a one-tap **Add to Calendar (`.ics`)** download.
- **Last Match Verdict**:
  - **NO**: Giant **NO**, **"Manchester United better"** callout, a live **"days since Motor Lublin last won"** counter, and a synthesized **Sad Trombone** sound effect (with a mute toggle).
  - **YES**: Victory chime, **YES**, and **"Manchester United is still better"**.
  - **Shareable Receipt Card**: Generates a `1080×1080` PNG receipt card (`motor-verdict-receipt.png`) via your phone's native share sheet or direct download.
- **Tale of the Tape (Motor Lublin vs. Manchester United)**:
  - Side-by-side comparison of Last Match, Days Since Win, Last 5 Form, Next Match (clickable for fixture preview & calendar export), Major Trophies, European Cups, and Stadium Capacity.
  - **Trophy Cabinet Drawer**: Tap the trophies row for a full 8-category honour breakdown (`0` vs. `68`).
- **Interactive Match Centre**:
  - **Recent Results**: Tap any match to view goalscorers and opposing stat comparison bars (Possession, xG, Shots, Shots on Target, Corners, Fouls, Pass Accuracy, and Cards).
  - **Upcoming Fixtures**: Tap any fixture for stadium details, matchday context, and `.ics` calendar export.
  - **Ekstraklasa Table**: Current standings with Motor Lublin highlighted.
- **Mobile & Offline Ready (PWA)**:
  - Installable to iOS/Android Home Screen via `manifest.json` and custom split-club `icon.svg`.
  - Mobile bottom sheets with thumb swipe-down dismissal and a 3-way segmented tab bar.
  - Offline support via Service Worker (`sw.js`).
  - **EN / PL Language Toggle** persisted in `localStorage`.
- **Auto-Updating Data**:
  - Match data lives in `data.json` and is refreshed daily from [API-Football](https://www.api-football.com/) by `.github/workflows/update-matches.yml` (`scripts/update_data.py`).

## Running Locally

```bash
python3 -m http.server 8765
```

Then open `http://127.0.0.1:8765/` in your browser.
