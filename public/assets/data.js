/* ============================================================
   Toned in 12 — content & default config
   Everything here is the "plan": profile, targets, meals,
   workouts, morning movement, motivation. The app reads these
   as defaults and stores your editable copy + daily logs in
   localStorage.
   ============================================================ */

const PLAN = {
  version: 2,

  /* --- Your baseline, from the InBody scan (02 Aug 2026) --- */
  profile: {
    name: "You",
    sex: "female",
    age: 34,
    heightCm: 167.5,
    startDate: "2026-08-02",   // scan date = week 0
    weddingDate: "2026-09-13", // ~6 weeks out (edit in Settings)
    endDate: "2026-10-25",     // 12-week finish line
    startWeight: 67.9,         // kg
    targetWeight: 61.9,        // kg  (InBody target)
    startBodyFat: 29.8,        // %
    startWaistHip: 0.91,       // ratio (>0.85 = the belly-fat signal)
    startVFA: 83.1,            // visceral fat area cm²
    muscleMass: 26.5,          // kg SMM — GOAL: keep this
    bmr: 1399                  // measured kcal
  },

  /* --- Daily targets (editable in Settings) --- */
  targets: {
    calories: 1500,
    protein: 140,   // ~2 g/kg — protects muscle in a deficit
    carbs: 125,
    fat: 50,
    steps: 9000,
    trainingDays: 4
  },

  /* --- The repeatable high-protein day, built from foods you like ---
     Salmon / chicken / ground beef + roast veg + rice / couscous /
     Israeli couscous. Eggs, egg whites, Greek yogurt, Chomps, broccoli.
     Pick one from each row. The bold option repeats. */
  meals: {
    note: "Pick one from each row — the 'repeat' option is your easy default. All built from foods you like. Aim ~140g protein / ~1500 kcal.",
    slots: [
      {
        slot: "Breakfast",
        target: "~300 kcal · 35g P",
        options: [
          { name: "Eggs + Greek yogurt", detail: "2 hard-boiled eggs + 150g 0% Greek yogurt. Grab-and-go.", kcal: 270, p: 33, c: 8, f: 11, default: true },
          { name: "Egg-white scramble", detail: "1 cup egg whites + 2 whole eggs + broccoli, quick scramble.", kcal: 290, p: 40, c: 4, f: 12 },
          { name: "Yogurt bowl", detail: "200g 0% Greek yogurt + berries + drizzle of honey.", kcal: 220, p: 20, c: 26, f: 1 }
        ]
      },
      {
        slot: "Lunch (prep hero)",
        target: "~450 kcal · 48g P",
        options: [
          { name: "Chicken + roast veg + rice", detail: "150g chicken breast + roast veg + 100g cooked rice. Batch 5 at once.", kcal: 440, p: 50, c: 42, f: 8, default: true },
          { name: "Ground beef bowl", detail: "150g 90/10 ground beef + broccoli + 100g Israeli couscous.", kcal: 470, p: 42, c: 30, f: 18 },
          { name: "Salmon + veg + couscous", detail: "130g salmon + roast veg + 100g couscous.", kcal: 460, p: 36, c: 28, f: 18 }
        ]
      },
      {
        slot: "Dinner",
        target: "~460 kcal · 40g P",
        options: [
          { name: "Salmon + roast veg + Israeli couscous", detail: "130g salmon + roast veg + 100g Israeli couscous.", kcal: 470, p: 36, c: 30, f: 18, default: true },
          { name: "Chicken + roast veg + couscous", detail: "150g chicken breast + roast veg + 100g couscous.", kcal: 430, p: 48, c: 30, f: 10 },
          { name: "Ground beef + broccoli + rice", detail: "150g 90/10 ground beef, seasoned + broccoli + 100g rice.", kcal: 460, p: 40, c: 35, f: 16 }
        ]
      },
      {
        slot: "Snacks (pick 1–2)",
        target: "~100–200 kcal · high P",
        options: [
          { name: "Chomps beef stick", detail: "1 Chomps stick — easy protein anywhere.", kcal: 100, p: 9, c: 0, f: 6, default: true },
          { name: "Hard-boiled eggs ×2", detail: "2 boiled eggs from the batch.", kcal: 140, p: 12, c: 1, f: 10 },
          { name: "Greek yogurt", detail: "200g 0% Greek yogurt.", kcal: 120, p: 20, c: 7, f: 0 },
          { name: "Egg-white boost", detail: "1 cup cooked egg whites — lean protein top-up.", kcal: 125, p: 26, c: 2, f: 0 }
        ]
      }
    ],
    prep: {
      title: "Meal-prep rhythm (2 sessions/week)",
      sessions: [
        { day: "Sunday (main cook, ~45 min)", tasks: [
          "Roast 2 big trays of veg (broccoli, peppers, courgette, onion) — the week's base.",
          "Cook 5 chicken breasts (season + oven 200°C ~22 min).",
          "Brown 500g ground beef, seasoned — portion into tubs.",
          "Cook a batch of rice + a batch of Israeli couscous.",
          "Boil 8–10 eggs. Stock the fridge with Chomps + Greek yogurt."
        ]},
        { day: "Wednesday (top-up, ~20 min)", tasks: [
          "Cook salmon fillets for the back half of the week.",
          "Refresh a tray of roast veg + broccoli.",
          "Re-portion snacks (yogurt, boiled eggs, Chomps)."
        ]}
      ],
      staples: ["Salmon", "Chicken breast", "Ground beef 90/10", "Eggs", "Egg whites", "0% Greek yogurt", "Chomps beef sticks", "Broccoli", "Roast veg mix", "Rice", "Couscous", "Israeli couscous"]
    }
  },

  /* --- 4-day training week (mapped to Shreddy) --- */
  workouts: {
    shreddyUrl: "https://www.shreddy.com/",
    note: "Log each session when done. Strength 4× + daily steps is what drives the toned / belly-fat goal — keep muscle, burn fat.",
    week: [
      { day: "Mon", focus: "Lower body — glutes & legs", type: "strength", detail: "Shreddy lower session. Squat / hip thrust / RDL focus." },
      { day: "Tue", focus: "Upper body — push & pull", type: "strength", detail: "Shreddy upper session. Press / row / shoulders." },
      { day: "Wed", focus: "Active recovery", type: "rest", detail: "Walk 8–10k steps + 10 min mobility. No lifting." },
      { day: "Thu", focus: "Lower body — glutes & hamstrings", type: "strength", detail: "Shreddy lower session. Different lifts to Monday." },
      { day: "Fri", focus: "Full body / conditioning", type: "strength", detail: "Shreddy full-body or a short HIIT finisher." },
      { day: "Sat", focus: "Optional cardio / long walk", type: "optional", detail: "Long walk, swim, or easy cardio. Hit your step goal." },
      { day: "Sun", focus: "Rest + meal prep", type: "rest", detail: "Full rest day. Do your Sunday cook." }
    ]
  },

  /* --- Morning movement — a gentle tai-chi / qigong flow ---
     ~6 min, no equipment. Calm, flowing, done while the coffee brews.
     Move slowly, breathe deep, keep knees soft. Tick each as you go. */
  morning: {
    title: "Morning tai-chi flow",
    subtitle: "~6 minutes, no equipment. Slow and flowing while the coffee brews — breathe deep, knees soft. Tick each as you flow through.",
    steps: [
      { name: "Centre & ground", detail: "Feet shoulder-width, knees soft. 5 slow breaths. Float the arms up on the inhale, sink them down on the exhale.", meta: "60 sec" },
      { name: "Gather the qi", detail: "Sweep both arms out and up overhead, open the chest, then draw hands slowly down the centre line. Repeat ×6.", meta: "60 sec" },
      { name: "Cloud hands", detail: "Shift weight side to side, hands circling softly across the body like passing clouds. ×8 each side.", meta: "60 sec" },
      { name: "Waist twists / release", detail: "Loose arms swinging around the waist, letting the spine unwind. Gentle and rhythmic. ×10 each way.", meta: "45 sec" },
      { name: "Push & open", detail: "Sink into a soft stance, press palms slowly forward, then draw them back — open and close, ×4 each side. A little squat lives here.", meta: "60 sec" },
      { name: "Roll up tall", detail: "Fold forward loosely, then roll up one vertebra at a time into a tall, proud posture. ×3.", meta: "45 sec" },
      { name: "Close — hands to belly", detail: "Rest both palms on your lower belly (dantian). 5 deep breaths. Set one intention for the day.", meta: "45 sec" }
    ],
    bonus: {
      title: "Optional wake-up add-on",
      subtitle: "Tick if you fancy a little extra — great before a training day.",
      steps: [
        { name: "10 bodyweight squats", detail: "Slow and controlled, chest tall." },
        { name: "10 push-ups", detail: "Toes, knees, or hands on the counter." },
        { name: "Posture reset", detail: "10 wall angels + 30s doorway chest stretch." }
      ]
    }
  },

  /* --- Motivation: daily encouragement + streak milestones --- */
  motivation: {
    quotes: [
      "Discipline is choosing what you want most over what you want now.",
      "You don't have to be extreme, just consistent.",
      "Small daily wins become big results. Tick the boxes.",
      "Motivation gets you started. Routine keeps you going.",
      "Protect the muscle, lose the fat. Stay the course.",
      "The streak is the goal today. Just don't break the chain.",
      "Show up for the version of you at the wedding.",
      "One good day is a decision. A routine is a promise.",
      "Toned is built in the boring, repeatable days.",
      "You've already started. Now just don't stop.",
      "Slow is smooth, smooth is strong. Flow through it.",
      "Every checkbox is proof you kept your word to yourself.",
      "Hit your protein, move your body, log it. That's the whole game.",
      "Future-you is watching. Give her a reason to smile."
    ],
    milestones: [
      { days: 1,  badge: "🌱", label: "First day" },
      { days: 3,  badge: "🔥", label: "3-day streak" },
      { days: 7,  badge: "⭐", label: "One week" },
      { days: 14, badge: "💪", label: "Two weeks" },
      { days: 21, badge: "🚀", label: "Three weeks — habit locked" },
      { days: 42, badge: "💍", label: "Wedding-ready" },
      { days: 84, badge: "🏆", label: "12 weeks — done" }
    ]
  }
};
