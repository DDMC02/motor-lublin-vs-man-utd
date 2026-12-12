// Inline fallback data if data.json cannot be fetched (e.g., opened via file://)
const FALLBACK_DATA = {
  nextMatch: {
    homeTeam: "Motor Lublin",
    awayTeam: "Widzew Łódź",
    competition: "Round 18",
    comp: "PKO BP Ekstraklasa",
    kickoffUtc: "2026-12-12T16:30:00Z",
    venue: "Arena Lublin",
    city: "Lublin",
    note: "Final Ekstraklasa fixture of 2026 before the winter break. Motor will look to snap a three-match winless run at home.",
    h2h: [
      { date: "2026-07-26", home: "Widzew Łódź", away: "Motor Lublin", score: "2–2" },
      { date: "2026-04-26", home: "Widzew Łódź", away: "Motor Lublin", score: "2–0" },
      { date: "2025-10-24", home: "Motor Lublin", away: "Widzew Łódź", score: "3–0" },
      { date: "2025-04-19", home: "Widzew Łódź", away: "Motor Lublin", score: "1–2" },
    ],
  },
  upcoming: [],
  recent: [],
  standings: [],
  manUtd: {
    league: "Premier League",
    nextMatch: {
      home: "Crystal Palace",
      away: "Manchester United",
      kickoffUtc: "2026-12-13T19:00:00Z",
      venue: "Selhurst Park, London",
      comp: "Premier League",
      broadcast: "TNT Sports",
    },
    lastMatch: {
      home: "Manchester United",
      away: "Coventry City",
      homeScore: 3,
      awayScore: 1,
      date: "2026-12-05",
      comp: "Premier League",
    },
    lastWinDate: "2026-12-05",
    form: ["W", "L", "L", "L", "D"],
    majorTrophies: 68,
    europeanCups: 3,
    stadium: "Old Trafford",
    capacity: "74,310",
  },
  motorClub: {
    majorTrophies: 0,
    europeanCups: 0,
    stadium: "Arena Lublin",
    capacity: "15,247",
  },
};

const TROPHY_BREAKDOWN = [
  { key: "leagueTitles", motor: 0, utd: 20 },
  { key: "faCup", motor: 0, utd: 13 },
  { key: "leagueCup", motor: 0, utd: 6 },
  { key: "ucl", motor: 0, utd: 3 },
  { key: "uel", motor: 0, utd: 1 },
  { key: "uefaOther", motor: 0, utd: 2 },
  { key: "worldClub", motor: 0, utd: 2 },
  { key: "communityShield", motor: 0, utd: 21 },
];

const I18N = {
  en: {
    locale: undefined,
    brandLeague: "Ekstraklasa Tracker & Superiority Desk",
    nextFixture: "Next Motor Fixture",
    home: "Home",
    away: "Away",
    kickoffIn: "Kickoff in",
    lastMatchCheck: "Last Match Check",
    checkWinBtn: "Did Motor win their last match?",
    soundOn: "Sound: On",
    soundMuted: "Sound: Muted",
    yesWord: "YES",
    noWord: "NO",
    manUtdBetter: "Manchester United better",
    manUtdStillBetter: "Manchester United is still better",
    shareReceipt: "Share receipt",
    savedReceipt: "Saved PNG receipt",
    sharedReceipt: "Receipt shared",
    playAgain: "Play sound again",
    hide: "Hide",
    taleOfTape: "Tale of the Tape",
    lastMatch: "Last Match",
    daysSinceWin: "Days Since Win",
    daysUnit: "days",
    last5Form: "Last 5 Form",
    nextMatch: "Next Match",
    majorTrophies: "Major Trophies",
    europeanCups: "European Cups",
    stadiumCap: "Stadium Cap.",
    tabResults: "Results",
    tabUpcoming: "Upcoming",
    tabTable: "Table",
    recentResults: "Recent Results",
    upcomingFixtures: "Upcoming Fixtures",
    ekstraklasaTable: "Ekstraklasa Table",
    tapForStats: "Tap for stats",
    tapForPreview: "Tap for preview",
    afterRound17: "After Round 17",
    colClub: "Club",
    colPlayed: "P",
    colGd: "GD",
    colPts: "Pts",
    refreshSchedule: "Refresh schedule",
    refreshing: "Refreshing...",
    upToDate: "Up to date",
    timesIn: "Times in",
    localTz: "Kickoff times shown in your local timezone",
    fullTime: "Full Time",
    goals: "Goals",
    matchStats: "Match Stats",
    noStats: "Detailed match statistics are not available for this fixture yet.",
    fixturePreview: "Fixture Preview",
    dateKickoff: "Date & Kickoff",
    stadium: "Stadium",
    competition: "Competition",
    tvBroadcast: "TV Broadcast",
    venueRole: "Venue Role",
    recentH2H: "Recent Head-to-Head",
    addToCalendar: "Add to Calendar (.ics)",
    trophyCabinet: "Trophy Cabinet",
    trophySubtitle: "Official Major Honours",
    trophyBreakdown: "Honours Breakdown",
    trophyNote: "Motor Lublin are still searching for their first major top-flight or cup honour. Manchester United have 68.",
    trophies: {
      leagueTitles: "Top-Flight League Titles",
      faCup: "FA Cup",
      leagueCup: "EFL / League Cup",
      ucl: "European Cup / Champions League",
      uel: "UEFA Europa League",
      uefaOther: "Cup Winners' & Super Cup",
      worldClub: "Club World / Intercontinental",
      communityShield: "FA Community Shield",
    },
    droughtFmt: (days, date, opp) => `${days} days since Motor Lublin last won (${date} vs ${opp})`,
    verdictFooterFmt: (gap, dayDiff) =>
      `Verdict: Manchester United clear by ${gap} major trophies${dayDiff > 0 ? ` and won ${dayDiff} days more recently.` : "."}`,
  },
  pl: {
    locale: "pl-PL",
    brandLeague: "Terminarz Ekstraklasy i Tabela Wyższości",
    nextFixture: "Następny mecz Motoru",
    home: "Dom",
    away: "Wyjazd",
    kickoffIn: "Początek za",
    lastMatchCheck: "Ostatni mecz Motoru",
    checkWinBtn: "Czy Motor wygrał ostatni mecz?",
    soundOn: "Dźwięk: Wł.",
    soundMuted: "Dźwięk: Wyciszony",
    yesWord: "TAK",
    noWord: "NIE",
    manUtdBetter: "Manchester United lepsze",
    manUtdStillBetter: "Manchester United i tak jest lepsze",
    shareReceipt: "Udostępnij paragon",
    savedReceipt: "Zapisano obraz PNG",
    sharedReceipt: "Udostępniono",
    playAgain: "Odtwórz dźwięk",
    hide: "Ukryj",
    taleOfTape: "Porównanie klubów",
    lastMatch: "Ostatni mecz",
    daysSinceWin: "Dni od wygranej",
    daysUnit: "dni",
    last5Form: "Forma (5 meczów)",
    nextMatch: "Następny mecz",
    majorTrophies: "Trofea",
    europeanCups: "Puchary Europy",
    stadiumCap: "Pojemność",
    tabResults: "Wyniki",
    tabUpcoming: "Terminarz",
    tabTable: "Tabela",
    recentResults: "Ostatnie wyniki",
    upcomingFixtures: "Nadchodzące mecze",
    ekstraklasaTable: "Tabela Ekstraklasy",
    tapForStats: "Kliknij po statystyki",
    tapForPreview: "Kliknij po szczegóły",
    afterRound17: "Po 17. kolejce",
    colClub: "Klub",
    colPlayed: "M",
    colGd: "+/-",
    colPts: "Pkt",
    refreshSchedule: "Odśwież terminarz",
    refreshing: "Odświeżanie...",
    upToDate: "Aktualne",
    timesIn: "Strefa czasowa:",
    localTz: "Godziny meczów w Twojej strefie czasowej",
    fullTime: "Koniec",
    goals: "Bramki",
    matchStats: "Statystyki meczu",
    noStats: "Szczegółowe statystyki dla tego meczu nie są jeszcze dostępne.",
    fixturePreview: "Zapowiedź meczu",
    dateKickoff: "Data i godzina",
    stadium: "Stadion",
    competition: "Rozgrywki",
    tvBroadcast: "Transmisja TV",
    venueRole: "Miejsce",
    recentH2H: "Ostatnie bezpośrednie mecze",
    addToCalendar: "Dodaj do kalendarza (.ics)",
    trophyCabinet: "Gablota z trofeami",
    trophySubtitle: "Oficjalne główne trofea",
    trophyBreakdown: "Zestawienie trofeów",
    trophyNote: "Motor Lublin wciąż czeka na pierwsze główne trofeum. Manchester United ma ich 68.",
    trophies: {
      leagueTitles: "Mistrzostwo kraju",
      faCup: "Puchar Anglii (FA Cup)",
      leagueCup: "Puchar Ligi (EFL Cup)",
      ucl: "Liga Mistrzów / Puchar Europy",
      uel: "Liga Europy UEFA",
      uefaOther: "Puchar Zdobywców i Superpuchar",
      worldClub: "Klubowe MŚ / Puchar Interkont.",
      communityShield: "Tarcza Wspólnoty",
    },
    droughtFmt: (days, date, opp) => `${days} dni od ostatniej wygranej Motoru (${date} z ${opp})`,
    verdictFooterFmt: (gap, dayDiff) =>
      `Werdykt: Manchester United wygrywa o ${gap} trofeów${dayDiff > 0 ? ` i wygrał mecz o ${dayDiff} dni później.` : "."}`,
  },
};

