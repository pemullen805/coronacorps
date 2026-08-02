/* ============================================================
   Toned in 12 — content & default config
   Everything here is the "plan": profile, targets, meals,
   workouts, morning movement. The app reads these as defaults
   and stores your editable copy + daily logs in localStorage.
   ============================================================ */

const PLAN = {
  version: 1,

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

  /* --- The repeatable high-protein day ---
     One "default day" you can run most days, plus swap options.
     Macros are approximate per serving. */
  meals: {
    note: "Pick one from each row. The bold option is the default you can repeat. Aim ~140g protein / ~1500 kcal.",
    slots: [
      {
        slot: "Breakfast",
        target: "~330 kcal · 32g P",
        options: [
          { name: "High-protein overnight oats", detail: "40g oats + 1 scoop whey + 150ml milk of choice + cinnamon. Make 3 jars at once.", kcal: 330, p: 32, c: 38, f: 6, default: true },
          { name: "Greek yogurt bowl", detail: "200g 0% Greek yogurt + 80g berries + 15g granola.", kcal: 300, p: 28, c: 32, f: 5 },
          { name: "Veggie egg scramble", detail: "2 whole eggs + 3 whites + spinach + 30g feta.", kcal: 320, p: 31, c: 4, f: 20 }
        ]
      },
      {
        slot: "Lunch (prep hero)",
        target: "~450 kcal · 45g P",
        options: [
          { name: "Chicken & rice bowl", detail: "150g grilled chicken + 100g cooked rice + big salad + light dressing. Batch-cook 5 at once.", kcal: 450, p: 46, c: 45, f: 10, default: true },
          { name: "Turkey & sweet potato", detail: "150g 5% turkey mince + 150g sweet potato + broccoli.", kcal: 440, p: 44, c: 38, f: 12 },
          { name: "Tuna & bean salad", detail: "1 tin tuna + 100g mixed beans + veg + 1 tsp olive oil.", kcal: 420, p: 42, c: 35, f: 12 }
        ]
      },
      {
        slot: "Dinner",
        target: "~450 kcal · 40g P",
        options: [
          { name: "Salmon, greens & potato", detail: "130g salmon + 150g potato/sweet potato + broccoli or greens.", kcal: 450, p: 36, c: 30, f: 20, default: true },
          { name: "Lean beef & veg chilli", detail: "150g 5% beef mince + kidney beans + peppers + 60g rice. Batch of 4.", kcal: 460, p: 42, c: 40, f: 14 },
          { name: "Cod & stir-fry veg", detail: "180g cod + stir-fry veg + 100g noodles + soy/ginger.", kcal: 420, p: 40, c: 42, f: 6 }
        ]
      },
      {
        slot: "Snacks (pick 1–2)",
        target: "~150–250 kcal · 25g+ P",
        options: [
          { name: "Protein shake", detail: "1 scoop whey + water.", kcal: 120, p: 25, c: 3, f: 2, default: true },
          { name: "Cottage cheese + cucumber", detail: "150g low-fat cottage cheese + cucumber/pepper sticks.", kcal: 130, p: 20, c: 6, f: 3 },
          { name: "Skyr + apple", detail: "150g skyr + 1 apple.", kcal: 170, p: 17, c: 25, f: 1 },
          { name: "Edamame", detail: "150g edamame, lightly salted.", kcal: 180, p: 17, c: 12, f: 8 }
        ]
      }
    ],
    prep: {
      title: "Meal-prep rhythm (2 sessions/week)",
      sessions: [
        { day: "Sunday (main cook, ~45 min)", tasks: [
          "Cook 5 chicken breasts (season + oven 200°C ~22 min).",
          "Cook a big pot of rice (~500g dry).",
          "Roast a tray of veg + chop salad for the week.",
          "Make 3 overnight-oats jars.",
          "Boil 6 eggs for grab-and-go protein."
        ]},
        { day: "Wednesday (top-up, ~20 min)", tasks: [
          "Cook salmon/turkey for the back half of the week.",
          "Refresh salad + veg.",
          "Portion snacks (yogurt, cottage cheese, edamame)."
        ]}
      ],
      staples: ["0% Greek yogurt", "Whey protein", "Eggs", "Chicken breast", "Turkey/lean beef mince", "Salmon/cod/tuna", "Rice + sweet potato", "Frozen & fresh veg", "Berries", "Oats"]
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

  /* --- Morning movement — while the coffee brews (~5 min) --- */
  morning: {
    title: "Coffee-brew movement",
    subtitle: "~5 minutes, no equipment. Do it every morning while the kettle/coffee goes.",
    steps: [
      { name: "Arm swings + shoulder rolls", detail: "20 gentle forward/back arm swings, then 10 shoulder rolls each way. Wake up the joints.", meta: "30 sec" },
      { name: "Slow bodyweight squats", detail: "15 controlled squats. Push through heels, chest tall.", meta: "45 sec" },
      { name: "Push-ups", detail: "10 reps — on toes or knees, or hands on the counter. Keep a straight line.", meta: "30 sec" },
      { name: "Tai-chi flow", detail: "'Cloud hands' — slow weight shifts side to side, arms floating, 5 deep breaths. Calm + balance.", meta: "60 sec" },
      { name: "Posture reset", detail: "10 wall angels, 30s doorway chest stretch, then stand tall with a gentle chin tuck.", meta: "60 sec" }
    ]
  }
};
