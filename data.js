/* ============================================================
   Astra OS — Clean Empty Real-Data State (v3)
   Zero mocked targets, notes, curiosities, projects, or streaks.
   Everything you see is 100% real data you add & log.
   ============================================================ */

const ASTRA_STORAGE_KEY = "astra_os_v3_clean";

const TARGET_TYPES = {
  mastery: { label: "Mastery", color: "amber", desc: "Build subject understanding" },
  performance: { label: "Performance", color: "teal", desc: "Exam accuracy & speed" },
  build: { label: "Build", color: "purple", desc: "Create something real" },
  investigation: { label: "Investigation", color: "rose", desc: "Curiosity & research" },
  habit: { label: "Habit", color: "green", desc: "Consistency & craft" },
};

const CURIOSITY_STATUSES = [
  "Captured",
  "Exploring",
  "Researching",
  "Learning",
  "Building",
  "Answered",
  "Revisit later",
];

const EVIDENCE_STAGES = [
  { key: "learned", label: "Learned", desc: "Completed an explanation or lesson" },
  { key: "practiced", label: "Practiced", desc: "Used the idea in problems" },
  { key: "applied", label: "Applied", desc: "Used in physics, code, or a real example" },
  { key: "explained", label: "Explained", desc: "Taught it back in your own words" },
  { key: "retained", label: "Retained", desc: "Still remembered after time passed" },
];

const VAULT_TYPES = [
  "Note",
  "Formula",
  "Mistake",
  "Article",
  "Code",
  "Flashcard",
  "Diagram",
  "Question",
  "Voice Note",
  "Explanation",
];

function createEmptyStudyDays() {
  const today = new Date();
  const out = [];
  for (let i = 167; i >= 0; i--) {
    const d = new Date(today.getFullYear(), today.getMonth(), today.getDate() - i);
    const iso = `${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, "0")}-${String(d.getDate()).padStart(2, "0")}`;
    out.push({ date: iso, minutes: 0 });
  }
  return out;
}

function createSeedState() {
  return {
    theme: "dark",
    palette: "mono",
    lowEnergyMode: false,
    streaks: {
      Math: { dailyMinimum: 20, weeklyGoal: 5, lessonMinutes: 25, color: "#ffffff", days: createEmptyStudyDays() },
      Physics: { dailyMinimum: 20, weeklyGoal: 5, lessonMinutes: 25, color: "#ffffff", days: createEmptyStudyDays() },
      SAT: { dailyMinimum: 20, weeklyGoal: 5, lessonMinutes: 25, color: "#ffffff", days: createEmptyStudyDays() },
      Technology: { dailyMinimum: 20, weeklyGoal: 5, lessonMinutes: 25, color: "#ffffff", days: createEmptyStudyDays() },
    },
    weeklyBalance: [
      { key: "deep", label: "Deep learning", hours: 0, goal: 8, color: "var(--cb-c1)" },
      { key: "perf", label: "Performance", hours: 0, goal: 4, color: "var(--cb-c3)" },
      { key: "build", label: "Building", hours: 0, goal: 5, color: "var(--cb-c4)" },
      { key: "review", label: "Review", hours: 0, goal: 2.5, color: "var(--cb-c2)" },
      { key: "explore", label: "Exploration", hours: 0, goal: 2, color: "var(--cb-c5)" },
    ],
    dailyMission: {
      mainTargetId: null,
      secondaryTargetId: null,
      explorationTargetId: null,
      maintenanceText: "15 min daily review (tick once completed)",
      maintenanceDone: false,
    },
    targets: [],
    curiosity: [],
    vault: [],
    projects: [],
    mastery: [],
    sessionEvidence: [],
    mentorMessages: [],
  };
}