let appState = structuredClone(FALLBACK_DATA);
let countdownTimer = null;
let audioCtx = null;
let currentLang = "en";
let isMuted = false;

function t() {
  return I18N[currentLang] || I18N.en;
}

// --- Formatting & Logic Helpers ---

function getMotorOutcome(match) {
  const isHome = match.home.toLowerCase().includes("motor");
  const motorGoals = isHome ? match.homeScore : match.awayScore;
  const oppGoals = isHome ? match.awayScore : match.homeScore;
  if (motorGoals > oppGoals) return "W";
  if (motorGoals < oppGoals) return "L";
  return "D";
}

function getDaysSince(dateStr) {
  if (!dateStr) return null;
  const then = new Date(dateStr + "T12:00:00Z").getTime();
  if (Number.isNaN(then)) return null;
  return Math.max(0, Math.floor((Date.now() - then) / 86400000));
}

function getLastMotorWin() {
  return (appState.recent || []).find((m) => getMotorOutcome(m) === "W") || null;
}

function formatShortDate(iso) {
  const d = new Date(iso);
  if (Number.isNaN(d.getTime())) return iso;
  return new Intl.DateTimeFormat(t().locale, {
    weekday: "short",
    day: "numeric",
    month: "short",
  }).format(d);
}

function formatFullDate(iso) {
  const d = new Date(iso);
  if (Number.isNaN(d.getTime())) return iso;
  return new Intl.DateTimeFormat(t().locale, {
    weekday: "long",
    day: "numeric",
    month: "long",
    year: "numeric",
  }).format(d);
}

function formatCompactDate(iso) {
  const d = new Date(iso);
  if (Number.isNaN(d.getTime())) return iso;
  return new Intl.DateTimeFormat(t().locale, {
    day: "numeric",
    month: "short",
  }).format(d);
}

function formatKickoffTime(iso) {
  const d = new Date(iso);
  if (Number.isNaN(d.getTime())) return "--:--";
  return new Intl.DateTimeFormat(t().locale, {
    hour: "2-digit",
    minute: "2-digit",
    hour12: false,
  }).format(d);
}

function formatDaysUntil(iso) {
  const diff = new Date(iso).getTime() - Date.now();
  if (Number.isNaN(diff) || diff <= 0) return currentLang === "pl" ? "Dzień meczowy" : "Matchday";
  const days = Math.floor(diff / 86400000);
  const hours = Math.floor((diff / 3600000) % 24);
  const prefix = currentLang === "pl" ? "Za" : "In";
  if (days === 0) return `${prefix} ${hours}h`;
  return `${prefix} ${days}d ${hours}h`;
}

function getTimezoneLabel() {
  try {
    const tz = Intl.DateTimeFormat().resolvedOptions().timeZone;
    return tz ? `${t().timesIn} ${tz}` : t().localTz;
  } catch {
    return t().localTz;
  }
}

function escapeHtml(str) {
  return String(str ?? "")
    .replaceAll("&", "&amp;")
    .replaceAll("<", "&lt;")
    .replaceAll(">", "&gt;")
    .replaceAll('"', "&quot;");
}

// --- Apply Static Language Strings ---

