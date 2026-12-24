/* ============================================================
   Astra OS × Corbel Dashboard — Application Logic
   Local-first, zero dependencies, localStorage persistence.
   ============================================================ */

(function () {
  "use strict";

  const VIEW_META = {
    today: { eyebrow: "Your learning headquarters", title: "Dashboard" },
    targets: { eyebrow: "Meaningful targets & paths", title: "Targets" },
    curiosity: { eyebrow: "Never lose an interesting question", title: "Curiosity" },
    vault: { eyebrow: "Connected notes, concepts & proof", title: "Knowledge Vault" },
    projects: { eyebrow: "Turn curiosity into real builds", title: "Project Lab" },
    evidence: { eyebrow: "Proof of growth — no fake percentages", title: "Evidence" },
    capture: { eyebrow: "External capture portal", title: "NØIR Capture" },
  };

  const PALETTES = [
    { id: "pastel", label: "Pastel", sw: ["#a9d2f1", "#a7e1ca", "#f1e08f", "#f6b4a3"] },
    { id: "mono", label: "Mono", sw: ["#121212", "#ffffff", "#e2e2de", "#a6a6a1"] },
    { id: "ocean", label: "Ocean", sw: ["#173f5f", "#9fcbef", "#9fdce0", "#8fc6d6"] },
    { id: "sage", label: "Sage", sw: ["#234a3a", "#bfe0c4", "#ece2a8", "#e9c9a7"] },
  ];
  const THEMES = [
    { id: "light", label: "Light", sw: ["#e6ecef", "#2a6f9a"] },
    { id: "dark", label: "Dark", sw: ["#000000", "#ededed"] },
    { id: "midnight", label: "Midnight", sw: ["#07111f", "#7dd3fc"] },
    { id: "ocean", label: "Ocean", sw: ["#e7f2f5", "#176b87"] },
    { id: "forest", label: "Forest", sw: ["#e9f0e9", "#2f6b4f"] },
    { id: "rose", label: "Rose", sw: ["#f5e9ed", "#9f4568"] },
  ];

  const APPLE_EMOJIS = {
    bulb: { hex: "1f4a1", ch: "💡" },
    lightning: { hex: "26a1", ch: "⚡" },
    outbox: { hex: "1f4e4", ch: "📤" },
    search: { hex: "1f50d", ch: "🔍" },
    gear: { hex: "2699-fe0f", ch: "⚙️" },
    moon: { hex: "1f319", ch: "🌙" },
    sun: { hex: "2600-fe0f", ch: "☀️" },
    plus: { hex: "2795", ch: "➕" },
  };
  const appleEmojiUrl = (hex) => `https://cdn.jsdelivr.net/npm/emoji-datasource-apple@15.1.2/img/apple/64/${hex}.png`;

  function initAppleEmojis() {
    document.querySelectorAll("[data-apple-emoji]").forEach((element) => {
      const emoji = APPLE_EMOJIS[element.dataset.appleEmoji];
      if (!emoji) throw new Error(`Unknown Apple emoji: ${element.dataset.appleEmoji}`);

      const image = new Image();
      image.className = "cb-apple-emoji-image";
      image.alt = "";
      image.decoding = "async";
      image.onerror = () => {
        image.onerror = null;
        element.textContent = emoji.ch;
      };
      element.replaceChildren(image);
      image.src = appleEmojiUrl(emoji.hex);
    });
  }

  const MONTH_LABELS = ["Jan", "Feb", "Mar", "Apr", "May", "Jun", "Jul", "Aug", "Sep", "Oct", "Nov", "Dec"];
  const DAYS = ["Mon", "Tue", "Wed", "Thu", "Fri", "Sat", "Sun"];
  const DAYPARTS = ["12a – 8a", "8a – 12p", "12p – 4p", "4p – 12a"];

  /* Per-subject Dashboard Configurations (100% Real-Data Driven — zero mock values) */
  const ZERO_SERIES = [0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0];
  const ZERO_HEAT = [
    [0, 0, 0, 0, 0, 0, 0],
    [0, 0, 0, 0, 0, 0, 0],
    [0, 0, 0, 0, 0, 0, 0],
    [0, 0, 0, 0, 0, 0, 0],
  ];

  const SUBJECT_DASH = {
    "All domains": {
      title: "Dashboard",
      eyebrow: "All domains · Your learning headquarters",
      paletteHint: "mono",
      gaugeTitle: "Focus momentum",
      gaugeBadge: "All tracks",
      gaugeNoteTitle: "Ready for your first session",
      gaugeNote: "Add real targets or log study minutes in Evidence to populate your live metrics.",
      chartTitle: "Learning activity",
      chartUnit: "h",
      chartSub: "logged study hours this year",
      series: ZERO_SERIES,
      heatTitle: "Focus rhythm by time",
      heat: ZERO_HEAT,
      donutTitle: "Knowledge mix",
      donutSub: "Vault items by domain",
      donutParts: null,
      match: () => true,
      kpis: (ctx) => [
        { tone: "sky", title: "Milestones done", val: `${ctx.doneMs}/${ctx.totalMs}`, badge: `${ctx.msPct}%`, sub: "real progress", link: "See targets", view: "targets", widget: "bars", barPct: ctx.msPct },
        { tone: "mint", title: "Logged study time", val: `${ctx.streakHours.toFixed(1)}h`, badge: "Live", sub: "from tracker", link: "Open tracker", view: "evidence", widget: "spark" },
        { tone: "lemon", title: "Knowledge vault", val: String(state.vault.length), badge: `${state.curiosity.length}`, sub: "in curiosity", link: "Open vault", view: "vault", widget: "ring", ringPct: Math.min(100, (state.vault.length / Math.max(1, 10)) * 100) },
        { tone: "coral", title: "Evidence stages", val: `${ctx.evDone}/${ctx.evTotal}`, badge: "Real", sub: "proof checks", link: "See evidence", view: "evidence", widget: "eq" },
      ],
    },
    Math: {
      title: "Math",
      eyebrow: "Algebra, Quadratics, Calculus & Vectors",
      paletteHint: "mono",
      gaugeTitle: "Math progress",
      gaugeBadge: "Math",
      gaugeNoteTitle: "No fake scores",
      gaugeNote: "Add Math targets and log minutes in Evidence to track real growth.",
      chartTitle: "Problem-solving hours",
      chartUnit: "h",
      chartSub: "logged Math hours",
      series: ZERO_SERIES,
      heatTitle: "Math study rhythm",
      heat: ZERO_HEAT,
      donutTitle: "Math vault mix",
      donutSub: "By item type",
      donutParts: null,
      match: () => true,
      kpis: (ctx) => [
        { tone: "sky", title: "Math milestones", val: `${ctx.subDone}/${ctx.subTotal}`, badge: `${ctx.subPct}%`, sub: "complete", link: "Math targets", view: "targets", widget: "bars", barPct: ctx.subPct },
        { tone: "mint", title: "Logged hours", val: `${ctx.subStreakHours.toFixed(1)}h`, badge: "Live", sub: "from tracker", link: "Log session", view: "evidence", widget: "spark" },
        { tone: "lemon", title: "Vault items", val: String(ctx.subVault), badge: "Real", sub: "notes & formulas", link: "Open vault", view: "vault", widget: "ring", ringPct: Math.min(100, ctx.subVault * 10) },
        { tone: "coral", title: "Curiosities", val: String(ctx.subCuriosity), badge: "Inbox", sub: "open questions", link: "Curiosity inbox", view: "curiosity", widget: "eq" },
      ],
    },
    Physics: {
      title: "Physics",
      eyebrow: "Mechanics, Forces, Kinematics & Space",
      paletteHint: "mono",
      gaugeTitle: "Physics progress",
      gaugeBadge: "Physics",
      gaugeNoteTitle: "No fake scores",
      gaugeNote: "Add Physics targets and log minutes in Evidence to track real growth.",
      chartTitle: "Theory & lab hours",
      chartUnit: "h",
      chartSub: "logged Physics hours",
      series: ZERO_SERIES,
      heatTitle: "Physics study rhythm",
      heat: ZERO_HEAT,
      donutTitle: "Physics vault mix",
      donutSub: "By item type",
      donutParts: null,
      match: () => true,
      kpis: (ctx) => [
        { tone: "sky", title: "Physics milestones", val: `${ctx.subDone}/${ctx.subTotal}`, badge: `${ctx.subPct}%`, sub: "complete", link: "Physics targets", view: "targets", widget: "bars", barPct: ctx.subPct },
        { tone: "mint", title: "Logged hours", val: `${ctx.subStreakHours.toFixed(1)}h`, badge: "Live", sub: "from tracker", link: "Log session", view: "evidence", widget: "spark" },
        { tone: "lemon", title: "Vault items", val: String(ctx.subVault), badge: "Real", sub: "notes & diagrams", link: "Open vault", view: "vault", widget: "ring", ringPct: Math.min(100, ctx.subVault * 10) },
        { tone: "coral", title: "Curiosities", val: String(ctx.subCuriosity), badge: "Inbox", sub: "open questions", link: "Curiosity inbox", view: "curiosity", widget: "eq" },
      ],
    },
    SAT: {
      title: "SAT",
      eyebrow: "Timed Modules, Accuracy & Mistake Log",
      paletteHint: "mono",
      gaugeTitle: "SAT readiness",
      gaugeBadge: "SAT",
      gaugeNoteTitle: "No fake scores",
      gaugeNote: "Log timed drills, mistakes, and minutes to track real readiness.",
      chartTitle: "SAT study hours",
      chartUnit: "h",
      chartSub: "logged SAT hours",
      series: ZERO_SERIES,
      heatTitle: "SAT drill rhythm",
      heat: ZERO_HEAT,
      donutTitle: "SAT vault mix",
      donutSub: "By item type",
      donutParts: null,
      match: () => true,
      kpis: (ctx) => [
        { tone: "sky", title: "SAT milestones", val: `${ctx.subDone}/${ctx.subTotal}`, badge: `${ctx.subPct}%`, sub: "complete", link: "SAT targets", view: "targets", widget: "bars", barPct: ctx.subPct },
        { tone: "mint", title: "Logged hours", val: `${ctx.subStreakHours.toFixed(1)}h`, badge: "Live", sub: "from tracker", link: "Log session", view: "evidence", widget: "spark" },
        { tone: "lemon", title: "Mistakes logged", val: String(state.vault.filter((v) => v.domain === "SAT" && v.type === "Mistake").length), badge: "Real", sub: "in Mistake Log", link: "See mistakes", view: "evidence", widget: "ring", ringPct: Math.min(100, state.vault.filter((v) => v.domain === "SAT" && v.type === "Mistake").length * 10) },
        { tone: "coral", title: "Curiosities", val: String(ctx.subCuriosity), badge: "Inbox", sub: "open questions", link: "Curiosity inbox", view: "curiosity", widget: "eq" },
      ],
    },
    Technology: {
      title: "Technology",
      eyebrow: "Coding, AI, Simulations & Real Builds",
      paletteHint: "mono",
      gaugeTitle: "Builder velocity",
      gaugeBadge: "Technology",
      gaugeNoteTitle: "No fake scores",
      gaugeNote: "Add builds like OS or Neural Networks and tick real subtopics.",
      chartTitle: "Build & coding hours",
      chartUnit: "h",
      chartSub: "logged Technology hours",
      series: ZERO_SERIES,
      heatTitle: "Shipping rhythm",
      heat: ZERO_HEAT,
      donutTitle: "Tech vault mix",
      donutSub: "By item type",
      donutParts: null,
      match: () => true,
      kpis: (ctx) => [
        { tone: "sky", title: "Active builds", val: String(state.projects.filter((p) => p.domain === "Technology").length), badge: "Lab", sub: "in Project Lab", link: "Open Project Lab", view: "projects", widget: "bars", barPct: ctx.subPct },
        { tone: "mint", title: "Logged hours", val: `${ctx.subStreakHours.toFixed(1)}h`, badge: "Live", sub: "from tracker", link: "Log session", view: "evidence", widget: "spark" },
        { tone: "lemon", title: "Code snippets", val: String(state.vault.filter((v) => v.domain === "Technology" && v.type === "Code").length), badge: "Real", sub: "in Vault", link: "Open vault", view: "vault", widget: "ring", ringPct: Math.min(100, state.vault.filter((v) => v.domain === "Technology" && v.type === "Code").length * 10) },
        { tone: "coral", title: "Curiosities", val: String(ctx.subCuriosity), badge: "Inbox", sub: "ideas to build", link: "Curiosity inbox", view: "curiosity", widget: "eq" },
      ],
    },
  };

  let state = loadState();
  if (!state.streaks) state.streaks = createSeedState().streaks;
  let refreshOptionWheelPreview = () => {};
  let editingGoal = false;
  let openTargetModalId = null;

  let currentView = "today";
  let activeDomain = "All domains";
  let mentorDepth = "16";
  let dashScope = "all";
  let activeBarIdx = 9; // Oct
  let donutFocus = -1;

  // View-local filters
  let targetFilter = "all";
  let targetCarouselIdx = 0;
  let curiosityFilter = "all";
  let vaultSearch = "";
  let vaultTypeFilter = "all";
  let vaultConceptFilter = null;
  let selectedVaultId = state.vault[0]?.id || null;
  let showConceptMap = false;
  let captureDraft = null;
  let mcpServers = [];
  let mcpVaultPassphrase = null;
  const mcpConnections = new Map();
  const mcpDiscoveries = new Map();

  /* ---------- Persistence & Helpers ---------- */
  function loadState() {
    try {
      const raw = localStorage.getItem(ASTRA_STORAGE_KEY);
      if (raw) {
        const parsed = JSON.parse(raw);
        if (parsed && Array.isArray(parsed.targets)) return parsed;
      }
    } catch (_) {}
    const s = createSeedState();
    s.theme = "light";
    s.palette = "pastel";
    return s;
  }

  /* ---------- Real-Time Cloud + Multi-Tab Sync Engine (Race-Free) ---------- */
  const syncChannel = typeof BroadcastChannel !== "undefined" ? new BroadcastChannel("noir_sync") : null;
  let syncInFlight = false;
  let dirtySync = false;
  let pushQueued = false;
  let localChangeVersion = 0;

  function setSyncPill(text, color = "#888") {
    const el = document.getElementById("sync-status-pill");
    if (!el) return;
    el.textContent = text;
    el.style.color = color;
  }

  function updatePushButton() {
    const button = document.getElementById("push-data-btn");
    if (!button) return;
    button.disabled = syncInFlight;
    button.textContent = syncInFlight ? "Pushing…" : dirtySync ? "Push changes" : "Push";
    button.title = dirtySync
      ? "Publish your saved changes so everyone can see them"
      : "Publish your latest saved data so everyone can see it";
  }

  function applyRemoteState(remoteState) {
    if (!remoteState || typeof remoteState !== "object") return;
    // Never clobber unsaved local edits
    if (dirtySync || syncInFlight) return;
    state = remoteState;
    if (!state.streaks) state.streaks = createSeedState().streaks;
    applyAppearance(state.theme, state.palette, true);
    updateBadges();
    const modalOpen = !document.getElementById("modal-backdrop")?.hidden;
    if (!modalOpen) renderView();
    refreshOptionWheelPreview();
    updatePushButton();
  }

  async function pushCloudSync() {
    if (syncInFlight) {
      pushQueued = true;
      return;
    }
    syncInFlight = true;
    const versionAtStart = localChangeVersion;
    setSyncPill("● Publishing…", "#d4d4d4");
    updatePushButton();
    const snapshot = JSON.stringify({ state });
    try {
      const res = await fetch("/api/sync", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: snapshot,
      });
      if (!res.ok) throw new Error(`Sync HTTP ${res.status}`);
      const ack = await res.json().catch(() => ({}));
      if (!pushQueued && localChangeVersion === versionAtStart) {
        if (ack.rev) state._rev = Number(ack.rev);
        if (ack.updatedAt) state._updatedAt = Number(ack.updatedAt);
        dirtySync = false;
        try { localStorage.setItem(ASTRA_STORAGE_KEY, JSON.stringify(state)); } catch (_) {}
        setSyncPill("● Published", "#22c55e");
      } else {
        dirtySync = true;
        setSyncPill("● Changes not pushed", "#f59e0b");
      }
    } catch (err) {
      dirtySync = true;
      setSyncPill("● Push failed", "#ef4444");
      toast(`Publish failed: ${err.message}`);
    } finally {
      syncInFlight = false;
      updatePushButton();
      if (pushQueued) {
        pushQueued = false;
        pushCloudSync();
      }
    }
  }

  async function pullCloudSync() {
    if (syncInFlight || dirtySync) return;
    try {
      const res = await fetch(`/api/sync?t=${Date.now()}`, { cache: "no-store" });
      if (!res.ok) {
        setSyncPill("● Local only", "#888");
        return;
      }
      const data = await res.json();
      if (syncInFlight || dirtySync) return;
      const localRev = Number(state._rev || 0);
      const remoteRev = Number(data.rev || 0);
      const localTs = Number(state._updatedAt || 0);
      const remoteTs = Number(data.updatedAt || 0);

      const remoteIsNewer =
        data.exists &&
        data.state &&
        (remoteRev > localRev || (remoteRev === localRev && remoteTs > localTs));

      if (remoteIsNewer) {
        applyRemoteState(data.state);
        setSyncPill("● Published data loaded", "#22c55e");
      } else {
        setSyncPill(data.exists ? "● Published" : "● Not published", data.exists ? "#22c55e" : "#888");
      }
    } catch (_) {
      setSyncPill("● Local only", "#888");
    }
  }

  if (syncChannel) {
    syncChannel.onmessage = (e) => {
      const incoming = e.data;
      if (!incoming || dirtySync || syncInFlight) return;
      const remoteRev = Number(incoming._rev || 0);
      const localRev = Number(state._rev || 0);
      if (remoteRev > localRev || (remoteRev === localRev && Number(incoming._updatedAt || 0) > Number(state._updatedAt || 0))) {
        applyRemoteState(incoming);
      }
    };
  }

  function saveState({ skipSync = false } = {}) {
    if (!skipSync) {
      state._updatedAt = Date.now();
      dirtySync = true;
      localChangeVersion += 1;
    }
    try {
      localStorage.setItem(ASTRA_STORAGE_KEY, JSON.stringify(state));
    } catch (_) {
      toast("Storage quota reached — export a backup.");
    }
    updateBadges();
    refreshOptionWheelPreview();
    if (!skipSync) {
      try { syncChannel?.postMessage(state); } catch (_) {}
      setSyncPill("● Changes not pushed", "#f59e0b");
      updatePushButton();
    }
  }

  function uid(prefix = "id") {
    return `${prefix}-${Date.now().toString(36)}-${Math.random().toString(36).slice(2, 6)}`;
  }

  function esc(str) {
    return String(str ?? "")
      .replace(/&/g, "&amp;")
      .replace(/</g, "&lt;")
      .replace(/>/g, "&gt;")
      .replace(/"/g, "&quot;")
      .replace(/'/g, "&#39;");
  }

  function toast(message) {
    const stack = document.getElementById("toast-stack");
    const el = document.createElement("div");
    el.className = "toast";
    el.textContent = message;
    stack.appendChild(el);
    setTimeout(() => {
      el.style.opacity = "0";
      el.style.transition = "opacity 0.25s ease";
      setTimeout(() => el.remove(), 260);
    }, 2600);
  }

  function applyAppearance(theme = state.theme, palette = state.palette, skipSync = false) {
    const selectedTheme = THEMES.some((option) => option.id === theme) ? theme : "light";
    const colorMode = selectedTheme === "dark" || selectedTheme === "midnight" ? "dark" : "light";
    state.theme = selectedTheme;
    state.palette = palette;
    const root = document.getElementById("cb-root");
    root.setAttribute("data-theme", selectedTheme);
    root.setAttribute("data-mode", colorMode);
    root.setAttribute("data-palette", palette);
    document.documentElement.setAttribute("data-theme", selectedTheme);
    document.documentElement.setAttribute("data-mode", colorMode);
    document.documentElement.setAttribute("data-palette", palette);

    const moon = document.getElementById("theme-icon-moon");
    const sun = document.getElementById("theme-icon-sun");
    if (moon && sun) {
      moon.style.display = colorMode === "dark" ? "none" : "block";
      sun.style.display = colorMode === "dark" ? "block" : "none";
    }
    saveState({ skipSync });
  }

  function inActiveDomain(item) {
    if (!activeDomain || activeDomain === "All domains") return true;
    return item.domain === activeDomain;
  }

  function updateBadges() {
    const dTargets = state.targets.filter(inActiveDomain);
    const dCuriosity = state.curiosity.filter(inActiveDomain);
    const dVault = state.vault.filter(inActiveDomain);
    const dProjects = state.projects.filter(inActiveDomain);

    const activeTargets = dTargets.filter((t) => t.status === "Active").length;
    const openCuriosity = dCuriosity.filter((c) => c.status !== "Answered").length;
    const bToday = document.getElementById("badge-today");
    if (bToday) bToday.textContent = state.lowEnergyMode ? "1" : String(Math.min(3, activeTargets));
    const bT = document.getElementById("badge-targets");
    if (bT) bT.textContent = String(activeTargets);
    const bC = document.getElementById("badge-curiosity");
    if (bC) bC.textContent = String(openCuriosity);
    const bV = document.getElementById("badge-vault");
    if (bV) bV.textContent = String(dVault.length);
    const bP = document.getElementById("badge-projects");
    if (bP) bP.textContent = String(dProjects.length);

    document.getElementById("low-energy-toggle")?.classList.toggle("is-on", !!state.lowEnergyMode);
    document.getElementById("dock-capture-nav")?.setAttribute("aria-current", currentView === "capture" ? "page" : "false");
  }

  function classifyText(text) {
    const t = text.toLowerCase();
    let subject = "General";
    const concepts = [];
    if (/parabola|quadratic|sat|algebra|equation|derivative|calculus|chain rule|matrix|integral/.test(t)) {
      subject = /calculus|derivative|chain rule|integral/.test(t) ? "AI / Math" : "Mathematics";
      if (/quadratic|parabola/.test(t)) concepts.push("Quadratics");
      if (/sat|timing/.test(t)) concepts.push("SAT Timing");
      if (/calculus|derivative|chain rule/.test(t)) concepts.push("Calculus");
    }
    if (/force|newton|satellite|orbit|projectile|gravity|vector|light|black hole|electric|field|fusion|fission|physics/.test(t)) {
      subject = /satell|orbit|black hole/.test(t) ? "Physics" : subject === "General" ? "Physics" : `${subject} + Physics`;
      if (/vector/.test(t)) concepts.push("Vectors");
      if (/projectile/.test(t)) concepts.push("Projectile Motion");
      if (/force|newton/.test(t)) concepts.push("Forces");
      if (/orbit|satellite|black hole/.test(t)) concepts.push("Orbital Mechanics");
    }
    if (/sea route|china sea|geopolitic|inflation|econom|hormuz|malacca|suez|energy|country|trade/.test(t)) {
      subject = /inflation|econom/.test(t) ? "Economics" : "Geopolitics";
      if (/sea|strait|route|china/.test(t)) concepts.push("Sea Routes");
      if (/energy|oil/.test(t)) concepts.push("Energy");
    }
    if (/code|app|simulat|website|javascript|python|neural|ai|backprop/.test(t)) {
      subject = subject === "General" ? "Coding" : subject;
      if (/simulat|app|visual/.test(t)) concepts.push("Simulation");
      if (/neural|backprop|ai/.test(t)) concepts.push("Neural Networks");
    }
    if (concepts.length === 0) concepts.push(subject);

    const isProject = /build|make|create|simulat|app|website|map|visualizer/.test(t);
    const kind = isProject ? "Project idea" : t.length > 70 || /why |how |difference/.test(t) ? "Research topic" : "Quick question";
    const difficulty = /relativity|black hole|backprop|quantum|eigen|calculus/.test(t)
      ? "Advanced"
      : /why|how|build|simulate/.test(t)
      ? "Intermediate"
      : "Foundational";

    return { subject, concepts: [...new Set(concepts)], kind, difficulty };
  }

  /* ---------- Navigation ---------- */
  function navigate(view) {
    if (!VIEW_META[view]) return;
    currentView = view;
    document.querySelectorAll(".cb-pill-tab").forEach((el) => {
      el.classList.toggle("active", el.dataset.view === view);
    });
    const cfg = SUBJECT_DASH[activeDomain] || SUBJECT_DASH["All domains"];
    document.getElementById("topbar-title").textContent = view === "today" ? cfg.title : VIEW_META[view].title;
    document.getElementById("topbar-eyebrow").textContent = view === "today" ? cfg.eyebrow : VIEW_META[view].eyebrow;
    updateBadges();
    renderView();
    window.scrollTo({ top: 0, behavior: "instant" });
  }

  function renderView() {
    const root = document.getElementById("view-root");
    switch (currentView) {
      case "today":
        root.innerHTML = renderToday();
        break;
      case "targets":
        root.innerHTML = renderTargets();
        bindCarouselSwipe();
        break;
      case "curiosity":
        root.innerHTML = renderCuriosity();
        break;
      case "vault":
        root.innerHTML = renderVault();
        break;
      case "projects":
        root.innerHTML = renderProjects();
        break;
      case "evidence":
        root.innerHTML = renderEvidence();
        break;
      case "capture":
        root.innerHTML = renderCapture();
        bindCaptureDropzone();
        break;
    }
  }

  /* ---------- Corbel SVG Builders for Dashboard ---------- */
  function buildGaugeSvg(score) {
    const ticks = 31;
    const lit = Math.round((score / 100) * (ticks - 1));
    const tickEls = Array.from({ length: ticks }, (_, i) => {
      const a = Math.PI - (i / (ticks - 1)) * Math.PI;
      const r1 = 104, r2 = i % 5 === 0 ? 113 : 109;
      const x1 = 120 + r1 * Math.cos(a);
      const y1 = 125 - r1 * Math.sin(a);
      const x2 = 120 + r2 * Math.cos(a);
      const y2 = 125 - r2 * Math.sin(a);
      return `<line x1="${x1.toFixed(1)}" y1="${y1.toFixed(1)}" x2="${x2.toFixed(1)}" y2="${y2.toFixed(1)}" stroke="var(--cb-primary)" stroke-width="2" stroke-linecap="round" opacity="${i <= lit ? 0.9 : 0.16}" />`;
    }).join("");

    const arcLen = Math.PI * 90;
    const dash = (score / 100) * arcLen;
    const ka = Math.PI - (score / 100) * Math.PI;
    const kx = 120 + 90 * Math.cos(ka);
    const ky = 125 - 90 * Math.sin(ka);

    return `
      <svg viewBox="0 0 240 136" style="width:100%; height:auto; overflow:visible;" role="img" aria-label="Focus score ${score} of 100">
        <defs>
          <linearGradient id="astra-gauge-g" x1="0" x2="1" y1="0" y2="0">
            <stop offset="0" style="stop-color:var(--cb-c2)" />
            <stop offset="0.55" style="stop-color:var(--cb-c1)" />
            <stop offset="1" style="stop-color:var(--cb-c4)" />
          </linearGradient>
        </defs>
        ${tickEls}
        <path d="M30 125 A90 90 0 0 1 210 125" fill="none" stroke="var(--cb-well)" stroke-width="16" stroke-linecap="round" />
        <path d="M30 125 A90 90 0 0 1 210 125" fill="none" stroke="url(#astra-gauge-g)" stroke-width="16" stroke-linecap="round" stroke-dasharray="${dash.toFixed(1)} ${arcLen.toFixed(1)}" />
        <circle cx="${kx.toFixed(1)}" cy="${ky.toFixed(1)}" r="10" fill="var(--cb-surface)" stroke="var(--cb-primary)" stroke-width="3" />
        <circle cx="${kx.toFixed(1)}" cy="${ky.toFixed(1)}" r="4" fill="var(--cb-primary)" />
      </svg>`;
  }

  function buildSparkSvg() {
    const pts = [20, 26, 22, 31, 28, 36, 33, 40];
    const lo = 16, hi = 42;
    const xy = pts.map((v, i) => [4 + i * (76 / 7), 34 - ((v - lo) / (hi - lo)) * 28]);
    const line = xy.map(([x, y], i) => `${i ? "L" : "M"}${x.toFixed(1)} ${y.toFixed(1)}`).join(" ");
    const end = xy[xy.length - 1];
    return `
      <svg viewBox="0 0 84 40" style="width:84px; height:40px; overflow:visible;">
        <defs>
          <linearGradient id="astra-spark" x1="0" x2="0" y1="0" y2="1">
            <stop offset="0" style="stop-color:var(--cb-c1); stop-opacity:0.28" />
            <stop offset="1" style="stop-color:var(--cb-c1); stop-opacity:0" />
          </linearGradient>
        </defs>
        <path d="${line} L80 40 L4 40 Z" fill="url(#astra-spark)" />
        <path d="${line}" fill="none" stroke="var(--cb-c1)" stroke-width="2.2" stroke-linecap="round" stroke-linejoin="round" />
        <circle cx="${end[0].toFixed(1)}" cy="${end[1].toFixed(1)}" r="3.2" fill="var(--cb-surface)" stroke="var(--cb-c1)" stroke-width="2.2" />
      </svg>`;
  }

  function buildMiniRing(pctNum) {
    const circ = 2 * Math.PI * 17;
    const dash = (Math.min(100, pctNum) / 100) * circ;
    return `
      <span style="position:relative; display:inline-grid; width:46px; height:46px;">
        <svg viewBox="0 0 44 44" style="width:100%; height:100%; transform:rotate(-90deg);">
          <circle cx="22" cy="22" r="17" fill="none" stroke="var(--cb-well)" stroke-width="5" />
          <circle cx="22" cy="22" r="17" fill="none" stroke="var(--cb-c3)" stroke-width="5" stroke-linecap="round" stroke-dasharray="${dash.toFixed(1)} ${circ.toFixed(1)}" />
        </svg>
        <b style="position:absolute; inset:0; display:grid; place-items:center; font-size:11px;">${Math.round(pctNum)}%</b>
      </span>`;
  }

  function buildDonutData() {
    const map = {};
    state.vault.forEach((v) => {
      const k = v.subject.includes("Math") || v.subject.includes("Physics")
        ? "Math & Physics"
        : v.subject.includes("Coding") || v.subject.includes("AI")
        ? "Coding & AI"
        : v.subject.includes("SAT")
        ? "SAT Prep"
        : "Geopolitics & World";
      map[k] = (map[k] || 0) + 1;
    });
    const entries = Object.entries(map).map(([label, value]) => ({ label, value }));
    const total = Math.max(1, entries.reduce((s, e) => s + e.value, 0));
    return { entries, total };
  }

  /* ---------- FinanceBento Pure-SVG Component Helpers ---------- */
  const FB_FONT = {
    "0": ["01110", "10001", "10011", "10101", "11001", "10001", "01110"],
    "1": ["00100", "01100", "00100", "00100", "00100", "00100", "01110"],
    "2": ["01110", "10001", "00001", "00010", "00100", "01000", "11111"],
    "3": ["11111", "00010", "00100", "00010", "00001", "10001", "01110"],
    "4": ["00010", "00110", "01010", "10010", "11111", "00010", "00010"],
    "5": ["11111", "10000", "11110", "00001", "00001", "10001", "01110"],
    "6": ["00110", "01000", "10000", "11110", "10001", "10001", "01110"],
    "7": ["11111", "00001", "00010", "00100", "01000", "01000", "01000"],
    "8": ["01110", "10001", "10001", "01110", "10001", "10001", "01110"],
    "9": ["01110", "10001", "10001", "01111", "00001", "00010", "01100"],
    "h": ["10000", "10000", "11110", "10001", "10001", "10001", "10001"],
    "m": ["00000", "00000", "11010", "10101", "10101", "10001", "10001"],
    "%": ["10001", "00010", "00100", "00100", "01000", "10001", "00000"],
    ":": ["0", "1", "1", "0", "1", "1", "0"],
    " ": ["00", "00", "00", "00", "00", "00", "00"],
  };

  function renderDotText(text, pitch = 6.2) {
    const str = String(text);
    let x = 0;
    let dots = "";
    for (const ch of str) {
      const g = FB_FONT[ch] || FB_FONT[ch.toLowerCase()] || FB_FONT[" "];
      const w = g[0].length;
      for (let r = 0; r < 7; r++) {
        for (let k = 0; k < w; k++) {
          const on = g[r][k] === "1";
          const cx = (x + k) * pitch + pitch / 2;
          const cy = r * pitch + pitch / 2;
          dots += `<circle cx="${cx.toFixed(1)}" cy="${cy.toFixed(1)}" r="${(pitch * 0.36).toFixed(2)}" fill="currentColor" opacity="${on ? 1 : 0.1}" />`;
        }
      }
      x += w + 1;
    }
    const width = Math.max(pitch, (x - 1) * pitch);
    const height = 7 * pitch;
    return `<span class="fb-dots-wrap" aria-label="${esc(str)}"><svg class="fb-dots-svg" width="${width.toFixed(1)}" height="${height.toFixed(1)}" viewBox="0 0 ${width.toFixed(1)} ${height.toFixed(1)}" aria-hidden="true">${dots}</svg></span>`;
  }

  function renderTickGauge(pct, subLabel = "of weekly goal") {
    const n = 40;
    const clamped = Math.max(0, Math.min(100, pct));
    const lit = Math.round((clamped / 100) * n);
    let lines = "";
    for (let i = 0; i <= n; i++) {
      const f = i / n;
      const a = 180 + f * 180;
      const rad = (a * Math.PI) / 180;
      const r1 = 108;
      const r2 = i % 5 === 0 ? 88 : 94;
      const x1 = r1 * Math.cos(rad);
      const y1 = r1 * Math.sin(rad);
      const x2 = r2 * Math.cos(rad);
      const y2 = r2 * Math.sin(rad);
      const active = i <= lit && clamped > 0;
      lines += `<line class="fb-gauge-tick" style="animation-delay:${i * 10}ms" x1="${x1.toFixed(1)}" y1="${y1.toFixed(1)}" x2="${x2.toFixed(1)}" y2="${y2.toFixed(1)}" stroke="${active ? "var(--fb-acc)" : "var(--fb-tick-off)"}" stroke-width="3" stroke-linecap="round" />`;
    }
    return `<svg class="fb-gauge-svg" viewBox="-122 -122 244 134" role="img" aria-label="${clamped}% ${esc(subLabel)}">
      ${lines}
      <text y="-24" text-anchor="middle" font-weight="300" font-size="44" fill="currentColor" letter-spacing="-2">${clamped}<tspan font-size="16" dy="-18" opacity="0.55">%</tspan></text>
      <text y="-2" text-anchor="middle" font-size="11.5" font-weight="500" fill="currentColor" opacity="0.55">${esc(subLabel)}</text>
    </svg>`;
  }

  function renderTickMeter(pct, ticks = 32) {
    const clamped = Math.max(0, Math.min(100, pct));
    const width = 240;
    let s = "";
    for (let i = 0; i < ticks; i++) {
      const x = 1 + (i * (width - 2)) / (ticks - 1);
      const on = clamped > 0 && i / (ticks - 1) <= clamped / 100;
      const y1 = i % 8 === 0 ? 0 : 4;
      s += `<line x1="${x.toFixed(1)}" x2="${x.toFixed(1)}" y1="${y1}" y2="12" stroke="${on ? "var(--fb-acc)" : "var(--fb-tick-off)"}" stroke-width="1.8" stroke-linecap="round" />`;
    }
    return `<svg class="fb-tick-meter" viewBox="0 0 ${width} 12" preserveAspectRatio="none" aria-hidden="true">${s}</svg>`;
  }

  /* ---------- VIEW 1: Today (Subject-Specific Corbel Bento Dashboard) ---------- */
  function renderToday() {
    const subTargets = state.targets.filter(inActiveDomain);
    const subVaultItems = state.vault.filter(inActiveDomain);
    const subCuriosityItems = state.curiosity.filter(inActiveDomain);
    const streak = getActiveStreakData();
    const week = (streak.days || []).slice(-7);
    const weekMinutes = week.reduce((sum, day) => sum + (day.minutes || 0), 0);
    const activeWeekDays = week.filter((day) => day.minutes > 0);
    const averageSession = activeWeekDays.length
      ? Math.round(weekMinutes / activeWeekDays.length)
      : 0;
    const weeklyGoalMinutes = Math.max(1, (streak.weeklyGoal || 0) * 60);
    const weeklyGoalPct = Math.min(100, Math.round((weekMinutes / weeklyGoalMinutes) * 100));
    const maxDayMinutes = Math.max(30, ...week.map((day) => day.minutes || 0));
    const milestoneTotal = subTargets.reduce((sum, target) => sum + target.milestones.length, 0);
    const milestoneDone = subTargets.reduce((sum, target) => sum + target.milestones.filter((m) => m.done).length, 0);
    const milestonePct = milestoneTotal ? Math.round((milestoneDone / milestoneTotal) * 100) : 0;
    const openCuriosities = subCuriosityItems.filter((item) => item.status !== "Answered");
    const activeTargets = subTargets.filter((target) => target.status !== "Completed");
    const visibleTargets = activeTargets.slice(0, 3);
    const visibleVault = subVaultItems.slice(0, 4);
    const visibleCuriosities = openCuriosities.slice(0, 3);
    const subjectLabel = activeDomain === "All domains" ? "All subjects" : activeDomain;
    const dayLabel = (day) => {
      const date = new Date(`${day.date}T00:00:00`);
      return Number.isNaN(date.getTime()) ? "" : date.toLocaleDateString("en", { weekday: "short" });
    };

    return `
      <!-- Instant Subject Switcher Bar -->
      <div class="cb-dash-actions">
        <div class="cb-seg" role="tablist" aria-label="Subject dashboard">
          ${["All domains", "Math", "Physics", "SAT", "Technology"]
            .map(
              (dom) => `
            <button class="cb-seg-btn ${activeDomain === dom ? "active" : ""}" data-action="switch-subject" data-domain="${esc(dom)}">${dom === "All domains" ? "All" : dom}</button>`
            )
            .join("")}
        </div>
        <div class="row wrap" style="gap:8px;">
          <button class="cb-btn cb-btn-sm" data-action="random-curiosity">Random curiosity</button>
          <button class="cb-btn cb-btn-sm" data-action="nav" data-view="capture">Open capture</button>
          <button class="cb-btn cb-btn-ink cb-btn-sm" data-action="export-portfolio">Export</button>
        </div>
      </div>

      ${state.lowEnergyMode ? `<div class="low-energy-banner"><span><strong>Low-energy mode active:</strong> Focusing on one small milestone today.</span><button class="cb-btn cb-btn-sm" data-action="toggle-low-energy">Exit</button></div>` : ""}

      <section class="today-bento" aria-label="${esc(subjectLabel)} learning dashboard">
        <article class="today-bento-hero today-bento-card">
          <div class="today-bento-hero-top">
            <div>
              <span class="today-bento-eyebrow">Learning overview · ${esc(subjectLabel)}</span>
              <h2>This week, in focus.</h2>
            </div>
            <span class="today-bento-live"><i></i> Live data</span>
          </div>
          <div class="today-bento-hero-total">
            ${renderDotText(formatHm(weekMinutes), 6)}
            <span>logged this week</span>
          </div>
          <div class="today-bento-week-chart" role="img" aria-label="Study minutes over the last seven days">
            ${week.map((day, idx) => {
              const minutes = Math.max(0, day.minutes || 0);
              const isToday = idx === week.length - 1;
              const height = minutes ? Math.max(8, Math.round((minutes / maxDayMinutes) * 100)) : 4;
              return `<div class="today-bento-day ${isToday ? "is-today" : ""}" title="${esc(day.date)} · ${minutes} min">
                <span class="today-bento-bar-track"><i style="height:${height}%;"></i></span>
                <span>${esc(dayLabel(day))}</span>
              </div>`;
            }).join("")}
          </div>
          <div class="today-bento-hero-foot">
            <span>${activeWeekDays.length} study day${activeWeekDays.length === 1 ? "" : "s"} logged</span>
            <button class="today-bento-primary" data-action="log-study-session">+ Log ${streak.lessonMinutes || 25} min</button>
          </div>
          <span class="today-bento-orbit" aria-hidden="true"></span>
        </article>

        <article class="today-bento-goal today-bento-card">
          <div class="today-bento-card-head">
            <div>
              <span class="today-bento-eyebrow">Weekly rhythm</span>
              <h2>Focus goal</h2>
            </div>
            <span class="today-bento-icon" aria-hidden="true">↗</span>
          </div>
          ${renderTickGauge(weeklyGoalPct, "of weekly goal")}
          <div class="today-bento-goal-values">
            <span><strong>${formatHm(weekMinutes)}</strong> completed</span>
            <span><strong>${streak.weeklyGoal || 0}h</strong> goal</span>
          </div>
          ${renderTickMeter(weeklyGoalPct, 36)}
          <button class="today-bento-text-link" data-action="nav" data-view="evidence">Open study tracker <span>→</span></button>
        </article>

        <section class="today-bento-metrics" aria-label="Learning metrics">
          <article class="today-bento-metric today-bento-card">
            <span class="today-bento-metric-icon">✓</span>
            <span class="today-bento-eyebrow">Milestone progress</span>
            <strong>${milestoneTotal ? `${milestoneDone}/${milestoneTotal}` : "—"}</strong>
            <span class="today-bento-metric-note">${milestonePct}% of milestones complete</span>
            ${renderTickMeter(milestonePct, 24)}
          </article>
          <article class="today-bento-metric today-bento-card">
            <span class="today-bento-metric-icon">◷</span>
            <span class="today-bento-eyebrow">Average session</span>
            <strong>${averageSession ? formatHm(averageSession) : "—"}</strong>
            <span class="today-bento-metric-note">${activeWeekDays.length} active day${activeWeekDays.length === 1 ? "" : "s"} this week</span>
          </article>
          <article class="today-bento-metric today-bento-card">
            <span class="today-bento-metric-icon">▤</span>
            <span class="today-bento-eyebrow">Knowledge vault</span>
            <strong>${subVaultItems.length}</strong>
            <span class="today-bento-metric-note">saved ${activeDomain === "All domains" ? "across subjects" : `for ${esc(activeDomain)}`}</span>
          </article>
          <article class="today-bento-metric today-bento-card">
            <span class="today-bento-metric-icon">✳</span>
            <span class="today-bento-eyebrow">Open curiosities</span>
            <strong>${openCuriosities.length}</strong>
            <span class="today-bento-metric-note">questions to explore</span>
          </article>
        </section>

        <section class="today-bento-work today-bento-card">
          <div class="today-bento-section-head">
            <div>
              <span class="today-bento-eyebrow">Keep your momentum</span>
              <h2>${activeDomain === "All domains" ? "Today’s mission" : `${esc(activeDomain)} mission`}</h2>
            </div>
            <button class="today-bento-text-link" data-action="nav" data-view="targets">All targets <span>→</span></button>
          </div>
          ${visibleTargets.length ? `<div class="today-bento-target-list">
            ${visibleTargets.map((target, i) => {
              const meta = TARGET_TYPES[target.type] || TARGET_TYPES.mastery;
              const milestones = state.lowEnergyMode ? target.milestones.slice(0, 1) : target.milestones;
              const done = target.milestones.filter((m) => m.done).length;
              const total = target.milestones.length;
              const pct = total ? Math.round((done / total) * 100) : 0;
              return `<article class="today-bento-target">
                <span class="today-bento-target-index">0${i + 1}</span>
                <div class="today-bento-target-main">
                  <div class="today-bento-target-top"><span class="today-bento-target-type">${esc(meta.label)}</span><span>${done}/${total} milestones</span></div>
                  <h3>${esc(target.title)}</h3>
                  ${renderTickMeter(pct, 28)}
                  <ul class="today-bento-milestones">
                    ${milestones.slice(0, 2).map((milestone) => `<li class="${milestone.done ? "is-done" : ""}" data-action="toggle-milestone" data-target="${target.id}" data-milestone="${milestone.id}"><span>${milestone.done ? "✓" : ""}</span>${esc(milestone.text)}</li>`).join("")}
                  </ul>
                </div>
                <button class="today-bento-target-action" data-action="open-evidence-modal" data-target="${target.id}" aria-label="Log evidence for ${esc(target.title)}">↗</button>
              </article>`;
            }).join("")}
          </div>` : `<div class="today-bento-empty">
            <span class="today-bento-empty-mark">＋</span>
            <div><strong>No active targets yet</strong><p>Add a target to give your study sessions direction.</p></div>
            <button class="today-bento-text-link" data-action="nav" data-view="targets">Create target <span>→</span></button>
          </div>`}
          <div class="today-bento-maintenance ${state.dailyMission.maintenanceDone ? "is-done" : ""}" data-action="toggle-maintenance">
            <span class="today-bento-maintenance-check">${state.dailyMission.maintenanceDone ? "✓" : ""}</span>
            <span><strong>Daily reset</strong><small>${esc(state.dailyMission.maintenanceText)}</small></span>
            <span class="today-bento-maintenance-time">15 min</span>
          </div>
        </section>

        <div class="today-bento-side">
          <section class="today-bento-list-card today-bento-card">
            <div class="today-bento-section-head">
              <div><span class="today-bento-eyebrow">Recently saved</span><h2>Knowledge vault</h2></div>
              <button class="today-bento-round-link" data-action="nav" data-view="vault" aria-label="Open vault">↗</button>
            </div>
            ${visibleVault.length ? `<div class="today-bento-link-list">
              ${visibleVault.map((item) => `<button class="today-bento-list-row" data-action="select-vault-jump" data-id="${item.id}">
                <span class="today-bento-list-icon">▤</span><span class="today-bento-list-copy"><strong>${esc(item.title)}</strong><small>${esc(item.subject || item.domain || item.type)}</small></span><span class="today-bento-list-tag">${esc(item.type)}</span>
              </button>`).join("")}
            </div>` : `<p class="today-bento-list-empty">Your saved notes and ideas will show up here.</p>`}
          </section>

          <section class="today-bento-list-card today-bento-card">
            <div class="today-bento-section-head">
              <div><span class="today-bento-eyebrow">Questions worth following</span><h2>Curiosity queue</h2></div>
              <button class="today-bento-round-link" data-action="nav" data-view="curiosity" aria-label="Open curiosity inbox">↗</button>
            </div>
            ${visibleCuriosities.length ? `<div class="today-bento-link-list">
              ${visibleCuriosities.map((item) => `<button class="today-bento-list-row" data-action="nav" data-view="curiosity">
                <span class="today-bento-list-icon today-bento-curiosity-icon">✳</span><span class="today-bento-list-copy"><strong>${esc(item.question)}</strong><small>${esc(item.subject || item.domain || "Open question")}</small></span><span class="today-bento-list-tag">${esc(item.status)}</span>
              </button>`).join("")}
            </div>` : `<p class="today-bento-list-empty">Capture a question whenever curiosity strikes.</p>`}
          </section>
        </div>
      </section>`;
  }

  /* ---------- VIEW 2: Targets (Circular Carousel UI) ---------- */
  function getCarouselPos(index, activeIndex, total) {
    if (total === 1) return { x: 0, y: -96, scale: 1, opacity: 1, zIndex: 5 };
    const VISIBLE_COUNT = Math.min(5, Math.max(3, total));
    const RADIUS_X = 220;
    const RADIUS_Y = 92;
    let offset = index - activeIndex;
    const half = Math.floor(VISIBLE_COUNT / 2);
    if (offset > total / 2) offset -= total;
    if (offset < -total / 2) offset += total;
    if (Math.abs(offset) > half + 1) return null;

    const angle = (offset / VISIBLE_COUNT) * Math.PI;
    const x = Math.sin(angle) * RADIUS_X;
    const y = -Math.cos(angle) * RADIUS_Y;
    const dist = Math.abs(offset);
    const maxDist = half + 1;
    const scale = Math.max(0.68, 1 - (dist / maxDist) * 0.28);
    const opacity = Math.max(0.32, 1 - (dist / maxDist) * 0.65);
    const zIndex = VISIBLE_COUNT - dist + 2;
    return { x, y, scale, opacity, zIndex };
  }

  /* ---------- Local AI Topic-to-Subtopics Decomposition Engine ---------- */
  const TOPIC_SYLLABI = [
    {
      match: /\b(os|operating system|operating systems)\b/i,
      subtopics: [
        "Kernel & User vs. Kernel Mode",
        "Boot Workflow & BIOS/UEFI Initialization",
        "System Calls & Interrupt Handling",
        "Processes, PCB & Context Switching",
        "CPU Scheduling Algorithms (FCFS, SJF, RR, MLFQ)",
        "Threads, Concurrency & Race Conditions",
        "Synchronization (Mutex, Semaphores, Monitors)",
        "Deadlocks (Conditions, Prevention, Detection)",
        "Memory Management, Paging & Segmentation",
        "Virtual Memory & Page Replacement (LRU, FIFO)",
        "File Systems, Inodes & Disk Scheduling",
        "I/O Management, Device Drivers & Security",
      ],
    },
    {
      match: /neural|deep learning|backprop|transformer|llm|machine learning|\bml\b|\bai\b/i,
      subtopics: [
        "Perceptrons, Weights, Biases & Activation Functions",
        "Forward Propagation & Matrix Dimensions",
        "Loss Functions (MSE, Cross-Entropy)",
        "Chain Rule & Backpropagation Workflow",
        "Gradient Descent, Learning Rate & Optimizers (Adam/SGD)",
        "Overfitting, Regularization & Dropout",
        "Batch Normalization & Initialization",
        "Model Evaluation Metrics (Precision, Recall, F1)",
        "CNNs, RNNs & Attention / Transformers",
        "Build a Tiny Network from Scratch",
      ],
    },
    {
      match: /quadratic|parabola/i,
      subtopics: [
        "Standard, Vertex & Factored Forms",
        "How a, b, and c Transform the Parabola",
        "Axis of Symmetry & Vertex (−b/2a)",
        "Completing the Square",
        "Factoring & Quadratic Formula",
        "Discriminant (Δ = b² − 4ac) & Root Types",
        "Vieta's Formulas (Sum & Product of Roots)",
        "Quadratic Inequalities & Word Problems",
      ],
    },
    {
      match: /calculus|derivative|integral|chain rule/i,
      subtopics: [
        "Limits & Continuity Intuition",
        "Definition of the Derivative (Rate of Change)",
        "Power, Product & Quotient Rules",
        "Chain Rule for Composite Functions",
        "Implicit Differentiation & Related Rates",
        "Critical Points, Extrema & Optimization",
        "Definite & Indefinite Integrals",
        "Fundamental Theorem of Calculus",
      ],
    },
    {
      match: /linear algebra|matrix|matrices|vector space|eigen/i,
      subtopics: [
        "Vectors, Magnitude & Dot Product",
        "Linear Combinations & Span",
        "Systems of Equations & Row Reduction",
        "Matrix Multiplication as Transformations",
        "Determinants & Geometric Meaning",
        "Inverses, Rank & Null Space",
        "Eigenvalues & Eigenvectors",
      ],
    },
    {
      match: /newton|force|dynamics|free.?body|friction/i,
      subtopics: [
        "Newton's First, Second & Third Laws",
        "Free-Body Diagram Workflow",
        "Normal Force, Tension & Weight",
        "Static vs. Kinetic Friction",
        "Inclined Planes & Axis Rotation",
        "Connected Blocks & Pulley Systems",
        "Circular Motion & Centripetal Force",
      ],
    },
    {
      match: /projectile|kinematics|motion/i,
      subtopics: [
        "Position, Velocity & Acceleration Graphs",
        "1D Kinematic Equations",
        "Vector Decomposition (v·cos θ, v·sin θ)",
        "2D Trajectory x(t) & y(t) Derivation",
        "Time of Flight, Max Height & Range",
        "Air Resistance / Quadratic Drag Comparison",
      ],
    },
    {
      match: /electromagnet|electric|magnetic|circuit|maxwell/i,
      subtopics: [
        "Electric Charge & Coulomb's Law",
        "Electric Fields & Field Lines",
        "Electric Potential & Voltage",
        "Capacitance & Dielectrics",
        "Current, Resistance & Ohm's Law",
        "Series vs. Parallel Circuits (Kirchhoff's Laws)",
        "Magnetic Fields, Lorentz Force & Induction",
      ],
    },
    {
      match: /thermo|heat|entropy|gas/i,
      subtopics: [
        "Temperature, Heat & Internal Energy",
        "Zeroth & First Law of Thermodynamics",
        "Ideal Gas Law & Kinetic Theory",
        "Work in PV Diagrams (Isobaric/Isothermal/Adiabatic)",
        "Heat Engines, Carnot Efficiency",
        "Second Law & Entropy Intuition",
      ],
    },
    {
      match: /quantum|relativity|black hole|orbit|gravity|nuclear|fusion|fission/i,
      subtopics: [
        "Core Experimental Evidence & Why Classical Fails",
        "Fundamental Equations & Physical Units",
        "Energy, Momentum & Conservation Laws",
        "Key Intuition / Thought Experiments",
        "Real-World Applications & Scales",
        "Edge Cases & Common Misconceptions",
      ],
    },
    {
      match: /sat math|sat timing|sat prep|digital sat/i,
      subtopics: [
        "Algebra & Linear Systems Speed Drills",
        "Quadratic & Exponential Form Recognition",
        "Geometry, Circles & Right Triangles",
        "Ratios, Percentages & Data Interpretation",
        "Desmos Graphing Shortcuts",
        "Sign-Error & Question-Stem Trap Check",
        "35-Minute Pacing Simulation",
      ],
    },
    {
      match: /sat reading|command of evidence|inference|grammar/i,
      subtopics: [
        "Main Idea & Purpose Identification",
        "Command of Evidence (Text & Data)",
        "Inference & Extreme-Word Trap Detection",
        "Transitions & Logical Flow",
        "Standard English Conventions (Punctuation)",
        "Timed Passage Pacing Drill",
      ],
    },
    {
      match: /dsa|algorithm|data structure|leetcode|graph|tree/i,
      subtopics: [
        "Time & Space Complexity (Big-O)",
        "Arrays, Strings & Hash Maps",
        "Two Pointers & Sliding Window",
        "Stacks, Queues & Linked Lists",
        "Binary Search & Sorting Patterns",
        "Recursion & Backtracking",
        "Trees, BFS & DFS Traversals",
        "Graphs (Shortest Path, Topological Sort)",
        "Dynamic Programming (Memoization & Tabulation)",
      ],
    },
    {
      match: /network|tcp|http|dns|internet|socket/i,
      subtopics: [
        "OSI & TCP/IP Layer Model",
        "IP Addressing, Subnets & Routing",
        "DNS Resolution Workflow",
        "TCP Handshake, Flow & Congestion Control",
        "UDP vs. TCP Tradeoffs",
        "HTTP/HTTPS, TLS Handshake & REST",
        "Sockets, WebSockets & Real-Time Flow",
      ],
    },
    {
      match: /database|sql|postgres|nosql|index/i,
      subtopics: [
        "Relational Modeling & Normalization",
        "Core SQL Queries, Joins & Aggregations",
        "Indexes (B-Tree) & Query Execution Plans",
        "Transactions & ACID Guarantees",
        "Isolation Levels & Locking",
        "Sharding, Replication & NoSQL Tradeoffs",
      ],
    },
    {
      match: /javascript|react|web dev|frontend|html|css|typescript/i,
      subtopics: [
        "DOM, Events & Rendering Pipeline",
        "Core Language (Closures, Scope, Prototypes)",
        "Async Workflow (Promises, async/await, Event Loop)",
        "State Management & Component Lifecycle",
        "API Fetching, Error Handling & Caching",
        "Performance & Accessibility Basics",
        "Build & Deploy a Complete Mini-App",
      ],
    },
    {
      match: /python/i,
      subtopics: [
        "Core Types, Collections & Comprehensions",
        "Functions, Closures & Decorators",
        "OOP, Classes & Data Classes",
        "File I/O, Modules & Virtual Environments",
        "Error Handling & Testing",
        "NumPy / Data Workflow Basics",
      ],
    },
    {
      match: /system design|architecture|backend|api/i,
      subtopics: [
        "Requirements & Capacity Estimation",
        "Client-Server Flow & Load Balancing",
        "API Design & Rate Limiting",
        "Caching Layers (Redis, CDN)",
        "Database Selection & Replication",
        "Message Queues & Async Workers",
        "Observability, Logging & Failure Recovery",
      ],
    },
  ];

  function analyzeTopicSubtopics(title, subject = "") {
    const combined = `${title} ${subject}`.trim();
    const matched = TOPIC_SYLLABI.find((s) => s.match.test(combined));
    if (matched) return [...matched.subtopics];
    const clean = title.trim() || "this topic";
    return [
      `Core Foundations & Terminology of ${clean}`,
      `Architecture, Structure & Overall Workflow`,
      `Key Mechanisms, Rules & Formulas`,
      `Common Patterns & Worked Examples`,
      `Edge Cases, Tradeoffs & Failure Modes`,
      `Hands-on Application / Mini-Project`,
      `Common Exam or Interview Traps`,
      `Explain ${clean} in Your Own Words`,
    ];
  }

  function activeCarouselTargets() {
    return state.targets.filter(inActiveDomain).filter((t) => t.status !== "Completed");
  }

  /* Smooth in-place GPU update for Circular Carousel (no DOM thrash!) */
  function updateCarouselInPlace() {
    const stage = document.getElementById("cc-stage");
    if (!stage) return;
    const filtered = activeCarouselTargets();
    const total = filtered.length;
    if (!total) return;
    targetCarouselIdx = ((targetCarouselIdx % total) + total) % total;

    const cards = stage.querySelectorAll(".cc-card");
    cards.forEach((card) => {
      const i = Number(card.dataset.idx);
      const pos = getCarouselPos(i, targetCarouselIdx, total);
      const isActive = i === targetCarouselIdx;
      if (!pos) {
        card.style.opacity = "0";
        card.style.pointerEvents = "none";
        card.style.zIndex = "0";
        return;
      }
      card.style.pointerEvents = "auto";
      card.style.transform = `translate3d(calc(-50% + ${pos.x.toFixed(1)}px), calc(-50% + ${pos.y.toFixed(1)}px), 0) scale(${pos.scale.toFixed(3)})`;
      card.style.opacity = pos.opacity.toFixed(2);
      card.style.zIndex = String(pos.zIndex);
      card.classList.toggle("is-active", isActive);
      card.setAttribute("aria-selected", String(isActive));
      card.title = isActive ? "Click for topics · Swipe up to complete" : "Click to focus";
    });

    const numEl = stage.querySelector(".cc-center-readout b");
    if (numEl) numEl.textContent = String(targetCarouselIdx + 1).padStart(2, "0");

    stage.querySelectorAll(".cc-dot").forEach((dot) => {
      const active = Number(dot.dataset.idx) === targetCarouselIdx;
      dot.classList.toggle("active", active);
      dot.setAttribute("aria-selected", String(active));
    });
  }

  let suppressCarouselClick = false;

  function bindCarouselSwipe() {
    const stage = document.getElementById("cc-stage");
    if (!stage) return;
    const cue = document.getElementById("cc-swipe-cue");

    let swipe = null;

    stage.addEventListener("pointerdown", (e) => {
      const card = e.target.closest(".cc-card.is-active");
      if (!card) return;
      swipe = {
        card,
        id: e.pointerId,
        startY: e.clientY,
        dy: 0,
        moved: false,
      };
      suppressCarouselClick = false;
    });

    stage.addEventListener("pointermove", (e) => {
      if (!swipe || e.pointerId !== swipe.id) return;
      const dy = Math.min(0, e.clientY - swipe.startY);
      swipe.dy = dy;
      if (!swipe.moved && Math.abs(dy) > 8) {
        swipe.moved = true;
        suppressCarouselClick = true;
        swipe.card.classList.add("is-swiping");
        swipe.card.setPointerCapture?.(swipe.id);
      }
      if (!swipe.moved) return;
      const filtered = activeCarouselTargets();
      const idx = Number(swipe.card.dataset.idx);
      const pos = getCarouselPos(idx, targetCarouselIdx, filtered.length) || { x: 0, y: -92, scale: 1 };
      const progress = Math.min(1, Math.abs(dy) / 140);
      swipe.card.style.transform = `translate3d(calc(-50% + ${pos.x.toFixed(1)}px), calc(-50% + ${(pos.y + dy).toFixed(1)}px), 0) scale(${(pos.scale * (1 - progress * 0.06)).toFixed(3)})`;
      swipe.card.style.opacity = String(Math.max(0.25, 1 - progress * 0.72));
      if (cue) {
        cue.textContent = dy < -75 ? "↑ Release to complete" : "↑ Swipe up to complete";
        cue.classList.toggle("ready", dy < -75);
      }
    });

    const finishSwipe = (e) => {
      if (!swipe) return;
      if (e.pointerId !== undefined && e.pointerId !== swipe.id) return;
      const { card, dy, moved } = swipe;
      swipe = null;
      card.classList.remove("is-swiping");

      if (!moved) return;
      if (dy < -75) {
        const targetId = card.dataset.target;
        const targetObj = state.targets.find((t) => t.id === targetId);
        card.classList.add("is-completing");
        card.style.transform = "translate3d(-50%, -320px, 0) scale(0.86)";
        card.style.opacity = "0";
        if (cue) {
          cue.textContent = "✓ Completed";
          cue.classList.add("ready");
        }
        setTimeout(() => {
          if (targetObj) {
            targetObj.status = "Completed";
            targetObj.milestones.forEach((m) => (m.done = true));
            saveState();
            toast(`Completed “${targetObj.title}”`);
          }
          renderView();
        }, 360);
      } else {
        if (cue) {
          cue.textContent = "↑ Swipe up to complete";
          cue.classList.remove("ready");
        }
        updateCarouselInPlace();
      }
      setTimeout(() => (suppressCarouselClick = false), 80);
    };

    stage.addEventListener("pointerup", finishSwipe);
    stage.addEventListener("pointercancel", finishSwipe);
  }

  function renderTargets() {
    const filtered = activeCarouselTargets();
    const total = filtered.length;
    if (total > 0) targetCarouselIdx = ((targetCarouselIdx % total) + total) % total;
    else targetCarouselIdx = 0;

    return `
      <div class="cc-minimal-wrap">
        <button class="cb-btn cb-btn-ink cb-btn-sm cc-add-top" data-action="new-target-modal">${activeDomain === "SAT" ? "+ Add SAT Plan" : "+ Add task"}</button>

        ${
          total === 0
            ? `<div class="empty-state">All tasks completed. Click <strong>+ Add task</strong> to add a new one.</div>`
            : `
          <section class="cc-stage" id="cc-stage" tabindex="0" role="region" aria-label="Targets circular carousel">
            <div class="cc-swipe-cue" id="cc-swipe-cue">↑ Swipe up to complete</div>
            <div class="cc-track">
              ${filtered
                .map((t, i) => {
                  const pos = getCarouselPos(i, targetCarouselIdx, total);
                  const isActive = i === targetCarouselIdx;
                  const meta = TARGET_TYPES[t.type] || TARGET_TYPES.mastery;
                  const doneCount = t.milestones.filter((m) => m.done).length;
                  const transform = pos
                    ? `translate3d(calc(-50% + ${pos.x.toFixed(1)}px), calc(-50% + ${pos.y.toFixed(1)}px), 0) scale(${pos.scale.toFixed(3)})`
                    : `translate3d(-50%, -50%, 0) scale(0.65)`;
                  const opacity = pos ? pos.opacity.toFixed(2) : "0";
                  const zIndex = pos ? pos.zIndex : 0;
                  const pe = pos ? "auto" : "none";
                  return `
                    <button
                      class="cc-card ${isActive ? "is-active" : ""}"
                      style="transform:${transform}; opacity:${opacity}; z-index:${zIndex}; pointer-events:${pe};"
                      data-action="cc-card-click"
                      data-idx="${i}"
                      data-target="${t.id}"
                      aria-selected="${isActive}"
                      role="option"
                      title="${isActive ? "Click to open topics" : "Click to focus"}"
                    >
                      <span class="cc-card-tag">${esc(meta.label)}</span>
                      <div>
                        <h3>${esc(t.title)}</h3>
                        <p>${doneCount}/${t.milestones.length} topics covered</p>
                      </div>
                    </button>`;
                })
                .join("")}

              <div class="cc-center-readout" aria-live="polite">
                <b>${String(targetCarouselIdx + 1).padStart(2, "0")}</b>
                <span>of ${String(total).padStart(2, "0")}</span>
              </div>
            </div>

            <div class="cc-controls">
              <button class="cc-nav-btn" data-action="cc-prev" aria-label="Previous task">‹</button>
              <div class="cc-dots" role="tablist">
                ${filtered
                  .map(
                    (_, i) =>
                      `<button class="cc-dot ${i === targetCarouselIdx ? "active" : ""}" data-action="cc-go" data-idx="${i}" role="tab" aria-selected="${i === targetCarouselIdx}" aria-label="Go to task ${i + 1}"></button>`
                  )
                  .join("")}
              </div>
              <button class="cc-nav-btn" data-action="cc-next" aria-label="Next task">›</button>
            </div>
          </section>`
        }
      </div>`;
  }

  function openTargetTopicsModal(targetId) {
    const t = state.targets.find((x) => x.id === targetId);
    if (!t) return;
    openTargetModalId = t.id;
    const done = t.milestones.filter((m) => m.done).length;
    openModal(`
      <div class="modal-header" style="margin-bottom:10px;">
        <div>
          <span class="section-kicker" style="color:#888888;">${esc(t.domain || t.subject)} · ${done}/${t.milestones.length} covered</span>
          <h2 class="modal-title" style="font-size:21px; margin-top:2px;">${esc(t.title)}</h2>
        </div>
        <div class="row" style="gap:6px;">
          <button class="cb-btn cb-btn-sm" data-action="edit-item" data-kind="target" data-id="${esc(t.id)}">Edit</button>
          <button class="icon-btn" data-action="close-modal">&times;</button>
        </div>
      </div>
      ${t.why ? `<div class="sat-plan-summary" style="margin-bottom:14px; white-space:pre-wrap;">${esc(t.why)}</div>` : ""}
      <ul class="vt-list">
        ${t.milestones
          .map(
            (m) => `
          <li class="vt-item ${m.done ? "done" : ""}" data-action="toggle-topic-modal" data-target="${t.id}" data-milestone="${m.id}">
            <span class="vt-tick">${m.done ? "✓" : ""}</span>
            <span class="vt-label">${esc(m.text)}</span>
          </li>`
          )
          .join("")}
      </ul>
      <form id="add-topic-form" data-target="${t.id}" style="display:flex; gap:8px; margin-top:16px;">
        <input class="input" name="topic" id="new-topic-input" placeholder="Add topic to cover…" required autocomplete="off" />
        <button type="submit" class="cb-btn cb-btn-ink cb-btn-sm" style="height:40px;">Add</button>
      </form>
    `);
  }

  /* ---------- VIEW 3: Curiosity Inbox ---------- */
  function renderCuriosity() {
    const scoped = state.curiosity.filter(inActiveDomain);
    const filtered = scoped.filter((c) => curiosityFilter === "all" || c.status === curiosityFilter);
    return `
      <div class="toolbar">
        <div class="filter-group">
          <button class="pill-btn ${curiosityFilter === "all" ? "active" : ""}" data-action="filter-curiosity" data-filter="all">All (${scoped.length})</button>
          ${CURIOSITY_STATUSES.map(
            (st) => `<button class="pill-btn ${curiosityFilter === st ? "active" : ""}" data-action="filter-curiosity" data-filter="${esc(st)}">${esc(st)}</button>`
          ).join("")}
        </div>
        <div class="row" style="gap:8px;">
          <button class="cb-btn btn-teal cb-btn-sm" data-action="random-curiosity">Random curiosity</button>
          <button class="cb-btn cb-btn-ink cb-btn-sm" data-action="quick-capture">+ I’m curious about…</button>
        </div>
      </div>

      ${
        filtered.length === 0
          ? `<div class="empty-state">No questions in "${esc(curiosityFilter)}" yet. Press <strong>C</strong> to capture one.</div>`
          : `<div class="grid-2">
              ${filtered
                .map(
                  (c) => `
                <article class="card stack-sm">
                  <div class="row-between wrap">
                    <div class="row" style="gap:6px;">
                      <span class="tag tag-amber">${esc(c.subject)}</span>
                      <span class="tag">${esc(c.kind)}</span>
                      <span class="tag">${esc(c.difficulty)}</span>
                    </div>
                    <select class="select" style="width:auto; min-height:30px; padding:3px 10px; font-size:12px;" data-action="curiosity-status" data-id="${c.id}">
                      ${CURIOSITY_STATUSES.map((s) => `<option value="${esc(s)}" ${s === c.status ? "selected" : ""}>${esc(s)}</option>`).join("")}
                    </select>
                  </div>
                  <h3 class="curiosity-q">“${esc(c.question)}”</h3>
                  <div class="small muted"><strong>Suggested next action:</strong> ${esc(c.suggestedAction)}</div>
                  <div class="row wrap" style="gap:5px;">
                    ${c.concepts.map((con) => `<button class="tag" data-action="jump-concept" data-concept="${esc(con)}">#${esc(con)}</button>`).join("")}
                    <span class="small faint" style="margin-left:auto;">${esc(c.source)} · ${esc(c.createdAt)}</span>
                  </div>
                  <div class="row wrap" style="gap:6px; padding-top:10px; border-top:1px solid var(--cb-line);">
                    <button class="cb-btn cb-btn-sm" data-action="edit-item" data-kind="curiosity" data-id="${esc(c.id)}">Edit</button>
                    <button class="cb-btn cb-btn-sm" data-action="curiosity-to-target" data-id="${c.id}">→ Target</button>
                    <button class="cb-btn cb-btn-sm" data-action="curiosity-to-project" data-id="${c.id}">→ Project</button>
                    <button class="cb-btn cb-btn-sm" data-action="curiosity-to-vault" data-id="${c.id}">→ Research Note</button>
                  </div>
                </article>`
                )
                .join("")}
            </div>`
      }`;
  }

  /* ---------- VIEW 4: Knowledge Vault ---------- */
  function renderConceptMapSvg() {
    const counts = {};
    state.vault.forEach((v) => v.concepts.forEach((c) => (counts[c] = (counts[c] || 0) + 1)));
    state.targets.forEach((t) => (t.concepts || []).forEach((c) => (counts[c] = (counts[c] || 0) + 1)));
    const nodes = Object.entries(counts).sort((a, b) => b[1] - a[1]).slice(0, 9);
    const cx = 310, cy = 125, rx = 225, ry = 88;
    const coords = nodes.map(([label, count], idx) => {
      if (idx === 0) return { label, count, x: cx, y: cy };
      const angle = ((idx - 1) / Math.max(1, nodes.length - 1)) * Math.PI * 2 - Math.PI / 2;
      return { label, count, x: Math.round(cx + Math.cos(angle) * rx), y: Math.round(cy + Math.sin(angle) * ry) };
    });
    const edges = [];
    for (let i = 0; i < coords.length; i++) {
      for (let j = i + 1; j < coords.length; j++) {
        const a = coords[i].label, b = coords[j].label;
        const shared =
          state.vault.some((v) => v.concepts.includes(a) && v.concepts.includes(b)) ||
          state.targets.some((t) => (t.concepts || []).includes(a) && (t.concepts || []).includes(b));
        if (shared) edges.push([coords[i], coords[j]]);
      }
    }
    return `
      <div class="concept-map-wrap">
        <div class="row-between" style="margin-bottom:8px;">
          <span class="small muted">Interactive concept map — click any node to filter everything linked to it</span>
          ${vaultConceptFilter ? `<button class="cb-btn cb-btn-sm" data-action="clear-concept-filter">Clear: ${esc(vaultConceptFilter)}</button>` : ""}
        </div>
        <svg viewBox="0 0 620 250">
          ${edges.map(([a, b]) => `<line x1="${a.x}" y1="${a.y}" x2="${b.x}" y2="${b.y}" stroke="currentColor" stroke-opacity="0.18" stroke-width="1.4" />`).join("")}
          ${coords
            .map((n) => {
              const active = vaultConceptFilter === n.label;
              const r = 18 + Math.min(12, n.count * 2.2);
              return `
              <g class="map-node" data-action="jump-concept" data-concept="${esc(n.label)}">
                <circle cx="${n.x}" cy="${n.y}" r="${r}" fill="${active ? "var(--cb-pill)" : "var(--cb-float)"}" stroke="${active ? "var(--cb-pill)" : "var(--cb-primary)"}" stroke-width="1.8" />
                <text x="${n.x}" y="${n.y + 4}" text-anchor="middle" font-size="10.5" font-weight="600" fill="${active ? "var(--cb-on-pill)" : "var(--cb-text)"}">${esc(n.label.length > 13 ? n.label.slice(0, 11) + "…" : n.label)}</text>
              </g>`;
            })
            .join("")}
        </svg>
      </div>`;
  }

  function renderVault() {
    const q = vaultSearch.trim().toLowerCase();
    const scoped = state.vault.filter(inActiveDomain);
    const filtered = scoped.filter((v) => {
      if (vaultTypeFilter !== "all" && v.type !== vaultTypeFilter) return false;
      if (vaultConceptFilter && !v.concepts.includes(vaultConceptFilter)) return false;
      if (q) return `${v.title} ${v.summary} ${v.body} ${v.subject} ${v.concepts.join(" ")}`.toLowerCase().includes(q);
      return true;
    });
    const active = scoped.find((v) => v.id === selectedVaultId) || filtered[0] || null;
    const relatedNotes = active ? state.vault.filter((v) => v.id !== active.id && v.concepts.some((c) => active.concepts.includes(c))) : [];
    const relatedTargets = active
      ? state.targets.filter((t) => active.linkedTargetIds?.includes(t.id) || (t.concepts || []).some((c) => active.concepts.includes(c)))
      : [];
    const relatedCuriosity = active ? state.curiosity.filter((c) => c.concepts.some((con) => active.concepts.includes(con))) : [];

    return `
      <div class="toolbar">
        <div class="row wrap" style="gap:8px; flex:1; min-width:220px;">
          <input class="cb-input" style="max-width:260px;" id="vault-search-input" type="search" placeholder="Search notes, formulas, mistakes…" value="${esc(vaultSearch)}" />
          <select class="select" style="width:auto;" id="vault-type-select">
            <option value="all" ${vaultTypeFilter === "all" ? "selected" : ""}>All types</option>
            ${VAULT_TYPES.map((t) => `<option value="${esc(t)}" ${vaultTypeFilter === t ? "selected" : ""}>${esc(t)}</option>`).join("")}
          </select>
          ${vaultConceptFilter ? `<button class="pill-btn active" data-action="clear-concept-filter">#${esc(vaultConceptFilter)} ×</button>` : ""}
        </div>
        <div class="row" style="gap:8px;">
          <button class="cb-btn cb-btn-sm" data-action="toggle-concept-map">${showConceptMap ? "Hide map" : "Concept map"}</button>
          <button class="cb-btn cb-btn-ink cb-btn-sm" data-action="new-vault-modal">+ Add to Vault</button>
        </div>
      </div>

      ${showConceptMap ? renderConceptMapSvg() : ""}

      <div class="vault-layout">
        <div class="stack-sm">
          ${filtered.length
            ? filtered
                .map(
                  (v) => `
                <article class="card card-interactive" style="${active && active.id === v.id ? "box-shadow: inset 0 0 0 2px var(--cb-text), var(--cb-shadow);" : ""}" data-action="select-vault" data-id="${v.id}">
                  <div class="row-between wrap" style="margin-bottom:4px;">
                    <div class="row" style="gap:6px;">
                      <span class="tag tag-${v.type === "Mistake" ? "rose" : v.type === "Code" ? "teal" : v.type === "Formula" ? "amber" : "purple"}">${esc(v.type)}</span>
                      <span class="tag">${esc(v.subject)}</span>
                      <span class="small faint">${esc(v.credibility)}</span>
                    </div>
                    <span class="small faint">${esc(v.updatedAt)}</span>
                  </div>
                  <h3 class="card-title">${esc(v.title)}</h3>
                  <p class="small muted" style="margin:0 0 8px;">${esc(v.summary)}</p>
                  <div class="row wrap" style="gap:5px;">${v.concepts.map((c) => `<span class="tag">#${esc(c)}</span>`).join("")}</div>
                </article>`
                )
                .join("")
            : `<div class="empty-state">No vault items match your filters.</div>`}
        </div>

        <aside class="card vault-detail">
          ${active
            ? `
            <div class="row-between wrap" style="margin-bottom:8px;">
              <span class="tag tag-amber">${esc(active.type)} · ${esc(active.credibility)}</span>
              <div class="row" style="gap:8px;">
                <span class="small faint">${esc(active.updatedAt)}</span>
                <button class="cb-btn cb-btn-sm" data-action="edit-item" data-kind="vault" data-id="${esc(active.id)}">Edit</button>
              </div>
            </div>
            <h2 class="card-title-lg">${esc(active.title)}</h2>
            <p class="muted small" style="margin:6px 0 12px;">${esc(active.summary)}</p>
            <pre style="white-space:pre-wrap; background:var(--cb-well); border-radius:14px; padding:12px; font-family:${active.type === "Code" ? "'JetBrains Mono', monospace" : "inherit"}; font-size:12.5px; margin:0; line-height:1.55;">${esc(active.body)}</pre>
            <div class="connection-group">
              <div class="small faint" style="font-weight:700; text-transform:uppercase; letter-spacing:0.06em; margin-bottom:6px;">Connected Concepts</div>
              <div class="row wrap" style="gap:6px;">${active.concepts.map((c) => `<button class="pill-btn" data-action="jump-concept" data-concept="${esc(c)}">#${esc(c)}</button>`).join("")}</div>
            </div>
            ${relatedTargets.length ? `<div class="connection-group"><div class="small faint" style="font-weight:700; text-transform:uppercase; letter-spacing:0.06em; margin-bottom:6px;">Related Targets</div><div class="stack-sm">${relatedTargets.map((t) => `<button class="connection-link" data-action="nav" data-view="targets"><span>${esc(t.title)}</span><span class="tag">${esc(TARGET_TYPES[t.type]?.label || t.type)}</span></button>`).join("")}</div></div>` : ""}
            ${relatedNotes.length ? `<div class="connection-group"><div class="small faint" style="font-weight:700; text-transform:uppercase; letter-spacing:0.06em; margin-bottom:6px;">Related Vault Items</div><div class="stack-sm">${relatedNotes.map((n) => `<button class="connection-link" data-action="select-vault" data-id="${n.id}"><span>${esc(n.title)}</span><span class="tag">${esc(n.type)}</span></button>`).join("")}</div></div>` : ""}
            ${relatedCuriosity.length ? `<div class="connection-group"><div class="small faint" style="font-weight:700; text-transform:uppercase; letter-spacing:0.06em; margin-bottom:6px;">Related Curiosity</div><div class="stack-sm">${relatedCuriosity.map((c) => `<button class="connection-link" data-action="nav" data-view="curiosity"><span>“${esc(c.question)}”</span><span class="tag">${esc(c.status)}</span></button>`).join("")}</div></div>` : ""}
          `
            : `<div class="empty-state">Select a Vault item to inspect connections.</div>`}
        </aside>
      </div>`;
  }

  /* ---------- VIEW 5: Project Lab ---------- */
  function renderProjects() {
    const cols = ["Todo", "Doing", "Done"];
    return `
      <div class="toolbar">
        <p class="muted small" style="margin:0;">Every strong curiosity question can become a tangible build, simulation, or research publication.</p>
        <div class="row" style="gap:8px;">
          <button class="cb-btn cb-btn-sm" data-action="export-portfolio">Export Portfolio (.md)</button>
          <button class="cb-btn cb-btn-ink cb-btn-sm" data-action="new-project-modal">+ New Project</button>
        </div>
      </div>
      <div class="stack">
        ${state.projects.filter(inActiveDomain)
          .map(
            (p) => `
          <section class="card">
            <div class="row-between wrap">
              <div>
                <div class="row" style="gap:6px; margin-bottom:4px;">
                  <span class="tag tag-purple">${esc(p.status)}</span>
                  <span class="small faint">From curiosity: “${esc(p.originCuriosity)}”</span>
                </div>
                <h2 class="card-title-lg" style="margin:0;">${esc(p.title)}</h2>
              </div>
              <div class="row" style="gap:6px;">
                <button class="cb-btn cb-btn-sm" data-action="edit-item" data-kind="project" data-id="${esc(p.id)}">Edit</button>
                <button class="cb-btn cb-btn-sm" data-action="add-project-task" data-id="${p.id}">+ Add task</button>
              </div>
            </div>
            <p class="muted small" style="margin:8px 0 10px;">${esc(p.goal)}</p>
            ${renderTickMeter(p.tasks.length ? Math.round((p.tasks.filter((t) => t.col === "Done").length / p.tasks.length) * 100) : 0, 32)}
            <div class="row wrap small" style="gap:6px; margin:8px 0;">
              <span class="faint">Required knowledge:</span>
              ${p.requiredKnowledge.map((k) => `<span class="tag">${esc(k)}</span>`).join("")}
            </div>
            <div class="kanban">
              ${cols
                .map(
                  (col) => `
                <div class="kanban-col">
                  <div class="kanban-col-title">${col}</div>
                  ${p.tasks
                    .filter((t) => t.col === col)
                    .map(
                      (t) => `
                    <div class="kanban-task">
                      <span>${esc(t.title)}</span>
                      <button class="cb-btn btn-ghost cb-btn-sm" style="padding:0 7px; height:26px;" data-action="advance-project-task" data-project="${p.id}" data-task="${t.id}" title="Move to next column">→</button>
                    </div>`
                    )
                    .join("")}
                </div>`
                )
                .join("")}
            </div>
          </section>`
          )
          .join("")}
      </div>`;
  }

  /* ---------- Ardeo Study Streak Tracker ---------- */
  function getActiveStreakData() {
    const key = activeDomain === "All domains" ? "All domains" : activeDomain;
    if (key !== "All domains" && state.streaks?.[key]) {
      return { key, ...state.streaks[key] };
    }
    // Combine all 4 subject streaks into one unified tracker
    const keys = Object.keys(state.streaks || {});
    const base = state.streaks?.[keys[0]]?.days || [];
    const combinedDays = base.map((d, idx) => ({
      date: d.date,
      minutes: keys.reduce((sum, k) => sum + (state.streaks[k].days[idx]?.minutes || 0), 0),
    }));
    const weeklyGoal = keys.reduce((s, k) => s + (state.streaks[k].weeklyGoal || 5), 0);
    return { key: "All domains", dailyMinimum: 30, weeklyGoal, lessonMinutes: 25, color: "#1fae86", days: combinedDays };
  }

  function formatHm(min) {
    return min < 60 ? `${min}m` : `${Math.floor(min / 60)}h ${String(min % 60).padStart(2, "0")}m`;
  }

  function renderArdeoStreak() {
    const s = getActiveStreakData();
    const days = s.days || [];
    const hit = (d) => !!d && d.minutes >= s.dailyMinimum;
    const today = days[days.length - 1];
    let streak = 0;
    for (let i = days.length - (hit(today) ? 1 : 2); i >= 0 && hit(days[i]); i--) streak++;
    let best = 0, run = 0;
    for (const d of days) { run = hit(d) ? run + 1 : 0; best = Math.max(best, run); }

    const week = days.slice(-7);
    const weekMin = week.reduce((a, d) => a + d.minutes, 0);
    const pct = Math.min(1, weekMin / 60 / Math.max(1, s.weeklyGoal));
    const barMax = Math.max(s.dailyMinimum * 3, 60, ...week.map((d) => d.minutes));
    const DOW = ["Su", "Mo", "Tu", "We", "Th", "Fr", "Sa"];
    const totalMin = days.reduce((a, d) => a + d.minutes, 0);
    const activeDays = days.filter((d) => d.minutes > 0).length;
    const lvl = (m) => (m <= 0 ? 0 : m < 30 ? 1 : m < 60 ? 2 : m < 90 ? 3 : 4);
    const R = 40, C = 2 * Math.PI * R;
    const offset = C * (1 - pct);

    return `
      <section class="as-root" style="--as-coral:${esc(s.color)};" aria-label="Study streak tracker">
        <div class="as-top-grid">
          <div class="as-coral">
            <div class="as-coral-head">
              <span class="as-coral-kicker">${esc(s.key === "All domains" ? "All domains · Combined streak" : `${s.key} streak`)}</span>
              <span class="as-best-pill">🏆 Best ${best} days</span>
            </div>
            <div class="as-hero-row">
              <div class="as-streak-num">
                <b>${streak}</b>
                <span class="as-streak-meta">🔥 day streak</span>
              </div>
              <button class="as-log-btn" data-action="log-study-session">+ Log ${s.lessonMinutes} min</button>
            </div>
            <div class="as-week-wrap">
              <div class="as-week-head">
                <span>This week · ${formatHm(weekMin)}</span>
                <span>${hit(today) ? "Today counted ✓" : `${s.dailyMinimum} min keeps it going`}</span>
              </div>
              <div class="as-week-bars">
                ${week
                  .map((d, i) => {
                    const isToday = i === week.length - 1;
                    const met = hit(d);
                    const h = Math.max(8, Math.min(100, Math.round((d.minutes / barMax) * 100)));
                    const dt = new Date(`${d.date}T00:00:00`);
                    return `
                      <div class="as-week-col" title="${d.date}: ${d.minutes} min">
                        <span class="as-week-track ${isToday ? "is-today" : ""}">
                          <i class="as-week-fill ${met ? "met" : ""}" style="height:${h}%;"></i>
                        </span>
                        <small class="as-week-day ${isToday ? "is-today" : ""}">${isToday ? "Today" : DOW[dt.getDay()]}</small>
                      </div>`;
                  })
                  .join("")}
              </div>
            </div>
          </div>

          <div class="as-navy">
            <div class="as-navy-head">
              <h3>Weekly goal</h3>
              <button class="as-edit-btn" data-action="toggle-goal-edit" title="Edit weekly goal">${editingGoal ? "✕" : "✎"}</button>
            </div>
            ${
              editingGoal
                ? `
                <div style="margin-top:auto; padding-top:14px;">
                  <div class="small" style="color:var(--as-on-deep-muted);">Hours a week (${esc(s.key)})</div>
                  <div class="as-editor-row">
                    <button class="as-step-btn" data-action="step-weekly-goal" data-delta="-1" aria-label="Decrease goal">−</button>
                    <output class="as-goal-out">${s.weeklyGoal}</output>
                    <button class="as-step-btn" data-action="step-weekly-goal" data-delta="1" aria-label="Increase goal">+</button>
                  </div>
                  <button class="cb-btn cb-btn-sm" style="margin-top:16px; background:var(--as-on-deep); color:var(--as-deep);" data-action="toggle-goal-edit">✓ Done</button>
                </div>`
                : `
                <div class="as-goal-body">
                  <div style="flex:1; min-width:0;">
                    <div class="as-goal-pct"><b>${Math.round(pct * 100)}</b><span>%</span></div>
                    <div class="as-goal-sub">${(weekMin / 60).toFixed(1)} of ${s.weeklyGoal} hrs · last 7 days</div>
                  </div>
                  <svg viewBox="0 0 100 100" style="width:102px; height:102px; transform:rotate(-90deg); flex-shrink:0;">
                    <circle cx="50" cy="50" r="${R}" fill="none" stroke="rgba(234,244,240,0.14)" stroke-width="11" />
                    <circle cx="50" cy="50" r="${R}" fill="none" stroke="var(--as-coral)" stroke-width="11" stroke-linecap="round" stroke-dasharray="${C.toFixed(1)}" stroke-dashoffset="${offset.toFixed(1)}" />
                  </svg>
                </div>
                <div class="as-goal-stats">
                  <div><small>To go</small><b>${pct >= 1 ? "Goal met" : `${(s.weeklyGoal - weekMin / 60).toFixed(1)} hrs`}</b></div>
                  <div><small>Daily pace</small><b>${formatHm(Math.ceil(Math.max(0, s.weeklyGoal * 60 - weekMin) / 7))}/day</b></div>
                </div>`
            }
          </div>
        </div>

        <div class="as-heat-card">
          <div class="as-heat-head">
            <div>
              <h3>Last 24 weeks</h3>
              <p>Every day you studied · hover any cell for exact minutes</p>
            </div>
            <dl class="as-heat-dl">
              <div><dt>Studied</dt><dd>${formatHm(totalMin)}</dd></div>
              <div><dt>Active days</dt><dd>${activeDays}</dd></div>
              <div><dt>Avg active</dt><dd>${formatHm(Math.round(totalMin / Math.max(1, activeDays)))}</dd></div>
            </dl>
          </div>
          <div class="as-heat-scroll">
            <div class="as-heat-grid">
              ${days
                .map((d, i) => `<i class="as-hc l${lvl(d.minutes)} ${i === days.length - 1 ? "now" : ""}" title="${d.date}: ${d.minutes ? formatHm(d.minutes) : "Rest day"}"></i>`)
                .join("")}
            </div>
          </div>
          <div class="as-heat-foot">
            <span>${esc(s.key === "All domains" ? "Logging adds +25 min to Math (or pick a subject tab first)" : `Live tracking for ${s.key}`)}</span>
            <div class="row" style="gap:5px;">
              <span>Less</span>
              ${[0, 1, 2, 3, 4].map((n) => `<i class="as-hc l${n}" style="width:13px; height:13px;"></i>`).join("")}
              <span>More</span>
            </div>
          </div>
        </div>
      </section>`;
  }

  /* ---------- VIEW 6: Evidence & Mastery ---------- */
  function renderEvidence() {
    const mistakes = state.vault.filter(inActiveDomain).filter((v) => v.type === "Mistake");
    const scopedMastery = state.mastery.filter(inActiveDomain);
    const scopedSessions = state.sessionEvidence.filter(inActiveDomain);
    return `
      <div class="stack">
        ${renderArdeoStreak()}
        <section class="card">
          <div class="row-between wrap" style="margin-bottom:10px;">
            <div>
              <h2 class="card-title-lg" style="margin:0;">Evidence-Based Mastery Map</h2>
              <p class="small muted" style="margin:4px 0 0;">Click any stage to toggle real evidence — never fake percentages.</p>
            </div>
            <button class="cb-btn cb-btn-ink cb-btn-sm" data-action="open-evidence-modal">+ Log Session Evidence</button>
          </div>
          <div style="overflow-x:auto;">
            <table class="data-table">
              <thead><tr><th>Topic</th><th>Evidence Stages</th><th>Proof / Next step</th></tr></thead>
              <tbody>
                ${scopedMastery
                  .map(
                    (m) => `
                  <tr>
                    <td><strong>${esc(m.topic)}</strong><div class="small faint">${esc(m.subject)}</div></td>
                    <td>
                      <div class="evidence-stage-row">
                        ${EVIDENCE_STAGES.map(
                          (st) => `
                          <button class="stage-pill ${m.stages[st.key] ? "achieved" : ""}" title="${esc(st.desc)}" data-action="toggle-mastery-stage" data-id="${m.id}" data-stage="${st.key}">
                            <span class="stage-dot"></span>${st.label}
                          </button>`
                        ).join("")}
                      </div>
                    </td>
                    <td class="small muted">${esc(m.evidenceNote)}</td>
                  </tr>`
                  )
                  .join("")}
              </tbody>
            </table>
          </div>
        </section>

        <div class="grid-2">
          <section class="card">
            <h3 class="card-title">End-of-Session Evidence Journal</h3>
            <div class="stack-sm" style="margin-top:10px;">
              ${scopedSessions
                .map(
                  (se) => `
                <article style="background:var(--cb-surface-2); border-radius:14px; padding:12px;">
                  <div class="row-between small faint" style="margin-bottom:4px;"><strong>${esc(se.targetTitle)}</strong><span>${esc(se.date)}</span></div>
                  <div class="small"><strong>Own words:</strong> ${esc(se.ownWords)}</div>
                  ${se.artifact ? `<div class="small muted"><strong>Built / solved:</strong> ${esc(se.artifact)}</div>` : ""}
                  ${se.newQuestion ? `<div class="small" style="color:var(--cb-primary-ink);"><strong>New question:</strong> ${esc(se.newQuestion)}</div>` : ""}
                </article>`
                )
                .join("")}
            </div>
          </section>
          <section class="card">
            <div class="row-between">
              <h3 class="card-title" style="margin:0;">Mistake Database (${mistakes.length})</h3>
              <button class="cb-btn cb-btn-sm" data-action="new-vault-modal" data-preset="Mistake">+ Log mistake</button>
            </div>
            <div class="stack-sm" style="margin-top:10px;">
              ${mistakes
                .map(
                  (mk) => `
                <div style="background:var(--cb-surface-2); border-radius:14px; padding:12px;">
                  <div class="row-between"><strong class="small">${esc(mk.title)}</strong><span class="tag tag-rose">${esc(mk.subject)}</span></div>
                  <p class="small muted" style="margin:4px 0 0;">${esc(mk.summary)}</p>
                </div>`
                )
                .join("")}
            </div>
          </section>
        </div>
      </div>`;
  }

  /* ---------- VIEW 7: Astra Capture ---------- */
  function renderCapture() {
    return `
      <div class="mission-grid">
        <section class="card stack">
          <div>
            <span class="section-kicker">Connected Web Portal · Local Preview</span>
            <h2 class="card-title-lg" style="margin:0;">Upload anything to your Vault</h2>
            <p class="small muted" style="margin:4px 0 0;">Handwritten notes, book photos, question screenshots, PDFs, or code. Simulated OCR preview requires your approval before saving.</p>
          </div>
          <div class="dropzone" id="capture-dropzone">
            <div><strong>Drop an image, PDF, audio, or code file here</strong></div>
            <div class="small faint" style="margin-top:4px;">or click to browse</div>
            <input type="file" id="capture-file-input" hidden accept="image/*,.pdf,.txt,.md,.js,.py,.json,.mp3,.wav,.m4a" />
          </div>
          <div class="row wrap" style="gap:8px;">
            <span class="small faint">Try a sample upload:</span>
            <button class="cb-btn cb-btn-sm" data-action="simulate-sample-capture" data-kind="electric">Electric fields page</button>
            <button class="cb-btn cb-btn-sm" data-action="simulate-sample-capture" data-kind="sat-prob">SAT quadratic screenshot</button>
          </div>
          ${captureDraft
            ? `
            <div class="card" style="background:var(--cb-surface-2);">
              <div class="row-between" style="margin-bottom:10px;">
                <span class="tag tag-amber">Simulated OCR · Review before saving</span>
                <button class="cb-btn btn-ghost cb-btn-sm" data-action="clear-capture-draft">Clear</button>
              </div>
              ${captureDraft.previewUrl ? `<img class="ocr-preview-img" src="${captureDraft.previewUrl}" alt="Preview" style="margin-bottom:10px;" />` : ""}
              <div class="stack-sm">
                <label class="field"><span class="field-label">Title</span><input class="input" id="cap-title" value="${esc(captureDraft.title)}" /></label>
                <div class="grid-2">
                  <label class="field"><span class="field-label">Subject</span><input class="input" id="cap-subject" value="${esc(captureDraft.subject)}" /></label>
                  <label class="field"><span class="field-label">Type</span>
                    <select class="select" id="cap-type">${VAULT_TYPES.map((t) => `<option ${t === captureDraft.type ? "selected" : ""}>${t}</option>`).join("")}</select>
                  </label>
                </div>
                <label class="field"><span class="field-label">Concepts</span><input class="input" id="cap-concepts" value="${esc(captureDraft.concepts.join(", "))}" /></label>
                <label class="field"><span class="field-label">Extracted text</span><textarea class="textarea" id="cap-body">${esc(captureDraft.body)}</textarea></label>
                <div class="row wrap" style="gap:7px;">
                  <button class="cb-btn cb-btn-ink cb-btn-sm" data-action="commit-capture" data-mode="vault">Save to Vault</button>
                  <button class="cb-btn cb-btn-sm" data-action="commit-capture" data-mode="practice">Future practice</button>
                  <button class="cb-btn cb-btn-sm" data-action="commit-capture" data-mode="mistake">Add to mistakes</button>
                </div>
              </div>
            </div>`
            : ""}
        </section>

        <section class="card stack">
          <div>
            <span class="section-kicker">Manual Question Capture</span>
            <h3 class="card-title">Add a question, link, or idea</h3>
          </div>
          <form id="manual-capture-form" class="stack-sm">
            <label class="field"><span class="field-label">Your question or idea</span><textarea class="textarea" name="question" placeholder="e.g., How does nuclear fusion differ from fission?" required></textarea></label>
            <div class="grid-2">
              <label class="field"><span class="field-label">Subject (auto-detected)</span><input class="input" name="subject" placeholder="Physics, Math…" /></label>
              <label class="field"><span class="field-label">Source</span><input class="input" name="source" placeholder="Book, video, walk…" /></label>
            </div>
            <button type="submit" class="cb-btn cb-btn-ink">Send to Curiosity Inbox</button>
          </form>
        </section>
      </div>`;
  }

  function bindCaptureDropzone() {
    const dz = document.getElementById("capture-dropzone");
    const inp = document.getElementById("capture-file-input");
    if (!dz || !inp) return;
    dz.addEventListener("click", () => inp.click());
    dz.addEventListener("dragover", (e) => { e.preventDefault(); dz.classList.add("dragover"); });
    dz.addEventListener("dragleave", () => dz.classList.remove("dragover"));
    dz.addEventListener("drop", (e) => { e.preventDefault(); dz.classList.remove("dragover"); if (e.dataTransfer.files[0]) handleCaptureFile(e.dataTransfer.files[0]); });
    inp.addEventListener("change", () => { if (inp.files[0]) handleCaptureFile(inp.files[0]); });
  }

  function handleCaptureFile(file) {
    const info = classifyText(file.name);
    const isImage = file.type.startsWith("image/");
    const finalize = (previewUrl) => {
      captureDraft = {
        title: file.name.replace(/\.[^.]+$/, "").replace(/[_-]+/g, " "),
        subject: info.subject,
        type: isImage ? "Diagram" : file.name.match(/\.(js|py|ts)$/) ? "Code" : "Note",
        concepts: info.concepts,
        body: isImage ? `[Simulated OCR placeholder for "${file.name}"]\nPaste or confirm key formulas/text before saving.` : `Uploaded file: ${file.name}.`,
        previewUrl,
      };
      renderView();
      toast("File staged for review.");
    };
    if (isImage) {
      const r = new FileReader();
      r.onload = () => finalize(r.result);
      r.readAsDataURL(file);
    } else finalize(null);
  }

  /* ---------- Modals ---------- */
  function openModal(html) {
    document.getElementById("modal-panel").innerHTML = html;
    document.getElementById("modal-backdrop").hidden = false;
  }
  function closeModal() {
    document.getElementById("modal-backdrop").hidden = true;
  }

  function openQuickCaptureModal() {
    openModal(`
      <div class="modal-header">
        <div><span class="section-kicker">Quick Capture</span><h2 class="modal-title">I’m curious about…</h2></div>
        <button class="icon-btn" data-action="close-modal">&times;</button>
      </div>
      <form id="quick-capture-form" class="stack-sm">
        <textarea class="textarea" name="question" id="qc-input" placeholder="A question, random app idea, book insight, or link…" required autofocus></textarea>
        <div class="grid-2">
          <label class="field"><span class="field-label">Source / context</span><input class="input" name="source" placeholder="Book, notebook, video…" /></label>
          <label class="field"><span class="field-label">Initial status</span><select class="select" name="status">${CURIOSITY_STATUSES.map((s) => `<option ${s === "Captured" ? "selected" : ""}>${esc(s)}</option>`).join("")}</select></label>
        </div>
        <div class="modal-footer">
          <button type="button" class="cb-btn btn-ghost" data-action="close-modal">Cancel</button>
          <button type="submit" class="cb-btn cb-btn-ink">Save to Curiosity</button>
        </div>
      </form>`);
    setTimeout(() => document.getElementById("qc-input")?.focus(), 40);
  }

  function openEditItemModal(kind, id) {
    const collections = {
      target: state.targets,
      curiosity: state.curiosity,
      vault: state.vault,
      project: state.projects,
    };
    const item = collections[kind]?.find((entry) => entry.id === id);
    if (!item) {
      toast("That item is no longer available to edit.");
      return;
    }

    let fields = "";
    let title = "";
    if (kind === "target") {
      title = "Edit target";
      fields = `
        <label class="field"><span class="field-label">Title</span><input class="input" name="title" value="${esc(item.title)}" required /></label>
        <div class="grid-2">
          <label class="field"><span class="field-label">Type</span><select class="select" name="type">${Object.entries(TARGET_TYPES).map(([key, type]) => `<option value="${key}" ${item.type === key ? "selected" : ""}>${esc(type.label)}</option>`).join("")}</select></label>
          <label class="field"><span class="field-label">Subject</span><input class="input" name="subject" value="${esc(item.subject)}" required /></label>
        </div>
        <label class="field"><span class="field-label">Why it matters</span><textarea class="textarea" name="why">${esc(item.why)}</textarea></label>
        <label class="field"><span class="field-label">Topics (one per line)</span><textarea class="textarea" name="milestones">${esc(item.milestones.map((milestone) => milestone.text).join("\n"))}</textarea></label>`;
    } else if (kind === "curiosity") {
      title = "Edit curiosity";
      const statuses = [...new Set([...CURIOSITY_STATUSES, item.status])];
      fields = `
        <label class="field"><span class="field-label">Question or idea</span><textarea class="textarea" name="question" required>${esc(item.question)}</textarea></label>
        <div class="grid-2">
          <label class="field"><span class="field-label">Subject</span><input class="input" name="subject" value="${esc(item.subject)}" required /></label>
          <label class="field"><span class="field-label">Status</span><select class="select" name="status">${statuses.map((status) => `<option value="${esc(status)}" ${item.status === status ? "selected" : ""}>${esc(status)}</option>`).join("")}</select></label>
        </div>
        <label class="field"><span class="field-label">Suggested next action</span><textarea class="textarea" name="suggestedAction">${esc(item.suggestedAction)}</textarea></label>
        <label class="field"><span class="field-label">Concepts (comma separated)</span><input class="input" name="concepts" value="${esc((item.concepts || []).join(", "))}" /></label>
        <label class="field"><span class="field-label">Source</span><input class="input" name="source" value="${esc(item.source)}" /></label>`;
    } else if (kind === "vault") {
      title = "Edit vault item";
      fields = `
        <label class="field"><span class="field-label">Title</span><input class="input" name="title" value="${esc(item.title)}" required /></label>
        <div class="grid-2">
          <label class="field"><span class="field-label">Type</span><select class="select" name="type">${VAULT_TYPES.map((type) => `<option value="${esc(type)}" ${item.type === type ? "selected" : ""}>${esc(type)}</option>`).join("")}</select></label>
          <label class="field"><span class="field-label">Subject</span><input class="input" name="subject" value="${esc(item.subject)}" required /></label>
        </div>
        <label class="field"><span class="field-label">Concepts (comma separated)</span><input class="input" name="concepts" value="${esc((item.concepts || []).join(", "))}" /></label>
        <label class="field"><span class="field-label">Summary</span><textarea class="textarea" name="summary" required>${esc(item.summary)}</textarea></label>
        <label class="field"><span class="field-label">Body / code</span><textarea class="textarea" name="body">${esc(item.body)}</textarea></label>
        <label class="field"><span class="field-label">Credibility / source</span><input class="input" name="credibility" value="${esc(item.credibility)}" /></label>`;
    } else {
      title = "Edit project";
      fields = `
        <label class="field"><span class="field-label">Title</span><input class="input" name="title" value="${esc(item.title)}" required /></label>
        <label class="field"><span class="field-label">Goal</span><textarea class="textarea" name="goal" required>${esc(item.goal)}</textarea></label>
        <div class="grid-2">
          <label class="field"><span class="field-label">Status</span><input class="input" name="status" value="${esc(item.status)}" required /></label>
          <label class="field"><span class="field-label">Origin curiosity</span><input class="input" name="originCuriosity" value="${esc(item.originCuriosity)}" /></label>
        </div>
        <label class="field"><span class="field-label">Required knowledge (comma separated)</span><input class="input" name="requiredKnowledge" value="${esc((item.requiredKnowledge || []).join(", "))}" /></label>`;
    }

    openModal(`
      <div class="modal-header">
        <div><span class="section-kicker">Your Noir data</span><h2 class="modal-title">${title}</h2></div>
        <button class="icon-btn" data-action="close-modal">&times;</button>
      </div>
      <form id="edit-item-form" class="stack-sm" data-kind="${kind}" data-id="${esc(item.id)}">
        ${fields}
        <div class="modal-footer">
          <button type="button" class="cb-btn btn-ghost" data-action="close-modal">Cancel</button>
          <button type="submit" class="cb-btn cb-btn-ink">Save changes</button>
        </div>
      </form>`);
  }

  function openSettingsModal() {
    const vaultRecord = localStorage.getItem(NoirMcp.VAULT_KEY);
    openModal(`
      <div class="modal-header">
        <div><span class="section-kicker">Corbel Appearance &amp; Privacy</span><h2 class="modal-title">Settings</h2></div>
        <button class="icon-btn" data-action="close-modal">&times;</button>
      </div>
      <div class="stack">
        <div>
          <div class="field-label" style="margin-bottom:6px;">Theme</div>
          <div class="theme-grid">
            ${THEMES.map(
              (theme) => `
              <button class="palette-opt theme-opt ${state.theme === theme.id ? "active" : ""}" data-action="set-theme" data-theme="${theme.id}" aria-pressed="${state.theme === theme.id}">
                <span class="palette-sw">${theme.sw.map((color) => `<i style="background:${color};"></i>`).join("")}</span>
                <span>${theme.label}</span>
              </button>`
            ).join("")}
          </div>
        </div>
        <div>
          <div class="field-label" style="margin-bottom:6px;">Corbel Palette</div>
          <div class="palette-grid">
            ${PALETTES.map(
              (p) => `
              <button class="palette-opt ${state.palette === p.id ? "active" : ""}" data-action="set-palette" data-palette="${p.id}">
                <span class="palette-sw">${p.sw.map((c) => `<i style="background:${c};"></i>`).join("")}</span>
                <span>${p.label}</span>
              </button>`
            ).join("")}
          </div>
        </div>
        <div class="stack-sm" style="padding-top:12px; border-top:1px solid var(--cb-line);">
          <div class="field-label">Local Data &amp; Backup</div>
          <button class="cb-btn" data-action="export-json">Download full JSON backup</button>
          <button class="cb-btn" data-action="export-portfolio">Export Project Portfolio (.md)</button>
          <button class="cb-btn btn-danger" data-action="reset-demo-data">Reset to default seed data</button>
        </div>
        <div class="stack-sm" style="padding-top:12px; border-top:1px solid var(--cb-line);">
          <div class="field-label">External MCP servers</div>
          <p class="muted">Optional incoming-server credentials are encrypted only in this browser. The vault passphrase is local and is not required to use NØIR's outgoing MCP configuration on another device. Only remote Streamable HTTP endpoints are supported; imported commands and other transports are rejected.</p>
          ${!vaultRecord ? `
            <p class="muted">Create a local vault passphrase to protect MCP credentials. You’ll need it again when reopening NØIR.</p>
            <form id="mcp-vault-create-form" class="stack-sm">
              <label class="field"><span class="field-label">Vault passphrase (12+ characters)</span><input class="input" type="password" name="passphrase" autocomplete="new-password" minlength="12" required /></label>
              <label class="field"><span class="field-label">Confirm passphrase</span><input class="input" type="password" name="confirm" autocomplete="new-password" minlength="12" required /></label>
              <button class="cb-btn cb-btn-ink" type="submit">Create encrypted vault</button>
            </form>
          ` : !mcpVaultPassphrase ? `
            <form id="mcp-vault-unlock-form" class="stack-sm">
              <label class="field"><span class="field-label">Vault passphrase</span><input class="input" type="password" name="passphrase" autocomplete="current-password" required /></label>
              <button class="cb-btn cb-btn-ink" type="submit">Unlock local vault</button>
            </form>
          ` : `
            <div class="stack-sm">${mcpServers.length ? mcpServers.map((server) => {
              const client = mcpConnections.get(server.id);
              const discovery = mcpDiscoveries.get(server.id);
              return `<div class="stack-sm" style="padding:10px; border:1px solid var(--cb-line); border-radius:12px;">
                <div><b>${esc(server.name)}</b> <span class="muted">· ${client?.connected ? "Connected" : "Disconnected"}</span></div>
                <div class="muted">${esc(server.url)}</div>
                ${server.description ? `<div class="muted">${esc(server.description)}</div>` : ""}
                <div class="grid-2">
                  <button class="cb-btn" data-action="mcp-connect" data-id="${esc(server.id)}">${client?.connected ? "Reconnect / refresh" : "Connect &amp; discover"}</button>
                  <button class="cb-btn" data-action="mcp-disconnect" data-id="${esc(server.id)}" ${client?.connected ? "" : "disabled"}>Disconnect</button>
                </div>
                <div class="grid-2">
                  <button class="cb-btn" data-action="mcp-edit" data-id="${esc(server.id)}">Edit</button>
                  <button class="cb-btn btn-danger" data-action="mcp-remove" data-id="${esc(server.id)}">Remove</button>
                </div>
                ${discovery ? `
                  <div class="muted">Discovered ${discovery.tools.length} tools, ${discovery.resources.length} resources, ${discovery.prompts.length} prompts.</div>
                  ${discovery.tools.map((tool) => `<div class="stack-sm" style="padding:8px 0; border-top:1px solid var(--cb-line);">
                    <b>${esc(tool.name || "Unnamed tool")}</b>
                    <span class="muted">${esc(tool.description || "No description provided.")}</span>
                    <button class="cb-btn cb-btn-sm" data-action="mcp-call-tool" data-id="${esc(server.id)}" data-tool="${esc(tool.name || "")}">Review &amp; invoke</button>
                  </div>`).join("")}
                  ${discovery.resources.map((resource, index) => `<button class="cb-btn cb-btn-sm" data-action="mcp-read-resource" data-id="${esc(server.id)}" data-index="${index}">Read resource: ${esc(resource.name || resource.uri || "Unnamed resource")}</button>`).join("")}
                  ${discovery.prompts.map((prompt, index) => `<button class="cb-btn cb-btn-sm" data-action="mcp-get-prompt" data-id="${esc(server.id)}" data-index="${index}">Get prompt: ${esc(prompt.name || "Unnamed prompt")}</button>`).join("")}
                ` : ""}
              </div>`;
            }).join("") : `<p class="muted">No external MCP servers configured.</p>`}
              <div class="grid-2">
                <button class="cb-btn cb-btn-ink" data-action="mcp-add">Add server</button>
                <button class="cb-btn" data-action="mcp-import">Import JSON</button>
              </div>
              <button class="cb-btn" data-action="mcp-lock">Lock credential vault</button>
            </div>
          `}
        </div>
        <div class="stack-sm" style="padding-top:12px; border-top:1px solid var(--cb-line);">
          <div class="field-label">Outgoing MCP for external clients</div>
          <p class="muted">Copy this configuration into ChatGPT, Gemini, Genesis, or another MCP-compatible app. It authorizes that app to read and change approved NØIR data. Only share it with apps you trust.</p>
          <div class="grid-2">
            <button class="cb-btn cb-btn-ink" data-action="mcp-copy-config">Copy NØIR mcpServers JSON</button>
            <button class="cb-btn" data-action="mcp-reset-config">Reset outgoing access</button>
          </div>
          <p class="muted">This outgoing access credential is separate from the local incoming-server vault. It does not use or require the vault passphrase on another device.</p>
        </div>
      </div>
      <div class="modal-footer"><button class="cb-btn cb-btn-ink" data-action="close-modal">Done</button></div>`);
  }

  function openMcpServerModal(server = null) {
    openModal(`
      <div class="modal-header">
        <div><span class="section-kicker">External MCP · Incoming</span><h2 class="modal-title">${server ? "Edit server" : "Add server"}</h2></div>
        <button class="icon-btn" data-action="close-modal">&times;</button>
      </div>
      <form id="mcp-server-form" class="stack-sm" data-id="${esc(server?.id || "")}">
        <label class="field"><span class="field-label">Server name</span><input class="input" name="name" maxlength="80" value="${esc(server?.name || "")}" required /></label>
        <label class="field"><span class="field-label">MCP endpoint URL</span><input class="input" name="url" type="url" value="${esc(server?.url || "")}" placeholder="https://example.com/mcp" required /></label>
        <div class="grid-2">
          <label class="field"><span class="field-label">Authentication header name (optional)</span><input class="input" name="headerName" value="${esc(server?.headerName || "")}" autocomplete="off" /></label>
          <label class="field"><span class="field-label">Authentication header value (optional)</span><input class="input" name="headerValue" type="password" autocomplete="new-password" placeholder="${server ? "Leave blank to keep saved value" : "Not shown after saving"}" /></label>
        </div>
        <label class="field"><span class="field-label">Description (optional)</span><textarea class="textarea" name="description" maxlength="500">${esc(server?.description || "")}</textarea></label>
        <p class="muted">Only HTTPS endpoints are allowed (HTTP localhost for development). Credentials are encrypted with your local vault passphrase and sent only to this endpoint when you connect.</p>
        <div class="modal-footer"><button type="button" class="cb-btn btn-ghost" data-action="close-modal">Cancel</button><button type="submit" class="cb-btn cb-btn-ink">Save server</button></div>
      </form>`);
  }

  function openMcpImportModal() {
    openModal(`
      <div class="modal-header">
        <div><span class="section-kicker">External MCP · Incoming</span><h2 class="modal-title">Import server JSON</h2></div>
        <button class="icon-btn" data-action="close-modal">&times;</button>
      </div>
      <form id="mcp-import-form" class="stack-sm">
        <label class="field"><span class="field-label">MCP server configuration (input is masked)</span><input class="input" type="password" name="configuration" autocomplete="off" maxlength="100000" required placeholder='{"mcpServers":{"docs":{"url":"https://example.com/mcp","headers":{"Authorization":"Bearer …"}}}}' /></label>
        <p class="muted">Supports remote HTTP MCP servers with URL and optional headers. Unsupported fields, command transports, and auth schemes are reported rather than silently ignored.</p>
        <div class="modal-footer"><button type="button" class="cb-btn btn-ghost" data-action="close-modal">Cancel</button><button type="submit" class="cb-btn cb-btn-ink">Validate &amp; import</button></div>
      </form>`);
  }

  async function saveMcpVault(servers = mcpServers) {
    const encrypted = await NoirMcp.encryptVault(mcpVaultPassphrase, servers);
    localStorage.setItem(NoirMcp.VAULT_KEY, JSON.stringify(encrypted));
    mcpServers = servers;
  }

  function openMcpResultModal(title, result) {
    openModal(`<div class="modal-header"><div><span class="section-kicker">Untrusted external MCP response</span><h2 class="modal-title">${esc(title)}</h2></div><button class="icon-btn" data-action="close-modal">&times;</button></div><pre class="muted" style="white-space:pre-wrap; overflow-wrap:anywhere; max-height:55vh; overflow:auto;">${esc(JSON.stringify(result, null, 2))}</pre><div class="modal-footer"><button class="cb-btn cb-btn-ink" data-action="close-modal">Close</button></div>`);
  }

  function openEvidenceModal(targetId) {
    const target = state.targets.find((t) => t.id === targetId) || state.targets[0];
    openModal(`
      <div class="modal-header">
        <div><span class="section-kicker">End-of-Session Evidence</span><h2 class="modal-title">Prove what you learned</h2></div>
        <button class="icon-btn" data-action="close-modal">&times;</button>
      </div>
      <form id="evidence-form" class="stack-sm">
        <label class="field"><span class="field-label">Target</span><select class="select" name="targetId">${state.targets.map((t) => `<option value="${t.id}" ${target && t.id === target.id ? "selected" : ""}>${esc(t.title)}</option>`).join("")}</select></label>
        <label class="field"><span class="field-label">Explain it in your own words</span><textarea class="textarea" name="ownWords" required></textarea></label>
        <label class="field"><span class="field-label">What did you build, solve, or simulate?</span><input class="input" name="artifact" /></label>
        <label class="field"><span class="field-label">New question discovered? (adds to Curiosity)</span><input class="input" name="newQuestion" /></label>
        <div class="modal-footer">
          <button type="button" class="cb-btn btn-ghost" data-action="close-modal">Cancel</button>
          <button type="submit" class="cb-btn cb-btn-ink">Record Evidence</button>
        </div>
      </form>`);
  }

  /* ---------- Custom Self-Written SAT Plan Modal ---------- */
  function openCustomSatPlanModal() {
    openModal(`
      <div class="modal-header" style="margin-bottom:10px;">
        <div>
          <span class="section-kicker" style="color:#888888;">SAT · Your Own Plan</span>
          <h2 class="modal-title" style="font-size:22px;">Create &amp; explain your plan</h2>
        </div>
        <button class="icon-btn" data-action="close-modal">&times;</button>
      </div>
      <form id="custom-sat-plan-form" class="stack-sm">
        <label class="field">
          <span class="field-label">Plan title</span>
          <input class="input" name="title" id="sat-own-title" placeholder="e.g., My SAT Math + Reading Plan" required autofocus />
        </label>
        <label class="field">
          <span class="field-label">Explain your plan (strategy, schedule, rules, why it works for you)</span>
          <textarea class="textarea" name="explanation" style="min-height:130px;" placeholder="Write your SAT plan in your own words…" required></textarea>
        </label>
        <label class="field">
          <span class="field-label">Steps / topics to cover (one per line, optional)</span>
          <textarea class="textarea" name="steps" placeholder="Practice Module 2 quadratics&#10;Review mistake log every evening&#10;1 timed test every Sunday"></textarea>
        </label>
        <div class="modal-footer">
          <button type="button" class="cb-btn btn-ghost" data-action="close-modal">Cancel</button>
          <button type="submit" class="cb-btn cb-btn-ink">Save my SAT plan</button>
        </div>
      </form>
    `);
    setTimeout(() => document.getElementById("sat-own-title")?.focus(), 40);
  }

  function openNewTargetModal() {
    if (activeDomain === "SAT") {
      openCustomSatPlanModal();
      return;
    }
    const defaultSubj = activeDomain === "All domains" ? "Technology" : activeDomain;
    openModal(`
      <div class="modal-header">
        <div>
          <span class="section-kicker" style="color:#888888;">AI-Analyzed Task</span>
          <h2 class="modal-title" style="font-size:22px;">Add a target or topic</h2>
        </div>
        <button class="icon-btn" data-action="close-modal">&times;</button>
      </div>
      <form id="new-target-form" class="stack-sm">
        <label class="field">
          <span class="field-label">Topic or task (e.g., OS, Neural Networks, Quadratics, Networking)</span>
          <div style="display:flex; gap:8px;">
            <input class="input" name="title" id="nt-title" placeholder="Type a topic like OS…" required autocomplete="off" autofocus />
            <button type="button" class="cb-btn cb-btn-sm" id="nt-analyze-btn" style="height:40px;">Analyze</button>
          </div>
        </label>
        <div class="grid-2">
          <label class="field"><span class="field-label">Type</span><select class="select" name="type">${Object.entries(TARGET_TYPES).map(([k, v]) => `<option value="${k}">${v.label}</option>`).join("")}</select></label>
          <label class="field"><span class="field-label">Subject</span><input class="input" name="subject" id="nt-subject" value="${esc(defaultSubj)}" required /></label>
        </div>
        <label class="field"><span class="field-label">Why it matters (optional)</span><input class="input" name="why" placeholder="Auto-filled if left blank" /></label>
        <div class="cc-ai-preview" id="nt-ai-preview">
          <div class="row-between">
            <span class="small" style="color:#ededed; font-weight:600;">Generated subtopics to cover</span>
            <span class="small faint" id="nt-ai-count">Click Analyze or just create</span>
          </div>
          <div class="cc-ai-chips" id="nt-ai-chips">
            <span class="small faint">Type a topic like <strong>OS</strong> to preview kernel, workflow, scheduling, memory, file systems…</span>
          </div>
        </div>
        <label class="field"><span class="field-label">Topics checklist (editable, one per line)</span><textarea class="textarea" name="milestones" id="nt-milestones" placeholder="Auto-generated by AI analyzer…"></textarea></label>
        <div class="modal-footer">
          <button type="button" class="cb-btn btn-ghost" data-action="close-modal">Cancel</button>
          <button type="submit" class="cb-btn cb-btn-ink">Create task</button>
        </div>
      </form>`);

    const titleEl = document.getElementById("nt-title");
    const subjEl = document.getElementById("nt-subject");
    const msEl = document.getElementById("nt-milestones");
    const chipsEl = document.getElementById("nt-ai-chips");
    const countEl = document.getElementById("nt-ai-count");
    const analyzeBtn = document.getElementById("nt-analyze-btn");

    const runAnalyze = async () => {
      const val = titleEl.value.trim();
      if (!val) return;
      analyzeBtn.disabled = true;
      analyzeBtn.textContent = "Analyzing…";
      countEl.textContent = "Calling backend AI…";
      chipsEl.innerHTML = `<span class="small faint">Requesting /api/ai/analyze-topic…</span>`;

      try {
        const res = await fetch("/api/ai/analyze-topic", {
          method: "POST",
          headers: { "Content-Type": "application/json" },
          body: JSON.stringify({ title: val, subject: subjEl.value }),
        });
        const data = await res.json().catch(() => ({}));
        if (!res.ok) throw new Error(data.error || `Backend returned ${res.status}`);
        const list = Array.isArray(data.subtopics) ? data.subtopics : [];
        msEl.value = list.join("\n");
        countEl.textContent = `Backend Gemini (${data.model || "flash"}) · ${list.length} subtopics`;
        chipsEl.innerHTML = list.map((s) => `<span class="cc-ai-chip">${esc(s)}</span>`).join("");
      } catch (err) {
        const fallback = analyzeTopicSubtopics(val, subjEl.value);
        msEl.value = fallback.join("\n");
        countEl.textContent = `Add GEMINI_API_KEY to .env for live AI · using local template`;
        chipsEl.innerHTML = fallback.map((s) => `<span class="cc-ai-chip">${esc(s)}</span>`).join("");
      } finally {
        analyzeBtn.disabled = false;
        analyzeBtn.textContent = "Analyze";
      }
    };

    analyzeBtn?.addEventListener("click", runAnalyze);
    setTimeout(() => titleEl?.focus(), 40);
  }

  function openNewVaultModal(presetType = "Note") {
    openModal(`
      <div class="modal-header">
        <div><span class="section-kicker">Knowledge Vault</span><h2 class="modal-title">Add item</h2></div>
        <button class="icon-btn" data-action="close-modal">&times;</button>
      </div>
      <form id="new-vault-form" class="stack-sm">
        <label class="field"><span class="field-label">Title</span><input class="input" name="title" required /></label>
        <div class="grid-2">
          <label class="field"><span class="field-label">Type</span><select class="select" name="type">${VAULT_TYPES.map((t) => `<option ${t === presetType ? "selected" : ""}>${t}</option>`).join("")}</select></label>
          <label class="field"><span class="field-label">Subject</span><input class="input" name="subject" required /></label>
        </div>
        <label class="field"><span class="field-label">Concepts (comma separated)</span><input class="input" name="concepts" /></label>
        <label class="field"><span class="field-label">Summary</span><input class="input" name="summary" required /></label>
        <label class="field"><span class="field-label">Body / code</span><textarea class="textarea" name="body"></textarea></label>
        <div class="modal-footer"><button type="button" class="cb-btn btn-ghost" data-action="close-modal">Cancel</button><button type="submit" class="cb-btn cb-btn-ink">Save</button></div>
      </form>`);
  }

  function openNewProjectModal() {
    openModal(`
      <div class="modal-header">
        <div><span class="section-kicker">Project Lab</span><h2 class="modal-title">New Project</h2></div>
        <button class="icon-btn" data-action="close-modal">&times;</button>
      </div>
      <form id="new-project-form" class="stack-sm">
        <label class="field"><span class="field-label">Title</span><input class="input" name="title" required /></label>
        <label class="field"><span class="field-label">Goal</span><textarea class="textarea" name="goal" required></textarea></label>
        <label class="field"><span class="field-label">Origin curiosity</span><input class="input" name="origin" /></label>
        <label class="field"><span class="field-label">Required knowledge (comma separated)</span><input class="input" name="knowledge" /></label>
        <div class="modal-footer"><button type="button" class="cb-btn btn-ghost" data-action="close-modal">Cancel</button><button type="submit" class="cb-btn cb-btn-ink">Create</button></div>
      </form>`);
  }

  function openGlobalSearchModal() {
    openModal(`
      <div class="modal-header"><h2 class="modal-title">Search NØIR</h2><button class="icon-btn" data-action="close-modal">&times;</button></div>
      <input class="input" id="gs-input" placeholder="Search targets, notes, curiosity, projects…" autofocus />
      <div id="gs-results" class="stack-sm" style="margin-top:12px;"></div>`);
    const inp = document.getElementById("gs-input");
    const res = document.getElementById("gs-results");
    const run = () => {
      const q = inp.value.trim().toLowerCase();
      if (!q) { res.innerHTML = `<div class="small faint">Try <strong>Vectors</strong>, <strong>Quadratics</strong>, or <strong>Sea Routes</strong>.</div>`; return; }
      const items = [];
      state.targets.forEach((t) => { if (`${t.title} ${t.subject}`.toLowerCase().includes(q)) items.push({ kind: "Target", label: t.title, view: "targets" }); });
      state.vault.forEach((v) => { if (`${v.title} ${v.summary} ${v.concepts.join(" ")}`.toLowerCase().includes(q)) items.push({ kind: v.type, label: v.title, view: "vault", id: v.id }); });
      state.curiosity.forEach((c) => { if (`${c.question} ${c.subject}`.toLowerCase().includes(q)) items.push({ kind: "Curiosity", label: c.question, view: "curiosity" }); });
      state.projects.forEach((p) => { if (`${p.title} ${p.goal}`.toLowerCase().includes(q)) items.push({ kind: "Project", label: p.title, view: "projects" }); });
      res.innerHTML = items.length ? items.slice(0, 12).map((it) => `<button class="connection-link" data-action="search-jump" data-view="${it.view}" data-id="${it.id || ""}"><span>${esc(it.label)}</span><span class="tag">${esc(it.kind)}</span></button>`).join("") : `<div class="small muted">No matches.</div>`;
    };
    inp.addEventListener("input", run);
    run();
  }

  function downloadFile(name, content, type = "text/plain") {
    const blob = new Blob([content], { type });
    const url = URL.createObjectURL(blob);
    const a = document.createElement("a");
    a.href = url; a.download = name; a.click();
    URL.revokeObjectURL(url);
  }

  function exportPortfolioMd() {
    const lines = ["# NØIR — Portfolio", ""];
    state.projects.forEach((p) => lines.push(`## ${p.title} (${p.status})\n- Goal: ${p.goal}\n- Origin: ${p.originCuriosity}\n`));
    downloadFile("noir-portfolio.md", lines.join("\n"), "text/markdown");
    toast("Exported noir-portfolio.md");
  }

  /* ---------- AI Mentor ---------- */
  function renderMentorMessages() {
    const box = document.getElementById("mentor-messages");
    box.innerHTML = state.mentorMessages.map((m) => `<div class="msg ${m.role === "user" ? "msg-user" : "msg-mentor"}">${esc(m.text)}</div>`).join("");
    box.scrollTop = box.scrollHeight;
  }

  async function sendMentorMessage(text) {
    const clean = text.trim();
    if (!clean) return;
    state.mentorMessages.push({ role: "user", text: clean });
    const pendingIdx = state.mentorMessages.push({ role: "mentor", text: "Thinking via backend AI…" }) - 1;
    renderMentorMessages();

    try {
      const res = await fetch("/api/ai/mentor", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ prompt: clean, depth: mentorDepth, domain: activeDomain }),
      });
      const data = await res.json().catch(() => ({}));
      if (!res.ok) throw new Error(data.error || `Backend returned ${res.status}`);
      state.mentorMessages[pendingIdx] = { role: "mentor", text: data.reply || "No response received." };
    } catch (err) {
      state.mentorMessages[pendingIdx] = {
        role: "mentor",
        text: `Backend AI not connected yet: ${err.message}\n\nTo enable live Gemini responses safely, copy .env.example to .env inside the astra-os folder, add GEMINI_API_KEY=your_key, and restart the server.`,
      };
    }
    saveState();
    renderMentorMessages();
  }

  function openMentor(prefill) {
    document.getElementById("mentor-drawer").classList.add("open");
    renderMentorMessages();
    if (prefill) sendMentorMessage(prefill);
  }

  /* ---------- Events ---------- */
  document.addEventListener("click", async (e) => {
    const navBtn = e.target.closest("[data-view]");
    if (navBtn && (navBtn.classList.contains("cb-pill-tab") || navBtn.id === "dock-capture-nav")) {
      navigate(navBtn.dataset.view);
      return;
    }
    const el = e.target.closest("[data-action]");
    if (!el) return;
    const a = el.dataset.action;

    if (a === "nav") navigate(el.dataset.view);
    else if (a === "close-modal") closeModal();
    else if (a === "mcp-copy-config") {
      try {
        const response = await fetch("/api/mcp/setup", { method: "GET", cache: "no-store" });
        const data = await response.json().catch(() => ({}));
        if (!response.ok || typeof data.token !== "string" || data.token.length < 32) {
          throw new Error(data.error || "Outgoing MCP access is not configured on this server.");
        }
        const config = NoirMcp.buildOutgoingConfig(window.location.origin, data.token);
        const text = JSON.stringify(config, null, 2);
        if (navigator.clipboard?.writeText) {
          await navigator.clipboard.writeText(text);
          toast("NØIR mcpServers JSON copied. Paste it into a trusted AI app.");
        } else {
          downloadFile("noir-mcp.json", text, "application/json");
          toast("NØIR mcpServers JSON downloaded. Import it into a trusted AI app.");
        }
      } catch (error) {
        toast(`Could not prepare outgoing MCP: ${error.message}`);
      }
    }
    else if (a === "mcp-reset-config") {
      if (!confirm("Reset outgoing MCP access? Existing AI app configurations will stop working.")) return;
      try {
        const response = await fetch("/api/mcp/setup", {
          method: "POST",
          headers: { "Content-Type": "application/json" },
          body: JSON.stringify({ reset: true }),
        });
        const data = await response.json().catch(() => ({}));
        if (!response.ok || typeof data.token !== "string") throw new Error(data.error || "Could not reset outgoing MCP access.");
        toast("Outgoing MCP access was reset. Copy the new configuration to update your AI app.");
      } catch (error) {
        toast(`Could not reset outgoing MCP: ${error.message}`);
      }
    }
    else if (a === "mcp-add") openMcpServerModal();
    else if (a === "mcp-import") openMcpImportModal();
    else if (a === "mcp-edit") openMcpServerModal(mcpServers.find((server) => server.id === el.dataset.id));
    else if (a === "mcp-lock") {
      for (const client of mcpConnections.values()) client.disconnect();
      mcpConnections.clear();
      mcpDiscoveries.clear();
      mcpServers = [];
      mcpVaultPassphrase = null;
      openSettingsModal();
    }
    else if (a === "mcp-connect") {
      const server = mcpServers.find((item) => item.id === el.dataset.id);
      if (!server) return;
      await mcpConnections.get(server.id)?.disconnect();
      const client = new NoirMcp.RemoteMcpClient(server);
      mcpConnections.set(server.id, client);
      try {
        const discovery = await client.connect();
        mcpDiscoveries.set(server.id, discovery);
        openSettingsModal();
        toast(`Connected to ${server.name}.`);
      } catch (error) {
        await client.disconnect();
        mcpConnections.delete(server.id);
        mcpDiscoveries.delete(server.id);
        toast(`MCP connection failed: ${error.message}`);
        openSettingsModal();
      }
    }
    else if (a === "mcp-disconnect") {
      await mcpConnections.get(el.dataset.id)?.disconnect();
      mcpConnections.delete(el.dataset.id);
      mcpDiscoveries.delete(el.dataset.id);
      openSettingsModal();
    }
    else if (a === "mcp-remove") {
      const server = mcpServers.find((item) => item.id === el.dataset.id);
      if (!server || !confirm(`Remove the MCP server "${server.name}" and its saved credentials?`)) return;
      try {
        await saveMcpVault(mcpServers.filter((item) => item.id !== server.id));
        await mcpConnections.get(server.id)?.disconnect();
        mcpConnections.delete(server.id);
        mcpDiscoveries.delete(server.id);
        openSettingsModal();
        toast("MCP server removed.");
      } catch (error) {
        toast(`Could not save the MCP vault: ${error.message}`);
      }
    }
    else if (a === "mcp-call-tool") {
      const server = mcpServers.find((item) => item.id === el.dataset.id);
      const client = mcpConnections.get(el.dataset.id);
      const tool = mcpDiscoveries.get(el.dataset.id)?.tools.find((item) => item.name === el.dataset.tool);
      if (!server || !client?.connected || !tool) return;
      if (!confirm(`Allow "${server.name}" to invoke external tool "${tool.name}"?\n\n${tool.description || "No description provided."}\n\nExternal tool output is untrusted. Continue only if you trust this server and tool.`)) return;
      const rawArgs = prompt("Enter JSON arguments for this external tool:", "{}");
      if (rawArgs === null) return;
      try {
        const args = JSON.parse(rawArgs);
        if (!args || typeof args !== "object" || Array.isArray(args)) throw new Error("Tool arguments must be a JSON object.");
        openMcpResultModal(`${server.name}: ${tool.name}`, await client.callTool(tool.name, args));
      } catch (error) {
        toast(`External tool call failed: ${error.message}`);
      }
    }
    else if (a === "mcp-read-resource" || a === "mcp-get-prompt") {
      const server = mcpServers.find((item) => item.id === el.dataset.id);
      const client = mcpConnections.get(el.dataset.id);
      const discovery = mcpDiscoveries.get(el.dataset.id);
      const entry = a === "mcp-read-resource" ? discovery?.resources[Number(el.dataset.index)] : discovery?.prompts[Number(el.dataset.index)];
      if (!server || !client?.connected || !entry) return;
      const operation = a === "mcp-read-resource" ? "resources/read" : "prompts/get";
      const label = a === "mcp-read-resource" ? entry.name || entry.uri : entry.name;
      if (!confirm(`Request external ${a === "mcp-read-resource" ? "resource" : "prompt"} "${label}" from "${server.name}"? The response is untrusted.`)) return;
      try {
        const args = a === "mcp-read-resource" ? { uri: entry.uri } : { name: entry.name, arguments: {} };
        openMcpResultModal(`${server.name}: ${label}`, await client.request(operation, args));
      } catch (error) {
        toast(`External MCP request failed: ${error.message}`);
      }
    }
    else if (a === "edit-item") openEditItemModal(el.dataset.kind, el.dataset.id);
    else if (a === "log-study-session") {
      const targetKey = activeDomain === "All domains" ? "Math" : activeDomain;
      const entry = state.streaks?.[targetKey];
      if (entry && entry.days.length) {
        const last = entry.days[entry.days.length - 1];
        last.minutes = Math.min(600, last.minutes + (entry.lessonMinutes || 25));
        saveState();
        renderView();
        toast(`Logged +${entry.lessonMinutes || 25} min for ${targetKey}!`);
      }
    } else if (a === "toggle-goal-edit") {
      editingGoal = !editingGoal;
      renderView();
    } else if (a === "step-weekly-goal") {
      const targetKey = activeDomain === "All domains" ? "Math" : activeDomain;
      const entry = state.streaks?.[targetKey];
      if (entry) {
        const delta = Number(el.dataset.delta || 0);
        entry.weeklyGoal = Math.max(1, Math.min(40, entry.weeklyGoal + delta));
        saveState();
        renderView();
      }
    }
    else if (a === "quick-capture") openQuickCaptureModal();
    else if (a === "switch-subject") {
      activeDomain = el.dataset.domain;
      donutFocus = -1;
      const cfg = SUBJECT_DASH[activeDomain] || SUBJECT_DASH["All domains"];
      const lbl = document.getElementById("active-domain-label");
      if (lbl) lbl.textContent = activeDomain;
      applyAppearance(state.theme, cfg.paletteHint || state.palette);
      navigate("today");
      toast(`Switched to ${activeDomain} dashboard`);
    }
    else if (a === "select-vault-jump") { selectedVaultId = el.dataset.id; navigate("vault"); }
    else if (a === "set-dash-scope") { dashScope = el.dataset.scope; renderView(); }
    else if (a === "select-bar") { activeBarIdx = Number(el.dataset.idx); renderView(); }
    else if (a === "focus-donut") { const idx = Number(el.dataset.idx); donutFocus = donutFocus === idx ? -1 : idx; renderView(); }
    else if (a === "set-theme") { applyAppearance(el.dataset.theme, state.palette); openSettingsModal(); }
    else if (a === "set-palette") { applyAppearance(state.theme, el.dataset.palette); openSettingsModal(); }
    else if (a === "toggle-low-energy") { state.lowEnergyMode = !state.lowEnergyMode; saveState(); renderView(); toast(state.lowEnergyMode ? "Low-energy mode enabled." : "Back to full mission."); }
    else if (a === "toggle-milestone") {
      const m = state.targets.find((t) => t.id === el.dataset.target)?.milestones.find((x) => x.id === el.dataset.milestone);
      if (m) { m.done = !m.done; saveState(); renderView(); }
    } else if (a === "toggle-maintenance") { state.dailyMission.maintenanceDone = !state.dailyMission.maintenanceDone; saveState(); renderView(); }
    else if (a === "set-main-target") { state.dailyMission.mainTargetId = el.dataset.target; saveState(); toast("Pinned as Main Target."); navigate("today"); }
    else if (a === "filter-targets") { targetFilter = el.dataset.filter; targetCarouselIdx = 0; renderView(); }
    else if (a === "cc-card-click") {
      if (suppressCarouselClick) return;
      const idx = Number(el.dataset.idx || 0);
      if (idx === targetCarouselIdx) {
        openTargetTopicsModal(el.dataset.target);
      } else {
        targetCarouselIdx = idx;
        updateCarouselInPlace();
      }
    }
    else if (a === "toggle-topic-modal") {
      const t = state.targets.find((x) => x.id === el.dataset.target);
      const m = t?.milestones.find((x) => x.id === el.dataset.milestone);
      if (m) {
        m.done = !m.done;
        saveState();
        openTargetTopicsModal(t.id);
        const card = document.querySelector(`.cc-card[data-target="${t.id}"] p`);
        if (card) card.textContent = `${t.milestones.filter((x) => x.done).length}/${t.milestones.length} topics covered`;
      }
    }
    else if (a === "cc-go") { targetCarouselIdx = Number(el.dataset.idx || 0); updateCarouselInPlace(); }
    else if (a === "cc-prev") { targetCarouselIdx -= 1; updateCarouselInPlace(); }
    else if (a === "cc-next") { targetCarouselIdx += 1; updateCarouselInPlace(); }
    else if (a === "filter-curiosity") { curiosityFilter = el.dataset.filter; renderView(); }
    else if (a === "new-target-modal") openNewTargetModal();
    else if (a === "new-vault-modal") openNewVaultModal(el.dataset.preset || "Note");
    else if (a === "new-project-modal") openNewProjectModal();
    else if (a === "open-evidence-modal") openEvidenceModal(el.dataset.target);
    else if (a === "ask-mentor-about") openMentor(`Give me a hint for: ${el.dataset.topic}`);
    else if (a === "random-curiosity") {
      const pick = state.curiosity[Math.floor(Math.random() * state.curiosity.length)];
      if (pick) openModal(`<div class="modal-header"><div><span class="section-kicker">Random Curiosity</span><h2 class="modal-title">“${esc(pick.question)}”</h2></div><button class="icon-btn" data-action="close-modal">&times;</button></div><p class="muted">${esc(pick.suggestedAction)}</p><div class="modal-footer"><button class="cb-btn btn-ghost" data-action="close-modal">Close</button><button class="cb-btn cb-btn-ink" data-action="curiosity-to-target" data-id="${pick.id}">Turn into Target</button></div>`);
    } else if (a === "curiosity-to-target") {
      const c = state.curiosity.find((x) => x.id === el.dataset.id);
      if (c) {
        state.targets.unshift({ id: uid("t"), title: c.question, type: c.kind === "Project idea" ? "build" : "investigation", why: `From Curiosity (${c.source}).`, subject: c.subject, subtopic: c.subject, difficulty: c.difficulty, deadline: "Flexible", effort: "3 hrs", status: "Active", dependencies: [], concepts: c.concepts, evidencePlan: "Written note or demo.", milestones: [{ id: uid("m"), text: "Gather reliable explanation", done: false }] });
        c.status = "Learning"; saveState(); closeModal(); navigate("targets"); toast("Converted to Target.");
      }
    } else if (a === "curiosity-to-project") {
      const c = state.curiosity.find((x) => x.id === el.dataset.id);
      if (c) {
        state.projects.unshift({ id: uid("p"), title: c.question.replace(/\?$/, ""), goal: `Build artifact for: ${c.question}`, originCuriosity: c.question, requiredKnowledge: c.concepts, repoLink: "", status: "Scoping", finalExplanation: "", tasks: [{ id: uid("pt"), title: "Define scope", col: "Todo" }] });
        c.status = "Building"; saveState(); navigate("projects"); toast("Created project.");
      }
    } else if (a === "curiosity-to-vault") {
      const c = state.curiosity.find((x) => x.id === el.dataset.id);
      if (c) {
        const nv = { id: uid("v"), title: c.question, type: "Question", subject: c.subject, concepts: c.concepts, credibility: "Open question", summary: c.suggestedAction, body: `Source: ${c.source}`, linkedTargetIds: [], updatedAt: "Just now" };
        state.vault.unshift(nv); selectedVaultId = nv.id; c.status = "Researching"; saveState(); navigate("vault"); toast("Saved to Vault.");
      }
    } else if (a === "select-vault") { selectedVaultId = el.dataset.id; renderView(); }
    else if (a === "jump-concept") { vaultConceptFilter = el.dataset.concept; navigate("vault"); }
    else if (a === "clear-concept-filter") { vaultConceptFilter = null; renderView(); }
    else if (a === "toggle-concept-map") { showConceptMap = !showConceptMap; renderView(); }
    else if (a === "advance-project-task") {
      const t = state.projects.find((p) => p.id === el.dataset.project)?.tasks.find((x) => x.id === el.dataset.task);
      if (t) { t.col = t.col === "Todo" ? "Doing" : t.col === "Doing" ? "Done" : "Todo"; saveState(); renderView(); }
    } else if (a === "add-project-task") {
      const p = state.projects.find((x) => x.id === el.dataset.id);
      const title = p && prompt(`New task for "${p.title}":`);
      if (p && title?.trim()) { p.tasks.push({ id: uid("pt"), title: title.trim(), col: "Todo" }); saveState(); renderView(); }
    } else if (a === "toggle-mastery-stage") {
      const m = state.mastery.find((x) => x.id === el.dataset.id);
      if (m) { m.stages[el.dataset.stage] = !m.stages[el.dataset.stage]; saveState(); renderView(); }
    } else if (a === "simulate-sample-capture") {
      captureDraft = el.dataset.kind === "electric"
        ? { title: "Electric Fields — Textbook Page", subject: "Physics", type: "Note", concepts: ["Forces", "Vectors"], body: "[Simulated OCR]\nE = F / q = k·|Q| / r²", previewUrl: null }
        : { title: "SAT Quadratic Vertex Screenshot", subject: "SAT Prep", type: "Question", concepts: ["Quadratics", "SAT Timing"], body: "[Simulated OCR]\nIf f(x) = −2(x − 3)² + 18, find the maximum value.", previewUrl: null };
      renderView(); toast("Sample capture analyzed.");
    } else if (a === "clear-capture-draft") { captureDraft = null; renderView(); }
    else if (a === "commit-capture" && captureDraft) {
      const title = document.getElementById("cap-title")?.value.trim() || captureDraft.title;
      const subject = document.getElementById("cap-subject")?.value.trim() || captureDraft.subject;
      const type = el.dataset.mode === "mistake" ? "Mistake" : el.dataset.mode === "practice" ? "Question" : document.getElementById("cap-type")?.value || "Note";
      const concepts = (document.getElementById("cap-concepts")?.value || "").split(",").map((s) => s.trim()).filter(Boolean);
      const body = document.getElementById("cap-body")?.value || "";
      const nv = { id: uid("v"), title, type, subject, concepts: concepts.length ? concepts : [subject], credibility: "Portal capture", summary: body.slice(0, 100), body, linkedTargetIds: [], updatedAt: "Just now" };
      state.vault.unshift(nv); selectedVaultId = nv.id; captureDraft = null; saveState(); navigate("vault"); toast("Saved to Vault.");
    } else if (a === "ask-capture-hint") openMentor(`Give me a hint for: ${document.getElementById("cap-body")?.value || ""}`);
    else if (a === "search-jump") { closeModal(); if (el.dataset.id) selectedVaultId = el.dataset.id; navigate(el.dataset.view); }
    else if (a === "export-json") { downloadFile("noir-backup.json", JSON.stringify(state, null, 2), "application/json"); toast("Downloaded backup."); }
    else if (a === "export-portfolio") exportPortfolioMd();
    else if (a === "reset-demo-data" && confirm("Reset Astra OS to default seed data?")) {
      state = createSeedState(); state.theme = "light"; state.palette = "pastel";
      selectedVaultId = state.vault[0]?.id || null; applyAppearance("light", "pastel"); saveState(); closeModal(); renderView(); toast("Reset complete. Press Push to publish it.");
    }
  });

  document.addEventListener("submit", (e) => {
    const f = e.target;
    if (f.id === "mcp-vault-create-form") {
      e.preventDefault();
      const fd = new FormData(f);
      const passphrase = String(fd.get("passphrase") || "");
      if (passphrase !== String(fd.get("confirm") || "")) {
        toast("Vault passphrases do not match.");
        return;
      }
      mcpVaultPassphrase = passphrase;
      mcpServers = [];
      saveMcpVault().then(() => {
        openSettingsModal();
        toast("Encrypted local MCP vault created.");
      }).catch((error) => {
        mcpVaultPassphrase = null;
        toast(`Could not create the MCP vault: ${error.message}`);
      });
    } else if (f.id === "mcp-vault-unlock-form") {
      e.preventDefault();
      const passphrase = String(new FormData(f).get("passphrase") || "");
      try {
        const record = JSON.parse(localStorage.getItem(NoirMcp.VAULT_KEY) || "null");
        NoirMcp.decryptVault(passphrase, record).then((servers) => {
          mcpVaultPassphrase = passphrase;
          mcpServers = servers;
          openSettingsModal();
        }).catch((error) => toast(error.message));
      } catch (_) {
        toast("Could not read the local MCP vault.");
      }
    } else if (f.id === "mcp-server-form") {
      e.preventDefault();
      const fd = new FormData(f);
      const previous = mcpServers.find((server) => server.id === f.dataset.id);
      try {
        const name = String(fd.get("name") || "").trim();
        if (!name || name.length > 80) throw new Error("Server names must be 1–80 characters.");
        const url = NoirMcp.validateEndpoint(fd.get("url"));
        const headerName = String(fd.get("headerName") || "").trim();
        const headerValue = String(fd.get("headerValue") || "");
        let headers = previous ? { ...previous.headers } : {};
        if (headerName) {
          const previousHeader = previous?.headers?.[headerName];
          const value = headerValue || previousHeader || "";
          if (!value) throw new Error("Enter an authentication value for the selected header.");
          headers[headerName] = value;
          headers = NoirMcp.validateHeaders(headers);
        } else if (headerValue) {
          throw new Error("Enter an authentication header name for the value.");
        } else {
          headers = {};
        }
        if (mcpServers.some((server) => server.id !== previous?.id && server.name.toLowerCase() === name.toLowerCase()) &&
            !confirm(`A server named "${name}" already exists. Keep both?`)) return;
        const saved = {
          id: previous?.id || uid("mcp"),
          name,
          url,
          description: String(fd.get("description") || "").trim().slice(0, 500),
          headerName,
          headers,
        };
        const nextServers = previous
          ? mcpServers.map((server) => server.id === previous.id ? saved : server)
          : [...mcpServers, saved];
        saveMcpVault(nextServers).then(async () => {
          if (previous) {
            await mcpConnections.get(previous.id)?.disconnect();
            mcpConnections.delete(previous.id);
            mcpDiscoveries.delete(previous.id);
          }
          openSettingsModal();
          toast("MCP server configuration saved in the encrypted local vault.");
        }).catch((error) => toast(`Could not save the MCP vault: ${error.message}`));
      } catch (error) {
        toast(error.message);
      }
    } else if (f.id === "mcp-import-form") {
      e.preventDefault();
      try {
        const imported = NoirMcp.parseImport(new FormData(f).get("configuration"));
        const overlaps = imported.filter((incoming) => mcpServers.some((server) => server.name.toLowerCase() === incoming.name.toLowerCase()));
        if (overlaps.length && !confirm(`Replace ${overlaps.length} existing server configuration(s) with the imported entries?`)) return;
        const replacedIds = [];
        let nextServers = [...mcpServers];
        for (const incoming of imported) {
          const previous = nextServers.find((server) => server.name.toLowerCase() === incoming.name.toLowerCase());
          if (previous) {
            replacedIds.push(previous.id);
          }
          const saved = {
            ...incoming,
            id: previous?.id || uid("mcp"),
            headerName: Object.keys(incoming.headers)[0] || "",
          };
          if (previous) nextServers = nextServers.map((server) => server.id === previous.id ? saved : server);
          else nextServers.push(saved);
        }
        saveMcpVault(nextServers).then(async () => {
          for (const id of replacedIds) {
            await mcpConnections.get(id)?.disconnect();
            mcpConnections.delete(id);
            mcpDiscoveries.delete(id);
          }
          openSettingsModal();
          toast(`Imported ${imported.length} MCP server${imported.length === 1 ? "" : "s"} into the encrypted local vault.`);
        }).catch((error) => toast(`Could not save the MCP vault: ${error.message}`));
      } catch (error) {
        toast(error.message);
      }
    } else if (f.id === "edit-item-form") {
      e.preventDefault();
      const collections = {
        target: state.targets,
        curiosity: state.curiosity,
        vault: state.vault,
        project: state.projects,
      };
      const item = collections[f.dataset.kind]?.find((entry) => entry.id === f.dataset.id);
      if (!item) {
        toast("That item is no longer available to edit.");
        closeModal();
        return;
      }
      const fd = new FormData(f);
      const listValue = (name) => String(fd.get(name) || "").split(",").map((value) => value.trim()).filter(Boolean);

      if (f.dataset.kind === "target") {
        item.title = String(fd.get("title")).trim();
        item.type = String(fd.get("type"));
        item.subject = String(fd.get("subject")).trim();
        item.why = String(fd.get("why") || "").trim();
        const existingByText = new Map();
        item.milestones.forEach((milestone) => {
          if (!existingByText.has(milestone.text)) existingByText.set(milestone.text, []);
          existingByText.get(milestone.text).push(milestone);
        });
        item.milestones = String(fd.get("milestones") || "").split("\n").map((text) => text.trim()).filter(Boolean).map((text) => {
          const existing = existingByText.get(text)?.shift();
          return existing || { id: uid("m"), text, done: false };
        });
      } else if (f.dataset.kind === "curiosity") {
        item.question = String(fd.get("question")).trim();
        item.subject = String(fd.get("subject")).trim();
        item.status = String(fd.get("status"));
        item.suggestedAction = String(fd.get("suggestedAction") || "").trim();
        item.concepts = listValue("concepts");
        item.source = String(fd.get("source") || "").trim();
      } else if (f.dataset.kind === "vault") {
        item.title = String(fd.get("title")).trim();
        item.type = String(fd.get("type"));
        item.subject = String(fd.get("subject")).trim();
        item.concepts = listValue("concepts");
        item.summary = String(fd.get("summary")).trim();
        item.body = String(fd.get("body") || "");
        item.credibility = String(fd.get("credibility") || "").trim();
        item.updatedAt = "Just now";
      } else {
        item.title = String(fd.get("title")).trim();
        item.goal = String(fd.get("goal")).trim();
        item.status = String(fd.get("status")).trim();
        item.originCuriosity = String(fd.get("originCuriosity") || "").trim();
        item.requiredKnowledge = listValue("requiredKnowledge");
      }

      saveState();
      closeModal();
      renderView();
      toast("Changes saved on this device. Press Push to publish them.");
    } else if (f.id === "quick-capture-form" || f.id === "manual-capture-form") {
      e.preventDefault();
      const fd = new FormData(f);
      const q = String(fd.get("question") || "").trim();
      const info = classifyText(q);
      const itemDomain = activeDomain === "All domains" ? "Math" : activeDomain;
      state.curiosity.unshift({ id: uid("c"), domain: itemDomain, question: q, subject: String(fd.get("subject") || "").trim() || info.subject, difficulty: info.difficulty, kind: info.kind, status: String(fd.get("status") || "Captured"), concepts: info.concepts, suggestedAction: "Review inside Curiosity Inbox.", source: String(fd.get("source") || "Quick capture"), createdAt: "Just now" });
      saveState(); if (f.id === "quick-capture-form") closeModal(); else f.reset();
      toast(`Captured in ${itemDomain} (${info.subject}).`); if (["curiosity", "today"].includes(currentView)) renderView();
    } else if (f.id === "evidence-form") {
      e.preventDefault();
      const fd = new FormData(f);
      const t = state.targets.find((x) => x.id === fd.get("targetId"));
      const itemDomain = t?.domain || (activeDomain === "All domains" ? "Math" : activeDomain);
      const nq = String(fd.get("newQuestion") || "").trim();
      state.sessionEvidence.unshift({ id: uid("se"), domain: itemDomain, date: "Today", targetTitle: t?.title || "Session", ownWords: String(fd.get("ownWords") || ""), artifact: String(fd.get("artifact") || ""), newQuestion: nq });
      if (nq) { const info = classifyText(nq); state.curiosity.unshift({ id: uid("c"), domain: itemDomain, question: nq, subject: info.subject, difficulty: info.difficulty, kind: info.kind, status: "Captured", concepts: info.concepts, suggestedAction: "From session evidence.", source: "Evidence log", createdAt: "Just now" }); }
      saveState(); closeModal(); toast("Evidence recorded!"); if (currentView === "evidence" || currentView === "today") renderView();
    } else if (f.id === "custom-sat-plan-form") {
      e.preventDefault();
      const fd = new FormData(f);
      const title = String(fd.get("title") || "").trim();
      const explanation = String(fd.get("explanation") || "").trim();
      const steps = String(fd.get("steps") || "").split("\n").map((s) => s.trim()).filter(Boolean);
      state.targets.unshift({
        id: uid("t"),
        domain: "SAT",
        title,
        type: "performance",
        why: explanation,
        subject: "SAT Prep",
        subtopic: "Own Plan",
        difficulty: "Custom",
        deadline: "Self-paced",
        effort: "Custom",
        status: "Active",
        dependencies: [],
        concepts: ["SAT"],
        evidencePlan: "Own written plan + ticked steps.",
        milestones: steps.map((text) => ({ id: uid("m"), text, done: false })),
      });
      targetCarouselIdx = 0;
      saveState();
      closeModal();
      navigate("targets");
      toast("Saved your SAT plan!");
    } else if (f.id === "new-target-form") {
      e.preventDefault();
      const fd = new FormData(f);
      const title = String(fd.get("title") || "").trim();
      const subj = String(fd.get("subject") || "General");
      const why = String(fd.get("why") || "").trim() || `Build deep, structured mastery of ${title}.`;
      const itemDomain = activeDomain === "All domains" ? "Technology" : activeDomain;
      const rawMs = String(fd.get("milestones") || "").split("\n").map((s) => s.trim()).filter(Boolean);
      const ms = rawMs.length ? rawMs : analyzeTopicSubtopics(title, subj);
      state.targets.unshift({ id: uid("t"), domain: itemDomain, title, type: String(fd.get("type") || "mastery"), why, subject: subj, subtopic: subj, difficulty: "Intermediate", deadline: "Flexible", effort: `${Math.max(2, Math.round(ms.length * 0.75))} hrs`, status: "Active", dependencies: [], concepts: [subj, title], evidencePlan: "Tick off every subtopic and log evidence in own words.", milestones: ms.map((text) => ({ id: uid("m"), text, done: false })) });
      targetCarouselIdx = 0;
      saveState(); closeModal(); navigate("targets"); toast(`Added "${title}" with ${ms.length} subtopics.`);
    } else if (f.id === "new-vault-form") {
      e.preventDefault();
      const fd = new FormData(f);
      const subj = String(fd.get("subject") || "General");
      const itemDomain = activeDomain === "All domains" ? "Math" : activeDomain;
      const nv = { id: uid("v"), domain: itemDomain, title: String(fd.get("title") || ""), type: String(fd.get("type") || "Note"), subject: subj, concepts: String(fd.get("concepts") || "").split(",").map((s) => s.trim()).filter(Boolean).concat([]), credibility: "Own synthesis", summary: String(fd.get("summary") || ""), body: String(fd.get("body") || ""), linkedTargetIds: [], updatedAt: "Just now" };
      if (!nv.concepts.length) nv.concepts = [subj];
      state.vault.unshift(nv); selectedVaultId = nv.id; saveState(); closeModal(); navigate("vault"); toast(`Saved to ${itemDomain} Vault.`);
    } else if (f.id === "new-project-form") {
      e.preventDefault();
      const fd = new FormData(f);
      const itemDomain = activeDomain === "All domains" ? "Technology" : activeDomain;
      state.projects.unshift({ id: uid("p"), domain: itemDomain, title: String(fd.get("title") || ""), goal: String(fd.get("goal") || ""), originCuriosity: String(fd.get("origin") || "Idea"), requiredKnowledge: String(fd.get("knowledge") || "").split(",").map((s) => s.trim()).filter(Boolean), repoLink: "", status: "Scoping", finalExplanation: "", tasks: [{ id: uid("pt"), title: "Outline milestones", col: "Todo" }] });
      saveState(); closeModal(); navigate("projects"); toast(`Project created in ${itemDomain}.`);
    } else if (f.id === "add-topic-form") {
      e.preventDefault();
      const t = state.targets.find((x) => x.id === f.dataset.target);
      const fd = new FormData(f);
      const topic = String(fd.get("topic") || "").trim();
      if (t && topic) {
        t.milestones.push({ id: uid("m"), text: topic, done: false });
        saveState();
        renderView();
        openTargetTopicsModal(t.id);
      }
    } else if (f.id === "mentor-form") {
      e.preventDefault();
      const inp = document.getElementById("mentor-input");
      sendMentorMessage(inp.value); inp.value = "";
    }
  });

  document.addEventListener("change", (e) => {
    if (e.target.dataset.action === "curiosity-status") {
      const c = state.curiosity.find((x) => x.id === e.target.dataset.id);
      if (c) { c.status = e.target.value; saveState(); toast(`Status → ${c.status}`); }
    } else if (e.target.id === "vault-type-select") { vaultTypeFilter = e.target.value; renderView(); }
  });

  document.addEventListener("input", (e) => {
    if (e.target.id === "vault-search-input") {
      vaultSearch = e.target.value;
      const pos = e.target.selectionStart;
      renderView();
      const next = document.getElementById("vault-search-input");
      if (next) { next.focus(); next.setSelectionRange(pos, pos); }
    }
  });

  // Shell controls
  document.getElementById("quick-capture-btn")?.addEventListener("click", openQuickCaptureModal);
  document.getElementById("push-data-btn")?.addEventListener("click", () => pushCloudSync());
  document.getElementById("dock-search-btn")?.addEventListener("click", openGlobalSearchModal);
  document.getElementById("open-settings-btn")?.addEventListener("click", openSettingsModal);
  document.getElementById("dock-theme-btn")?.addEventListener("click", () => applyAppearance(state.theme === "dark" || state.theme === "midnight" ? "light" : "dark", state.palette));
  document.getElementById("low-energy-toggle")?.addEventListener("click", () => { state.lowEnergyMode = !state.lowEnergyMode; saveState(); if (currentView === "today") renderView(); toast(state.lowEnergyMode ? "Low-energy mode on." : "Full mission restored."); });
  document.getElementById("modal-backdrop")?.addEventListener("click", (e) => { if (e.target.id === "modal-backdrop") closeModal(); });

  document.addEventListener("keydown", (e) => {
    if ((e.ctrlKey || e.metaKey) && e.key.toLowerCase() === "k") { e.preventDefault(); openGlobalSearchModal(); }
    else if (e.key.toLowerCase() === "c" && !e.ctrlKey && !e.metaKey && !["INPUT", "TEXTAREA", "SELECT"].includes(document.activeElement?.tagName)) { e.preventDefault(); openQuickCaptureModal(); }
    else if (currentView === "targets" && e.key === "ArrowLeft" && !["INPUT", "TEXTAREA", "SELECT"].includes(document.activeElement?.tagName)) { targetCarouselIdx -= 1; updateCarouselInPlace(); }
    else if (currentView === "targets" && e.key === "ArrowRight" && !["INPUT", "TEXTAREA", "SELECT"].includes(document.activeElement?.tagName)) { targetCarouselIdx += 1; updateCarouselInPlace(); }
    else if (currentView === "targets" && e.key === "Enter" && document.getElementById("modal-backdrop")?.hidden && !["INPUT", "TEXTAREA", "SELECT", "BUTTON"].includes(document.activeElement?.tagName)) {
      const scoped = state.targets.filter(inActiveDomain);
      if (scoped[targetCarouselIdx]) openTargetTopicsModal(scoped[targetCarouselIdx].id);
    }
    else if (e.key === "Escape") { closeModal(); }
  });

  /* ---------- OptionWheel Entry Gate (Math · Physics · SAT · Technology) ---------- */
  const DOMAIN_META = [
    {
      id: "Math",
      accent: "#a9d2f1",
      glow: "rgba(96, 165, 250, 0.22)",
      desc: "Quadratic functions, calculus intuition, vector algebra, and visual problem solving connected directly to physics and code.",
      match: (s) => /math|quadratic|algebra|calculus/i.test(s),
    },
    {
      id: "Physics",
      accent: "#a7e1ca",
      glow: "rgba(110, 231, 183, 0.2)",
      desc: "Mechanics, forces, projectile motion, orbital thinking, and real-world simulations backed by conceptual clarity.",
      match: (s) => /physic|vector|force|orbit|projectile/i.test(s),
    },
    {
      id: "SAT",
      accent: "#f1e08f",
      glow: "rgba(241, 224, 143, 0.18)",
      desc: "Timed module pacing, sign-error tracking, mistake log reviews, and high-signal exam practice without busywork.",
      match: (s) => /sat|timing/i.test(s),
    },
    {
      id: "Technology",
      accent: "#f6b4a3",
      glow: "rgba(246, 180, 163, 0.2)",
      desc: "Coding projects, AI & neural networks, interactive simulations, and turning curiosity directly into things you build.",
      match: (s) => /cod|ai|neural|tech|simulat|app/i.test(s),
    },
  ];

  function initOptionWheel() {
    const gate = document.getElementById("ow-gate");
    const host = document.getElementById("ow-wheel");
    const preview = document.getElementById("ow-preview");
    const glow = gate?.querySelector(".ow-bg-glow");
    if (!gate || !host || !preview) return;

    const cfg = {
      items: DOMAIN_META.map((d) => d.id),
      fontSize: 3.4,
      spacing: 1.4,
      curve: 1,
      tilt: 7.5,
      blur: 2,
      fade: 0.25,
      minOpacity: 0.12,
      smoothing: 200,
      loop: false,
    };

    const remPx = parseFloat(getComputedStyle(document.documentElement).fontSize) || 16;
    const getRowH = () => Math.max(cfg.fontSize * cfg.spacing * remPx, 1);

    let pos = 0;
    let target = 0;
    let selected = 0;
    let rafId = null;
    let lastNow = 0;
    let wheelTimer = null;
    let drag = null;
    let dragMoved = false;

    const itemEls = DOMAIN_META.map((d, idx) => {
      const el = document.createElement("div");
      el.className = "ow-item";
      el.setAttribute("role", "option");
      el.textContent = d.id;
      el.addEventListener("click", () => {
        if (dragMoved) return;
        if (selected === idx) {
          enterDomain(d.id);
        } else {
          applyTarget(idx, true);
        }
      });
      host.appendChild(el);
      return el;
    });

    function updatePreviewButtonWidth() {
      const enterButton = preview.querySelector(".ow-enter-btn");
      const enterLabel = enterButton?.querySelector(".ow-enter-label");
      if (!enterButton || !enterLabel) return;
      const sidePadding = window.matchMedia("(max-width: 480px)").matches ? 12 : 18;
      enterButton.style.setProperty(
        "--ow-button-rest-width",
        `${Math.ceil(enterLabel.getBoundingClientRect().width + sidePadding * 2)}px`
      );
    }

    window.addEventListener("resize", updatePreviewButtonWidth);
    if (document.fonts?.ready) document.fonts.ready.then(updatePreviewButtonWidth);

    function renderPreview(idx) {
      const d = DOMAIN_META[idx];
      const targets = state.targets.filter((t) => t.domain === d.id);
      const milestones = targets.flatMap((t) => t.milestones || []);
      const completedMilestones = milestones.filter((m) => m.done).length;
      const progress = milestones.length
        ? `${Math.round((completedMilestones / milestones.length) * 100)}%`
        : "—";
      const studyDays = (state.streaks?.[d.id]?.days || []).filter((day) => day.minutes > 0);
      const avgSession = studyDays.length
        ? `${Math.round(studyDays.reduce((total, day) => total + day.minutes, 0) / studyDays.length)} min`
        : "—";
      const vaultCount = state.vault.filter((item) => item.domain === d.id).length;
      const curiosityCount = state.curiosity.filter((item) => item.domain === d.id).length;

      if (glow) {
        glow.style.background = `
          radial-gradient(48vmax 48vmax at 18% 50%, ${d.glow}, transparent 65%),
          radial-gradient(42vmax 42vmax at 82% 45%, rgba(255,255,255,0.06), transparent 68%)`;
      }

      preview.innerHTML = `
        <div class="ow-preview-art" style="--ow-subject-glow:${d.glow};" aria-hidden="true"></div>
        <div class="ow-preview-content">
          <div class="ow-preview-head">
            <h2 class="ow-preview-title">${esc(d.id)}</h2>
          </div>
          <p class="ow-preview-desc">${esc(d.desc)}</p>
          <div class="ow-preview-stats">
            <div class="ow-stat"><b>${progress}</b><span>Progress</span></div>
            <div class="ow-stat"><b>${avgSession}</b><span>Avg. Session</span></div>
            <div class="ow-stat"><b>${vaultCount}</b><span>Vault Items</span></div>
            <div class="ow-stat"><b>${curiosityCount}</b><span>Curiosities</span></div>
          </div>
          <button class="ow-enter-btn" id="ow-enter-domain-btn"><span class="ow-enter-label">Enter ${esc(d.id)} →</span></button>
        </div>
      `;
      const enterButton = document.getElementById("ow-enter-domain-btn");
      updatePreviewButtonWidth();
      requestAnimationFrame(updatePreviewButtonWidth);
      enterButton?.addEventListener("click", () => enterDomain(d.id));
    }

    function runFrame(now) {
      const dt = Math.min((now - lastNow) / 1000, 0.05);
      lastNow = now;
      const tau = Math.max(cfg.smoothing, 1) / 1000;
      const k = 1 - Math.exp(-dt / tau);
      let next = pos + (target - pos) * k;
      const settled = Math.abs(target - next) < 0.001;
      if (settled) next = target;
      pos = next;

      const rowH = getRowH();
      const tiltRad = (cfg.tilt * Math.PI) / 180;
      const R = tiltRad > 0.0005 ? rowH / tiltRad : 0;

      for (let i = 0; i < itemEls.length; i++) {
        const el = itemEls[i];
        const d = i - next;
        const dist = Math.abs(d);
        let x = 0;
        let y = d * rowH;
        let rot = 0;
        if (R > 0) {
          const ang = Math.max(-Math.PI / 2, Math.min(Math.PI / 2, d * tiltRad));
          y = R * Math.sin(ang);
          x = -R * (1 - Math.cos(ang)) * cfg.curve;
          rot = (ang * 180) / Math.PI;
        }
        el.style.transform = `translate(${x.toFixed(2)}px, calc(${y.toFixed(2)}px - 50%)) rotate(${rot.toFixed(3)}deg)`;
        el.style.opacity = String(Math.max(cfg.minOpacity, 1 - dist * cfg.fade));
        el.style.filter = cfg.blur > 0 ? `blur(${(dist * cfg.blur).toFixed(2)}px)` : "none";
        el.style.setProperty("--ow-p", Math.max(0, 1 - Math.min(dist, 1)).toFixed(4));
        el.classList.toggle("is-selected", i === selected);
        el.setAttribute("aria-selected", String(i === selected));
      }

      rafId = settled ? null : requestAnimationFrame(runFrame);
    }

    function startLoop() {
      if (rafId != null) cancelAnimationFrame(rafId);
      lastNow = performance.now();
      rafId = requestAnimationFrame(runFrame);
    }

    function applyTarget(value, snap) {
      let v = Math.min(Math.max(value, 0), DOMAIN_META.length - 1);
      if (snap) v = Math.round(v);
      target = v;
      const idx = Math.round(v);
      if (idx !== selected) {
        selected = idx;
        renderPreview(selected);
      }
      startLoop();
    }

    function enterDomain(domainName) {
      activeDomain = domainName;
      donutFocus = -1;
      const cfg = SUBJECT_DASH[domainName] || SUBJECT_DASH["All domains"];
      const lbl = document.getElementById("active-domain-label");
      if (lbl) lbl.textContent = domainName;
      applyAppearance(state.theme, cfg.paletteHint || state.palette);
      gate.classList.add("is-hidden");
      navigate("today");
      toast(domainName === "All domains" ? "Opened full NØIR dashboard." : `Opened ${domainName} dashboard`);
    }

    host.addEventListener("wheel", (e) => {
      e.preventDefault();
      const delta = e.deltaMode === 1 ? e.deltaY * 24 : e.deltaY;
      const step = Math.max(-1, Math.min(1, delta / getRowH()));
      applyTarget(target + step, false);
      if (wheelTimer) clearTimeout(wheelTimer);
      wheelTimer = setTimeout(() => applyTarget(target, true), 140);
    }, { passive: false });

    host.addEventListener("pointerdown", (e) => {
      drag = { y: e.clientY, start: target, id: e.pointerId };
      dragMoved = false;
      host.classList.add("is-dragging");
    });
    host.addEventListener("pointermove", (e) => {
      if (!drag) return;
      const dy = e.clientY - drag.y;
      if (!dragMoved && Math.abs(dy) > 4) {
        dragMoved = true;
        host.setPointerCapture(drag.id);
      }
      if (dragMoved) applyTarget(drag.start - dy / getRowH(), false);
    });
    const endDrag = () => {
      if (!drag) return;
      drag = null;
      host.classList.remove("is-dragging");
      if (dragMoved) applyTarget(target, true);
    };
    host.addEventListener("pointerup", endDrag);
    host.addEventListener("pointercancel", endDrag);

    host.addEventListener("keydown", (e) => {
      if (e.key === "ArrowUp" || e.key === "ArrowLeft") { e.preventDefault(); applyTarget(Math.round(target) - 1, true); }
      else if (e.key === "ArrowDown" || e.key === "ArrowRight") { e.preventDefault(); applyTarget(Math.round(target) + 1, true); }
      else if (e.key === "Enter") { e.preventDefault(); enterDomain(DOMAIN_META[selected].id); }
    });

    document.getElementById("ow-enter-all-btn")?.addEventListener("click", () => enterDomain("All domains"));
    document.getElementById("switch-domain-btn")?.addEventListener("click", () => {
      refreshOptionWheelPreview();
      gate.classList.remove("is-hidden");
      host.focus({ preventScroll: true });
    });

    refreshOptionWheelPreview = () => renderPreview(selected);
    renderPreview(0);
    applyTarget(0, true);
    setTimeout(() => host.focus({ preventScroll: true }), 80);
  }

  /* ---------- Random-Letter-Swap Navbar Animation ---------- */
  function initRandomLetterSwapNav() {
    const GLYPHS = "ABCDEFGHIJKLMNOPQRSTUVWXYZ0123456789Ø";
    const tabs = document.querySelectorAll(".cb-pill-tab");
    tabs.forEach((tab) => {
      // Wrap leading label text node inside a span so badge count stays intact
      const firstNode = Array.from(tab.childNodes).find(
        (n) => n.nodeType === Node.TEXT_NODE && n.textContent.trim().length > 0
      );
      if (!firstNode) return;
      const original = firstNode.textContent.trim();
      const span = document.createElement("span");
      span.className = "rls-text";
      span.textContent = original;
      firstNode.replaceWith(span);
      // Ensure a crisp small gap before badge if present
      if (span.nextSibling && span.nextSibling.nodeType === Node.ELEMENT_NODE) {
        span.style.marginRight = "4px";
      }

      let raf = null;
      const triggerSwap = () => {
        if (raf) cancelAnimationFrame(raf);
        const start = performance.now();
        const duration = 340;
        const step = (now) => {
          const t = Math.min(1, (now - start) / duration);
          const resolved = Math.floor(t * original.length);
          let out = "";
          for (let i = 0; i < original.length; i++) {
            const ch = original[i];
            if (ch === " ") out += " ";
            else if (i < resolved) out += ch;
            else out += GLYPHS[Math.floor(Math.random() * GLYPHS.length)];
          }
          span.textContent = out;
          if (t < 1) {
            raf = requestAnimationFrame(step);
          } else {
            span.textContent = original;
            raf = null;
          }
        };
        raf = requestAnimationFrame(step);
      };

      tab.addEventListener("pointerenter", triggerSwap);
      tab.addEventListener("focus", triggerSwap);
    });
  }

  // Boot (skipSync so a fresh device never overwrites cloud data before pulling!)
  initAppleEmojis();
  applyAppearance(state.theme, state.palette, true);
  updatePushButton();
  updateBadges();
  renderView();
  initRandomLetterSwapNav();
  initOptionWheel();

  // Load published data without publishing local edits automatically.
  pullCloudSync();
  setInterval(() => {
    if (document.visibilityState === "visible") pullCloudSync();
  }, 3000);
  document.addEventListener("visibilitychange", () => {
    if (document.visibilityState === "visible") pullCloudSync();
  });
})();