function applyLanguage() {
  const dict = t();
  document.documentElement.lang = currentLang;

  document.querySelector(".brand-league").textContent = dict.brandLeague;
  document.getElementById("next-label").textContent = dict.nextFixture;
  document.querySelector(".side-home .side-role").textContent = dict.home;
  document.querySelector(".side-away .side-role").textContent = dict.away;
  document.querySelector(".cd-prefix").textContent = dict.kickoffIn;

  document.getElementById("verdict-label").textContent = dict.lastMatchCheck;
  document.getElementById("check-win-btn").textContent = dict.checkWinBtn;
  document.getElementById("share-receipt-btn").textContent = dict.shareReceipt;
  document.getElementById("replay-laugh-btn").textContent = dict.playAgain;
  document.getElementById("reset-verdict-btn").textContent = dict.hide;

  const muteBtn = document.getElementById("mute-btn");
  if (muteBtn) {
    muteBtn.textContent = isMuted ? dict.soundMuted : dict.soundOn;
    muteBtn.setAttribute("aria-pressed", String(isMuted));
  }

  document.getElementById("compare-label").textContent = dict.taleOfTape;

  const tabs = document.querySelectorAll(".tab-btn");
  if (tabs.length >= 3) {
    tabs[0].textContent = dict.tabResults;
    tabs[1].textContent = dict.tabUpcoming;
    tabs[2].textContent = dict.tabTable;
  }

  const resPanel = document.querySelector('[data-panel="results"]');
  if (resPanel) {
    resPanel.querySelector(".kicker").textContent = dict.recentResults;
    resPanel.querySelector(".meta-right").textContent = dict.tapForStats;
  }

  const upPanel = document.querySelector('[data-panel="upcoming"]');
  if (upPanel) {
    upPanel.querySelector(".kicker").textContent = dict.upcomingFixtures;
    upPanel.querySelector(".meta-right").textContent = dict.tapForPreview;
  }

  const tblPanel = document.querySelector('[data-panel="table"]');
  if (tblPanel) {
    tblPanel.querySelector(".kicker").textContent = dict.ekstraklasaTable;
    tblPanel.querySelector(".meta-right").textContent = dict.afterRound17;
    const ths = tblPanel.querySelectorAll("thead th");
    if (ths.length >= 5) {
      ths[1].textContent = dict.colClub;
      ths[2].textContent = dict.colPlayed;
      ths[3].textContent = dict.colGd;
      ths[4].textContent = dict.colPts;
    }
  }

  document.getElementById("sync-btn").textContent = dict.refreshSchedule;
  document.getElementById("tz-note").textContent = getTimezoneLabel();

  document.querySelectorAll(".lang-btn").forEach((btn) => {
    const active = btn.dataset.lang === currentLang;
    btn.classList.toggle("active", active);
    btn.setAttribute("aria-pressed", String(active));
  });

  renderNextMatch();
  renderComparison();
  renderListsAndTable();

  // Refresh verdict copy if currently visible (without replaying sound)
  if (!document.getElementById("verdict-result").classList.contains("hidden")) {
    showVerdict({ silent: true });
  }
}

// --- Web Audio Engine (Sad Trombone + Win Chime) ---

function unlockAudioContext() {
  const AudioCtx = window.AudioContext || window.webkitAudioContext;
  if (!AudioCtx) return null;
  if (!audioCtx) {
    audioCtx = new AudioCtx();
  }
  if (audioCtx.state === "suspended") {
    audioCtx.resume();
  }
  return audioCtx;
}

function playSadTrombone(ctx, startOffset = 0) {
  const start = ctx.currentTime + 0.02 + startOffset;
  const notes = [
    { f: 293.66, t: 0.0, d: 0.28 },
    { f: 277.18, t: 0.30, d: 0.28 },
    { f: 261.63, t: 0.60, d: 0.28 },
    { f: 246.94, t: 0.90, d: 0.85, slideTo: 215.0 },
  ];

  notes.forEach((n) => {
    const osc = ctx.createOscillator();
    const filter = ctx.createBiquadFilter();
    const gain = ctx.createGain();
    osc.type = "sawtooth";
    osc.frequency.setValueAtTime(n.f, start + n.t);
    if (n.slideTo) {
      osc.frequency.exponentialRampToValueAtTime(n.slideTo, start + n.t + n.d);
    }

    filter.type = "lowpass";
    filter.frequency.setValueAtTime(1150, start + n.t);
    filter.frequency.exponentialRampToValueAtTime(480, start + n.t + n.d);

    gain.gain.setValueAtTime(0.001, start + n.t);
    gain.gain.linearRampToValueAtTime(0.22, start + n.t + 0.03);
    gain.gain.exponentialRampToValueAtTime(0.001, start + n.t + n.d);

    osc.connect(filter);
    filter.connect(gain);
    gain.connect(ctx.destination);
    osc.start(start + n.t);
    osc.stop(start + n.t + n.d + 0.03);
  });
}

function playLaughSound() {
  if (isMuted) return;
  const ctx = unlockAudioContext();
  if (!ctx) return;
  playSadTrombone(ctx, 0);
}

function playWinChime() {
  if (isMuted) return;
  const ctx = unlockAudioContext();
  if (!ctx) return;

  const now = ctx.currentTime + 0.02;
  [523.25, 659.25, 783.99, 1046.5].forEach((freq, i) => {
    const osc = ctx.createOscillator();
    const gain = ctx.createGain();
    osc.type = "triangle";
    const start = now + i * 0.085;
    osc.frequency.setValueAtTime(freq, start);
    gain.gain.setValueAtTime(0.001, start);
    gain.gain.linearRampToValueAtTime(0.18, start + 0.02);
    gain.gain.exponentialRampToValueAtTime(0.001, start + 0.4);
    osc.connect(gain);
    gain.connect(ctx.destination);
    osc.start(start);
    osc.stop(start + 0.42);
  });
}

// --- Shareable "Receipt" PNG Generator ---

function generateReceiptCanvas() {
  const last = appState.recent[0];
  const didWin = last ? getMotorOutcome(last) === "W" : false;
  const lastWin = getLastMotorWin();
  const days = lastWin ? getDaysSince(lastWin.date) : null;

  const canvas = document.createElement("canvas");
  canvas.width = 1080;
  canvas.height = 1080;
  const ctx = canvas.getContext("2d");

  // Background
  ctx.fillStyle = didWin ? "#15803d" : "#c70101";
  ctx.fillRect(0, 0, 1080, 1080);

  // Top 4-color club stripe
  const stripeColors = ["#ffd200", "#ffffff", "#0052a5", "#121417"];
  stripeColors.forEach((col, i) => {
    ctx.fillStyle = col;
    ctx.fillRect(i * 270, 0, 270, 22);
  });

  // Inner editorial border
  ctx.strokeStyle = "#121417";
  ctx.lineWidth = 10;
  ctx.strokeRect(48, 64, 984, 952);

  // Top kicker
  ctx.fillStyle = "rgba(255, 255, 255, 0.88)";
  ctx.font = '700 34px "DM Sans", sans-serif';
  ctx.textAlign = "center";
  ctx.fillText(t().checkWinBtn.toUpperCase(), 540, 165);

  // Giant YES / NO with hard ink drop shadow
  const word = didWin ? t().yesWord : t().noWord;
  ctx.font = '900 320px "Barlow Condensed", Impact, sans-serif';
  ctx.fillStyle = "#121417";
  ctx.fillText(word, 554, 494);
  ctx.fillStyle = "#ffffff";
  ctx.fillText(word, 540, 480);

  // Black-and-gold Manchester United banner
  const bannerText = (didWin ? t().manUtdStillBetter : t().manUtdBetter).toUpperCase();
  const bannerW = didWin ? 880 : 760;
  const bannerX = (1080 - bannerW) / 2;
  ctx.fillStyle = "#121417";
  ctx.fillRect(bannerX, 555, bannerW, 112);
  ctx.strokeStyle = "#fbe122";
  ctx.lineWidth = 6;
  ctx.strokeRect(bannerX, 555, bannerW, 112);

  ctx.fillStyle = "#fbe122";
  ctx.font = `800 ${didWin ? 46 : 54}px "Barlow Condensed", Impact, sans-serif`;
  ctx.fillText(bannerText, 540, 628);

  // Drought line (if NO)
  if (!didWin && days !== null && lastWin) {
    const opp = lastWin.home.includes("Motor") ? lastWin.away : lastWin.home;
    const droughtLine = t().droughtFmt(days, formatCompactDate(lastWin.date + "T12:00:00Z"), opp);
    ctx.fillStyle = "rgba(18, 20, 23, 0.42)";
    ctx.fillRect(140, 718, 800, 66);
    ctx.fillStyle = "#ffffff";
    ctx.font = '700 28px "DM Sans", sans-serif';
    ctx.fillText(droughtLine, 540, 761);
  }

  // Last match scoreline
  if (last) {
    const scoreLine = `${last.home} ${last.homeScore}–${last.awayScore} ${last.away} · ${formatShortDate(last.date + "T12:00:00Z")}`;
    ctx.fillStyle = "rgba(255, 255, 255, 0.92)";
    ctx.font = '600 32px "DM Sans", sans-serif';
    ctx.fillText(scoreLine, 540, 858);
  }

  // Footer stamp
  ctx.fillStyle = "rgba(255, 255, 255, 0.72)";
  ctx.font = '500 24px "DM Sans", sans-serif';
  ctx.fillText("ddmc02.github.io/motor-lublin-vs-man-utd", 540, 962);

  return canvas;
}

async function shareVerdictReceipt() {
  const btn = document.getElementById("share-receipt-btn");
  const originalLabel = t().shareReceipt;
  const canvas = generateReceiptCanvas();

  try {
    const blob = await new Promise((resolve) => canvas.toBlob(resolve, "image/png"));
    if (!blob) throw new Error("Blob failed");
    const file = new File([blob], "motor-verdict-receipt.png", { type: "image/png" });

    if (navigator.canShare && navigator.canShare({ files: [file] })) {
      await navigator.share({
        title: "Motor Lublin vs Manchester United",
        text: `${t().checkWinBtn} ${t().manUtdBetter}.`,
        files: [file],
      });
      btn.textContent = t().sharedReceipt;
    } else {
      const url = URL.createObjectURL(blob);
      const a = document.createElement("a");
      a.href = url;
      a.download = "motor-verdict-receipt.png";
      document.body.appendChild(a);
      a.click();
      a.remove();
      URL.revokeObjectURL(url);
      btn.textContent = t().savedReceipt;
    }
  } catch (err) {
    if (err?.name !== "AbortError") {
      btn.textContent = t().savedReceipt;
    }
  } finally {
    setTimeout(() => {
      btn.textContent = originalLabel;
    }, 2200);
  }
}

// --- Calendar (.ics) Export ---

function downloadCalendarInvite(fixture) {
  const start = new Date(fixture.dateUtc || fixture.kickoffUtc);
  if (Number.isNaN(start.getTime())) return;
  const end = new Date(start.getTime() + 2 * 60 * 60 * 1000);
  const fmtIcs = (d) => d.toISOString().replace(/[-:]/g, "").replace(/\.\d{3}Z$/, "Z");

  const home = fixture.home || fixture.homeTeam;
  const away = fixture.away || fixture.awayTeam;
  const venue = fixture.city ? `${fixture.venue}, ${fixture.city}` : fixture.venue || "TBD";

  const ics = [
    "BEGIN:VCALENDAR",
    "VERSION:2.0",
    "PRODID:-//Motor Lublin vs Man Utd Tracker//EN",
    "BEGIN:VEVENT",
    `DTSTART:${fmtIcs(start)}`,
    `DTEND:${fmtIcs(end)}`,
    `SUMMARY:${home} vs ${away}`,
    `LOCATION:${venue}`,
    `DESCRIPTION:${fixture.comp || "Football Match"} ${fixture.round || fixture.competition || ""}`.trim(),
    "END:VEVENT",
    "END:VCALENDAR",
  ].join("\r\n");

  const blob = new Blob([ics], { type: "text/calendar;charset=utf-8" });
  const url = URL.createObjectURL(blob);
  const a = document.createElement("a");
  a.href = url;
  a.download = `${home.toLowerCase().replace(/\s+/g, "-")}-vs-${away.toLowerCase().replace(/\s+/g, "-")}.ics`;
  document.body.appendChild(a);
  a.click();
  a.remove();
  URL.revokeObjectURL(url);
}

// --- Match Detail Drawer / Modal + Swipe-Down to Dismiss ---

function openModal(kickerText, bodyHtml) {
  const modal = document.getElementById("match-modal");
  const sheet = document.getElementById("modal-sheet");
  sheet.style.transform = "";
  sheet.style.transition = "";

  document.getElementById("modal-kicker").textContent = kickerText;
  const body = document.getElementById("modal-body");
  body.innerHTML = bodyHtml;
  body.scrollTop = 0;

  modal.classList.remove("hidden");
  document.body.classList.add("modal-open");
  document.getElementById("modal-close-btn").focus();
}

function closeModal() {
  const modal = document.getElementById("match-modal");
  const sheet = document.getElementById("modal-sheet");
  sheet.style.transform = "";
  sheet.style.transition = "";
  modal.classList.add("hidden");
  document.body.classList.remove("modal-open");
}

function attachSwipeToDismiss() {
  const sheet = document.getElementById("modal-sheet");
  const body = document.getElementById("modal-body");
  let startY = 0;
  let deltaY = 0;
  let dragging = false;

  sheet.addEventListener("touchstart", (e) => {
    if (window.innerWidth > 680) return;
    if (body.scrollTop > 0) return;
    startY = e.touches[0].clientY;
    deltaY = 0;
    dragging = true;
    sheet.style.transition = "none";
  }, { passive: true });

  sheet.addEventListener("touchmove", (e) => {
    if (!dragging) return;
    const currentY = e.touches[0].clientY;
    deltaY = currentY - startY;
    if (deltaY > 0) {
      sheet.style.transform = `translateY(${deltaY}px)`;
    }
  }, { passive: true });

  sheet.addEventListener("touchend", () => {
    if (!dragging) return;
    dragging = false;
    sheet.style.transition = "transform 0.2s ease-out";
    if (deltaY > 90) {
      sheet.style.transform = "translateY(100%)";
      setTimeout(closeModal, 180);
    } else {
      sheet.style.transform = "translateY(0)";
    }
  });
}

function openTrophyCabinet() {
  const dict = t();
  const motorTotal = appState.motorClub?.majorTrophies ?? 0;
  const utdTotal = appState.manUtd?.majorTrophies ?? 68;

  const rows = TROPHY_BREAKDOWN.map((item) => {
    const label = dict.trophies[item.key] || item.key;
    const maxVal = Math.max(item.motor, item.utd, 1);
    const mPct = Math.round((item.motor / maxVal) * 100);
    const uPct = Math.round((item.utd / maxVal) * 100);

    return `
      <div class="stat-row">
        <div class="stat-values">
          <span class="stat-num">${item.motor}</span>
          <span class="stat-label">${escapeHtml(label)}</span>
          <span class="stat-num is-right">${item.utd}</span>
        </div>
        <div class="stat-bars">
          <div class="bar-track is-left">
            <div class="bar-fill bar-motor" style="width: ${mPct}%"></div>
          </div>
          <div class="bar-track">
            <div class="bar-fill bar-utd" style="width: ${uPct}%"></div>
          </div>
        </div>
      </div>
    `;
  }).join("");

  const html = `
    <div class="trophy-summary">
      <div>
        <span class="trophy-big">${motorTotal}</span>
        <span class="trophy-club-sub">Motor Lublin</span>
      </div>
      <span class="compare-vs-tag" id="modal-title">VS</span>
      <div>
        <span class="trophy-big is-utd">${utdTotal}</span>
        <span class="trophy-club-sub">Man United</span>
      </div>
    </div>

    <div>
      <h3 class="modal-section-title">${escapeHtml(dict.trophyBreakdown)}</h3>
      <div class="stats-list">${rows}</div>
    </div>

    <p class="preview-note">${escapeHtml(dict.trophyNote)}</p>
  `;

  openModal(`${dict.trophyCabinet} · ${dict.trophySubtitle}`, html);
}

function openResultDetails(match) {
  const dict = t();
  const motorIsHome = match.home.toLowerCase().includes("motor");
  const homeBarClass = motorIsHome ? "bar-motor" : "bar-opp";
  const awayBarClass = motorIsHome ? "bar-opp" : "bar-motor";

  let goalsHtml = "";
  if (match.goals && (match.goals.home?.length || match.goals.away?.length)) {
    const homeGoals = (match.goals.home || [])
      .map((g) => `<li>${escapeHtml(g.player)} <span class="goal-min">${escapeHtml(g.min)}</span></li>`)
      .join("");
    const awayGoals = (match.goals.away || [])
      .map((g) => `<li><span class="goal-min">${escapeHtml(g.min)}</span> ${escapeHtml(g.player)}</li>`)
      .join("");

    goalsHtml = `
      <div>
        <h3 class="modal-section-title">${escapeHtml(dict.goals)}</h3>
        <div class="goals-grid">
          <ul class="goals-col is-home">${homeGoals || '<li class="goal-min">—</li>'}</ul>
          <ul class="goals-col">${awayGoals || '<li class="goal-min">—</li>'}</ul>
        </div>
      </div>
    `;
  }

  let statsHtml = "";
  if (Array.isArray(match.stats) && match.stats.length > 0) {
    const rows = match.stats
      .map((s) => {
        const suffix = s.suffix || "";
        const hVal = Number(s.home);
        const aVal = Number(s.away);
        const total = hVal + aVal;
        const hPct = total > 0 ? Math.round((hVal / total) * 100) : 0;
        const aPct = total > 0 ? Math.round((aVal / total) * 100) : 0;

        return `
          <div class="stat-row">
            <div class="stat-values">
              <span class="stat-num">${escapeHtml(s.home)}${suffix}</span>
              <span class="stat-label">${escapeHtml(s.label)}</span>
              <span class="stat-num is-right">${escapeHtml(s.away)}${suffix}</span>
            </div>
            <div class="stat-bars">
              <div class="bar-track is-left">
                <div class="bar-fill ${homeBarClass}" style="width: ${hPct}%"></div>
              </div>
              <div class="bar-track">
                <div class="bar-fill ${awayBarClass}" style="width: ${aPct}%"></div>
              </div>
            </div>
          </div>
        `;
      })
      .join("");

    statsHtml = `
      <div>
        <h3 class="modal-section-title">${escapeHtml(dict.matchStats)}</h3>
        <div class="stats-list">${rows}</div>
      </div>
    `;
  } else {
    statsHtml = `<p class="preview-note">${escapeHtml(dict.noStats)}</p>`;
  }

  const kicker = `${match.comp}${match.round ? ` · ${match.round}` : ""}`;
  const html = `
    <div class="modal-scoreboard">
      <div class="modal-team is-home">
        <span class="kit-dot ${motorIsHome ? "kit-motor" : "kit-opp"}"></span>
        <span class="modal-team-name" id="modal-title">${escapeHtml(match.home)}</span>
      </div>
      <div class="modal-score-box">
        <span class="modal-score-val">${match.homeScore}–${match.awayScore}</span>
        <span class="modal-score-status">${escapeHtml(dict.fullTime)}</span>
      </div>
      <div class="modal-team is-away">
        <span class="kit-dot ${motorIsHome ? "kit-opp" : "kit-motor"}"></span>
        <span class="modal-team-name">${escapeHtml(match.away)}</span>
      </div>
    </div>
    <p class="modal-subline">${escapeHtml(formatFullDate(match.date + "T12:00:00Z"))}${match.venue ? ` · ${escapeHtml(match.venue)}` : ""}</p>
    ${goalsHtml}
    ${statsHtml}
  `;

  openModal(kicker, html);
}

function openUpcomingDetails(fixture) {
  const dict = t();
  const home = fixture.home || fixture.homeTeam;
  const away = fixture.away || fixture.awayTeam;
  const iso = fixture.dateUtc || fixture.kickoffUtc;
  const homeIsMotor = home.toLowerCase().includes("motor");
  const awayIsMotor = away.toLowerCase().includes("motor");
  const homeIsUtd = home.toLowerCase().includes("manchester united");
  const awayIsUtd = away.toLowerCase().includes("manchester united");

  const homeDot = homeIsMotor ? "kit-motor" : homeIsUtd ? "kit-utd" : "kit-opp";
  const awayDot = awayIsMotor ? "kit-motor" : awayIsUtd ? "kit-utd" : "kit-opp";
  const roundLabel = fixture.round || fixture.competition || fixture.comp || "Fixture";
  const venueDisplay = fixture.city ? `${fixture.venue}, ${fixture.city}` : fixture.venue || "TBD";

  let h2hHtml = "";
  if (Array.isArray(fixture.h2h) && fixture.h2h.length > 0) {
    const items = fixture.h2h
      .map(
        (m) => `
        <li class="h2h-item">
          <span>${escapeHtml(m.home)} vs ${escapeHtml(m.away)} <span class="goal-min">(${escapeHtml(formatCompactDate(m.date + "T12:00:00Z"))})</span></span>
          <span class="h2h-score">${escapeHtml(m.score)}</span>
        </li>`
      )
      .join("");
    h2hHtml = `
      <div>
        <h3 class="modal-section-title">${escapeHtml(dict.recentH2H)}</h3>
        <ul class="h2h-list">${items}</ul>
      </div>
    `;
  }

  const html = `
    <div class="modal-scoreboard">
      <div class="modal-team is-home">
        <span class="kit-dot ${homeDot}"></span>
        <span class="modal-team-name" id="modal-title">${escapeHtml(home)}</span>
      </div>
      <div class="modal-score-box">
        <span class="modal-score-val">${escapeHtml(formatKickoffTime(iso))}</span>
        <span class="modal-score-status">${escapeHtml(formatDaysUntil(iso))}</span>
      </div>
      <div class="modal-team is-away">
        <span class="kit-dot ${awayDot}"></span>
        <span class="modal-team-name">${escapeHtml(away)}</span>
      </div>
    </div>

    <div class="info-grid">
      <div class="info-cell span-2">
        <span class="info-label">${escapeHtml(dict.dateKickoff)}</span>
        <span class="info-val">${escapeHtml(formatFullDate(iso))} · ${escapeHtml(formatKickoffTime(iso))}</span>
      </div>
      <div class="info-cell span-2">
        <span class="info-label">${escapeHtml(dict.stadium)}</span>
        <span class="info-val">${escapeHtml(venueDisplay)}</span>
      </div>
      <div class="info-cell">
        <span class="info-label">${escapeHtml(dict.competition)}</span>
        <span class="info-val">${escapeHtml(fixture.comp || "PKO BP Ekstraklasa")}</span>
      </div>
      <div class="info-cell">
        <span class="info-label">${escapeHtml(fixture.broadcast ? dict.tvBroadcast : dict.venueRole)}</span>
        <span class="info-val">${escapeHtml(fixture.broadcast || (homeIsMotor || homeIsUtd ? dict.home : dict.away))}</span>
      </div>
    </div>

    ${h2hHtml}
    ${fixture.note ? `<p class="preview-note">${escapeHtml(fixture.note)}</p>` : ""}

    <button id="modal-calendar-btn" class="calendar-btn" type="button">
      ${escapeHtml(dict.addToCalendar)}
    </button>
  `;

  openModal(`${dict.fixturePreview} · ${roundLabel}`, html);

  const calBtn = document.getElementById("modal-calendar-btn");
  if (calBtn) {
    calBtn.addEventListener("click", () => downloadCalendarInvite(fixture));
  }
}

// --- Rendering ---

function renderNextMatch() {
  const m = appState.nextMatch;
  document.getElementById("next-competition").textContent = m.competition;
  document.getElementById("home-team").textContent = m.homeTeam;
  document.getElementById("away-team").textContent = m.awayTeam;

  const motorIsHome = m.homeTeam.toLowerCase().includes("motor");
  document.getElementById("home-dot").className = `kit-dot ${motorIsHome ? "kit-motor" : "kit-opp"}`;
  document.getElementById("away-dot").className = `kit-dot ${motorIsHome ? "kit-opp" : "kit-motor"}`;

  document.getElementById("next-time").textContent = formatKickoffTime(m.kickoffUtc);
  document.getElementById("next-date").textContent = formatShortDate(m.kickoffUtc);
  document.getElementById("next-venue").textContent = m.venue;
  document.getElementById("tz-note").textContent = getTimezoneLabel();

  startCountdown(m.kickoffUtc);
}

function startCountdown(kickoffUtc) {
  if (countdownTimer) clearInterval(countdownTimer);

  function tick() {
    const target = new Date(kickoffUtc).getTime();
    const diff = target - Date.now();
    if (Number.isNaN(target) || diff <= 0) {
      document.getElementById("cd-days").textContent = "00";
      document.getElementById("cd-hours").textContent = "00";
      document.getElementById("cd-mins").textContent = "00";
      document.getElementById("cd-secs").textContent = "00";
      return;
    }

    const days = Math.floor(diff / 86400000);
    const hours = Math.floor((diff / 3600000) % 24);
    const mins = Math.floor((diff / 60000) % 60);
    const secs = Math.floor((diff / 1000) % 60);

    document.getElementById("cd-days").textContent = String(days).padStart(2, "0");
    document.getElementById("cd-hours").textContent = String(hours).padStart(2, "0");
    document.getElementById("cd-mins").textContent = String(mins).padStart(2, "0");
    document.getElementById("cd-secs").textContent = String(secs).padStart(2, "0");
  }

  tick();
  countdownTimer = setInterval(tick, 1000);
}

function renderComparison() {
  const dict = t();
  const motorLast = appState.recent[0];
  const motorLastWin = getLastMotorWin();
  const motorDays = motorLastWin ? getDaysSince(motorLastWin.date) : null;
  const motorForm = appState.recent.slice(0, 5).map(getMotorOutcome);

  const utd = appState.manUtd;
  const utdDays = getDaysSince(utd.lastWinDate);
  const motorClub = appState.motorClub || { majorTrophies: 0, europeanCups: 0, stadium: "Arena Lublin", capacity: "15,247" };

  const motorLastScore = motorLast
    ? `${motorLast.homeScore}–${motorLast.awayScore} vs ${motorLast.home.includes("Motor") ? motorLast.away : motorLast.home}`
    : "—";
  const utdLastScore = utd.lastMatch
    ? `${utd.lastMatch.homeScore}–${utd.lastMatch.awayScore} vs ${utd.lastMatch.home.includes("Manchester") ? utd.lastMatch.away : utd.lastMatch.home}`
    : "—";

  const motorNextOpp = appState.nextMatch.homeTeam.includes("Motor")
    ? appState.nextMatch.awayTeam
    : appState.nextMatch.homeTeam;
  const utdNextOpp = utd.nextMatch.home.includes("Manchester")
    ? utd.nextMatch.away
    : utd.nextMatch.home;

  const formPips = (arr) =>
    `<span class="compare-mini-form">${arr.map((r) => `<span class="mini-pip pip-${r}">${r}</span>`).join("")}</span>`;

  const container = document.getElementById("compare-rows");
  container.innerHTML = `
    <div class="compare-row">
      <div class="compare-val">${escapeHtml(motorLastScore)}</div>
      <div class="compare-label">${escapeHtml(dict.lastMatch)}</div>
      <div class="compare-val is-right is-winner">${escapeHtml(utdLastScore)}</div>
    </div>
    <div class="compare-row">
      <div class="compare-val">${motorDays !== null ? `${motorDays} ${dict.daysUnit}` : "—"}</div>
      <div class="compare-label">${escapeHtml(dict.daysSinceWin)}</div>
      <div class="compare-val is-right is-winner">${utdDays !== null ? `${utdDays} ${dict.daysUnit}` : "—"}</div>
    </div>
    <div class="compare-row">
      <div class="compare-val">${formPips(motorForm)}</div>
      <div class="compare-label">${escapeHtml(dict.last5Form)}</div>
      <div class="compare-val is-right">${formPips(utd.form || [])}</div>
    </div>
    <div class="compare-row">
      <div class="compare-val">
        <button type="button" class="compare-link-btn" id="cmp-motor-next">
          ${escapeHtml(motorNextOpp)} · ${escapeHtml(formatCompactDate(appState.nextMatch.kickoffUtc))}
        </button>
      </div>
      <div class="compare-label">${escapeHtml(dict.nextMatch)}</div>
      <div class="compare-val is-right">
        <button type="button" class="compare-link-btn" id="cmp-utd-next">
          ${escapeHtml(utdNextOpp)} · ${escapeHtml(formatCompactDate(utd.nextMatch.kickoffUtc))}
        </button>
      </div>
    </div>
    <div class="compare-row">
      <div class="compare-val">
        <button type="button" class="compare-link-btn" id="cmp-trophies-motor">${motorClub.majorTrophies}</button>
      </div>
      <div class="compare-label">
        <button type="button" class="compare-link-btn" id="cmp-trophies-label">${escapeHtml(dict.majorTrophies)} &rsaquo;</button>
      </div>
      <div class="compare-val is-right is-winner">
        <button type="button" class="compare-link-btn" id="cmp-trophies-utd">${utd.majorTrophies}</button>
      </div>
    </div>
    <div class="compare-row">
      <div class="compare-val">${motorClub.europeanCups}</div>
      <div class="compare-label">${escapeHtml(dict.europeanCups)}</div>
      <div class="compare-val is-right is-winner">${utd.europeanCups}</div>
    </div>
    <div class="compare-row">
      <div class="compare-val">${escapeHtml(motorClub.capacity)}</div>
      <div class="compare-label">${escapeHtml(dict.stadiumCap)}</div>
      <div class="compare-val is-right is-winner">${escapeHtml(utd.capacity)}</div>
    </div>
  `;

  document.getElementById("cmp-motor-next")?.addEventListener("click", () => openUpcomingDetails(appState.nextMatch));
  document.getElementById("cmp-utd-next")?.addEventListener("click", () => openUpcomingDetails(utd.nextMatch));
  ["cmp-trophies-motor", "cmp-trophies-label", "cmp-trophies-utd"].forEach((id) => {
    document.getElementById(id)?.addEventListener("click", openTrophyCabinet);
  });

  const trophyGap = utd.majorTrophies - motorClub.majorTrophies;
  const dayDiff = motorDays !== null && utdDays !== null ? motorDays - utdDays : 0;
  document.getElementById("compare-footer").textContent = dict.verdictFooterFmt(trophyGap, dayDiff);
}

function renderListsAndTable() {
  const formStrip = document.getElementById("form-strip");
  formStrip.innerHTML = "";
  appState.recent.slice(0, 5).forEach((r) => {
    const res = getMotorOutcome(r);
    const pip = document.createElement("span");
    pip.className = `form-pip pip-${res}`;
    pip.textContent = res;
    pip.title = `${r.home} ${r.homeScore}–${r.awayScore} ${r.away}`;
    formStrip.appendChild(pip);
  });

  const recentList = document.getElementById("recent-list");
  recentList.innerHTML = "";
  appState.recent.forEach((r) => {
    const res = getMotorOutcome(r);
    const li = document.createElement("li");
    li.className = "match-row";

    const btn = document.createElement("button");
    btn.type = "button";
    btn.className = "match-row-btn";
    btn.setAttribute("aria-label", `${r.home} ${r.homeScore}-${r.awayScore} ${r.away}`);
    btn.innerHTML = `
      <div class="row-main">
        <span class="row-teams">${escapeHtml(r.home)} vs ${escapeHtml(r.away)}</span>
        <span class="row-meta">${escapeHtml(formatCompactDate(r.date + "T12:00:00Z"))} &middot; ${escapeHtml(r.comp)}</span>
      </div>
      <div class="row-right">
        <span class="score-pill">${r.homeScore}–${r.awayScore}</span>
        <span class="outcome-tag tag-${res}">${res}</span>
        <span class="row-chevron" aria-hidden="true">&rsaquo;</span>
      </div>
    `;
    btn.addEventListener("click", () => openResultDetails(r));
    li.appendChild(btn);
    recentList.appendChild(li);
  });

  const upcomingList = document.getElementById("upcoming-list");
  upcomingList.innerHTML = "";
  appState.upcoming.forEach((f) => {
    const li = document.createElement("li");
    li.className = "match-row";

    const btn = document.createElement("button");
    btn.type = "button";
    btn.className = "match-row-btn";
    btn.setAttribute("aria-label", `${f.home} vs ${f.away}`);
    btn.innerHTML = `
      <div class="row-main">
        <span class="row-teams">${escapeHtml(f.home)} vs ${escapeHtml(f.away)}</span>
        <span class="row-meta">${escapeHtml(f.round ? `${f.comp} · ${f.round}` : f.comp)}</span>
      </div>
      <div class="row-right">
        <span class="date-chip">${escapeHtml(formatCompactDate(f.dateUtc))}</span>
        <span class="row-chevron" aria-hidden="true">&rsaquo;</span>
      </div>
    `;
    btn.addEventListener("click", () => openUpcomingDetails(f));
    li.appendChild(btn);
    upcomingList.appendChild(li);
  });

  const tbody = document.getElementById("standings-body");
  tbody.innerHTML = "";
  let prevPos = 0;
  (appState.standings || []).forEach((row) => {
    if (prevPos > 0 && row.pos > prevPos + 1) {
      const gap = document.createElement("tr");
      gap.className = "is-gap-row";
      gap.innerHTML = `<td colspan="5">&bull; &bull; &bull;</td>`;
      tbody.appendChild(gap);
    }
    prevPos = row.pos;

    const tr = document.createElement("tr");
    if (row.isMotor) tr.className = "is-motor-row";
    tr.innerHTML = `
      <td class="col-pos">${row.pos}</td>
      <td class="col-team">${row.zone === "europe" ? '<span class="zone-dot"></span>' : ""}${escapeHtml(row.team)}</td>
      <td class="col-num">${row.played}</td>
      <td class="col-num">${escapeHtml(row.gd)}</td>
      <td class="col-pts">${row.pts}</td>
    `;
    tbody.appendChild(tr);
  });
}

// --- Verdict Interaction ---

function showVerdict(opts = {}) {
  const dict = t();
  const last = appState.recent[0];
  const didWin = last ? getMotorOutcome(last) === "W" : false;

  const panel = document.getElementById("verdict-panel");
  const result = document.getElementById("verdict-result");
  const answer = document.getElementById("verdict-answer");
  const manUtd = document.getElementById("manutd-callout");
  const drought = document.getElementById("drought-pill");
  const detail = document.getElementById("verdict-detail");
  const replayBtn = document.getElementById("replay-laugh-btn");

  result.classList.remove("hidden");
  panel.classList.remove("is-yes", "is-no");
  if (!opts.silent) void panel.offsetWidth;

  if (didWin) {
    panel.classList.add("is-yes");
    answer.textContent = dict.yesWord;
    manUtd.textContent = dict.manUtdStillBetter;
    manUtd.classList.remove("hidden");
    drought.classList.add("hidden");
    replayBtn.classList.add("hidden");
    detail.textContent = `${last.home} ${last.homeScore}–${last.awayScore} ${last.away} · ${formatShortDate(last.date + "T12:00:00Z")}`;
    if (!opts.silent) playWinChime();
  } else {
    panel.classList.add("is-no");
    answer.textContent = dict.noWord;
    manUtd.textContent = dict.manUtdBetter;
    manUtd.classList.remove("hidden");
    replayBtn.classList.remove("hidden");

    const lastWin = getLastMotorWin();
    const days = lastWin ? getDaysSince(lastWin.date) : null;
    if (days !== null) {
      const opp = lastWin.home.includes("Motor") ? lastWin.away : lastWin.home;
      drought.textContent = dict.droughtFmt(days, formatCompactDate(lastWin.date + "T12:00:00Z"), opp);
      drought.classList.remove("hidden");
    } else {
      drought.classList.add("hidden");
    }

    detail.textContent = last
      ? `${last.home} ${last.homeScore}–${last.awayScore} ${last.away} · ${formatShortDate(last.date + "T12:00:00Z")}`
      : "";

    if (!opts.silent) {
      if (typeof navigator.vibrate === "function") {
        navigator.vibrate([45, 30, 45]);
      }
      playLaughSound();
    }
  }
}

function hideVerdict() {
  const panel = document.getElementById("verdict-panel");
  panel.classList.remove("is-yes", "is-no");
  document.getElementById("verdict-result").classList.add("hidden");
}

// --- Data Loading & Live Sync ---

async function loadInitialData() {
  try {
    const res = await fetch("./data.json", { cache: "no-cache" });
    if (res.ok) {
      const json = await res.json();
      if (json && json.nextMatch) {
        appState = json;
      }
    }
  } catch {
    // Keep FALLBACK_DATA
  }

  applyLanguage();
}

async function syncSchedule() {
  // Match data is refreshed server-side by the GitHub Action (API-Football);
  // this just pulls the latest data.json so the API key never reaches browsers.
  const btn = document.getElementById("sync-btn");
  btn.textContent = t().refreshing;
  btn.disabled = true;

  try {
    const res = await fetch(`./data.json?t=${Date.now()}`, { cache: "no-store" });
    if (!res.ok) throw new Error("Fetch failed");
    const json = await res.json();
    if (!json?.nextMatch) throw new Error("Bad data");
    appState = json;

    renderNextMatch();
    renderComparison();
    renderListsAndTable();
    btn.textContent = t().upToDate;
  } catch {
    btn.textContent = t().refreshSchedule;
  } finally {
    btn.disabled = false;
    setTimeout(() => {
      btn.textContent = t().refreshSchedule;
    }, 2200);
  }
}

// --- Boot ---

document.addEventListener("DOMContentLoaded", () => {
  // Restore preferred language & mute state
  try {
    const savedLang = localStorage.getItem("motor_lang");
    if (savedLang === "en" || savedLang === "pl") currentLang = savedLang;
    isMuted = localStorage.getItem("motor_muted") === "true";
  } catch {
    // ignore storage errors
  }

  document.getElementById("mute-btn")?.addEventListener("click", () => {
    isMuted = !isMuted;
    try {
      localStorage.setItem("motor_muted", String(isMuted));
    } catch {
      // ignore
    }
    const muteBtn = document.getElementById("mute-btn");
    if (muteBtn) {
      muteBtn.textContent = isMuted ? t().soundMuted : t().soundOn;
      muteBtn.setAttribute("aria-pressed", String(isMuted));
    }
  });

  document.querySelectorAll(".lang-btn").forEach((btn) => {
    btn.addEventListener("click", () => {
      currentLang = btn.dataset.lang === "pl" ? "pl" : "en";
      try {
        localStorage.setItem("motor_lang", currentLang);
      } catch {
        // ignore
      }
      applyLanguage();
    });
  });

  loadInitialData();

  document.getElementById("next-match-trigger").addEventListener("click", () => {
    openUpcomingDetails(appState.nextMatch);
  });
  document.getElementById("check-win-btn").addEventListener("click", () => showVerdict());
  document.getElementById("share-receipt-btn").addEventListener("click", shareVerdictReceipt);
  document.getElementById("reset-verdict-btn").addEventListener("click", hideVerdict);
  document.getElementById("replay-laugh-btn").addEventListener("click", playLaughSound);
  document.getElementById("sync-btn").addEventListener("click", syncSchedule);

  document.getElementById("modal-close-btn").addEventListener("click", closeModal);
  document.getElementById("match-modal").addEventListener("click", (e) => {
    if (e.target.id === "match-modal") closeModal();
  });
  document.addEventListener("keydown", (e) => {
    if (e.key === "Escape") closeModal();
  });
  attachSwipeToDismiss();

  // Mobile 3-way tabs
  document.querySelectorAll(".tab-btn").forEach((tab) => {
    tab.addEventListener("click", () => {
      const target = tab.dataset.tab;
      document.querySelectorAll(".tab-btn").forEach((b) => {
        const active = b.dataset.tab === target;
        b.classList.toggle("active", active);
        b.setAttribute("aria-selected", String(active));
      });
      document.querySelectorAll(".table-panel").forEach((p) => {
        p.classList.toggle("active", p.dataset.panel === target);
      });
    });
  });

  // Register offline Service Worker
  if ("serviceWorker" in navigator) {
    window.addEventListener("load", () => {
      navigator.serviceWorker.register("./sw.js").catch(() => {});
    });
  }
});
