/* ===== Toned in 12 — app logic (vanilla JS + localStorage) ===== */
(function(){
  "use strict";
  const KEY = "tonedin12_v1";
  const $ = (s,el=document)=>el.querySelector(s);
  const el = (s,c=document)=>c.querySelector(s);
  const app = document.getElementById("view");
  const WEEKDAYS = ["Sun","Mon","Tue","Wed","Thu","Fri","Sat"];

  /* ---------- state ---------- */
  function defaults(){
    return {
      targets: {...PLAN.targets},
      profile: {...PLAN.profile},
      days: {},           // "YYYY-MM-DD": { morningDone, morningSteps:[], workoutDone, items:[], weight, waist, bf, notes }
      tab: "home"
    };
  }
  let state = load();

  function load(){
    try{
      const raw = localStorage.getItem(KEY);
      if(!raw) return defaults();
      const s = JSON.parse(raw);
      s.targets = {...PLAN.targets, ...(s.targets||{})};
      s.profile = {...PLAN.profile, ...(s.profile||{})};
      s.days = s.days||{};
      return s;
    }catch(e){ console.warn("load failed",e); return defaults(); }
  }
  function save(){ localStorage.setItem(KEY, JSON.stringify(state)); }

  /* ---------- dates ---------- */
  const pad=n=>String(n).padStart(2,"0");
  function fmt(d){ return `${d.getFullYear()}-${pad(d.getMonth()+1)}-${pad(d.getDate())}`; }
  function parse(s){ return new Date(s+"T00:00:00"); }
  function todayStr(){ return fmt(new Date()); }
  function addDays(dstr,n){ const d=parse(dstr); d.setDate(d.getDate()+n); return fmt(d); }
  function daysBetween(a,b){ return Math.round((parse(b)-parse(a))/86400000); }
  function weekdayOf(dstr){ return WEEKDAYS[parse(dstr).getDay()]; }
  function scheduleFor(dstr){ const wd=weekdayOf(dstr); return PLAN.workouts.week.find(w=>w.day===wd); }

  /* ---------- day helpers ---------- */
  function day(dstr){
    if(!state.days[dstr]) state.days[dstr]={ morningDone:false, morningSteps:[], workoutDone:false, items:[] };
    const d=state.days[dstr];
    d.items = d.items||[]; d.morningSteps=d.morningSteps||[];
    return d;
  }
  function totals(dstr){
    const d = state.days[dstr]; const t={kcal:0,p:0,c:0,f:0};
    if(d&&d.items) d.items.forEach(i=>{ t.kcal+=+i.kcal||0; t.p+=+i.p||0; t.c+=+i.c||0; t.f+=+i.f||0; });
    return t;
  }
  function onTrack(dstr){
    const d = state.days[dstr]; if(!d) return false;
    const t = state.targets, tot = totals(dstr);
    const logged = tot.kcal>0;
    const sched = scheduleFor(dstr);
    let score=0;
    if(d.morningDone) score++;
    if(tot.p >= t.protein*0.9) score++;
    if(logged && tot.kcal <= t.calories+75) score++;
    if(d.workoutDone || (sched && sched.type==="rest")) score++;
    return score>=3;
  }
  function streak(){
    let s=0; let cur=todayStr();
    if(!onTrack(cur)) cur=addDays(cur,-1);
    while(onTrack(cur)){ s++; cur=addDays(cur,-1); if(s>400) break; }
    return s;
  }
  function currentWeight(){
    const ws = Object.keys(state.days).filter(k=>state.days[k].weight).sort();
    return ws.length ? +state.days[ws[ws.length-1]].weight : state.profile.startWeight;
  }
  function perfectDay(dstr){
    const d=state.days[dstr]; if(!d) return false;
    const tot=totals(dstr), t=state.targets, sched=scheduleFor(dstr);
    return d.morningDone && (d.workoutDone||(sched&&sched.type==="rest")) && tot.kcal>0 && tot.p>=t.protein*0.9;
  }
  function dayOfYear(dstr){ const d=parse(dstr); return Math.floor((d - parse(d.getFullYear()+"-01-01"))/86400000); }
  function todayQuote(){ const q=PLAN.motivation.quotes; return q[dayOfYear(todayStr())%q.length]; }
  function milestoneBadges(){
    const s=streak(); const ms=PLAN.motivation.milestones;
    const earned=ms.filter(m=>s>=m.days);
    const next=ms.find(m=>s<m.days);
    return {earned, next, s};
  }

  /* ---------- small ui ---------- */
  function toast(msg){
    let t=$(".toast"); if(!t){ t=document.createElement("div"); t.className="toast"; document.body.appendChild(t); }
    t.textContent=msg; t.classList.add("show"); clearTimeout(t._h); t._h=setTimeout(()=>t.classList.remove("show"),1600);
  }
  function ring(val, col, label, sub){
    const v=Math.max(0,Math.min(100,Math.round(val)));
    return `<div class="ring" style="--val:${v};--col:${col}">
      <div class="dial"><b>${v}%</b></div>
      <div class="rlbl">${label}</div><div class="rsub">${sub||""}</div></div>`;
  }

  /* ---------- render router ---------- */
  const views = { home:renderHome, meals:renderMeals, train:renderTrain, move:renderMove, progress:renderProgress };
  function render(){
    app.innerHTML = views[state.tab]();
    wire();
    document.querySelectorAll("nav.tabs button").forEach(b=>b.classList.toggle("active", b.dataset.tab===state.tab));
    window.scrollTo(0,0);
  }
  function go(tab){ state.tab=tab; save(); render(); }

  /* ---------- HOME ---------- */
  function renderHome(){
    const today=todayStr(), d=day(today), t=state.targets, tot=totals(today);
    const toWed=daysBetween(today, state.profile.weddingDate);
    const toEnd=daysBetween(today, state.profile.endDate);
    const wk=Math.max(0,Math.floor(daysBetween(state.profile.startDate,today)/7))+1;
    const cw=currentWeight(), lost=(state.profile.startWeight-cw);
    const goalDrop=state.profile.startWeight-state.profile.targetWeight;
    const wpct=(lost/goalDrop)*100;
    const sched=scheduleFor(today);
    const st=streak();
    const {earned,next}=milestoneBadges();
    const pd=perfectDay(today);

    // chain of last 14 days
    let chain="";
    for(let i=13;i>=0;i--){ const ds=addDays(today,-i); chain+=`<i class="${onTrack(ds)?"on":""} ${ds===today?"today":""}"></i>`; }
    const badgeRow = earned.length ? `<div class="badges">${earned.map(m=>`<span class="badge" title="${m.label}">${m.badge}</span>`).join("")}</div>` : "";
    const nextLine = next ? `<div class="barrow" style="margin-top:10px"><span>Next: ${next.badge} ${next.label}</span><span>${st}/${next.days}</span></div><div class="bar"><span style="width:${Math.min(100,(st/next.days)*100)}%"></span></div>` : `<p class="help" style="margin-top:8px">🏆 Every milestone unlocked. Legend.</p>`;

    const proteinPct=(tot.p/t.protein)*100, calPct=(tot.kcal/t.calories)*100;
    const workoutsThisWeek=countWorkoutsThisWeek();
    const hasWeightThisWeek=weighedThisWeek();

    return `
    <div class="wrap">
      <div class="hero-line">Week ${wk} of 12 · ${phaseLabel(toWed)}</div>
      <h1>Let's stay on track 💪</h1>
      <p class="quote">“${todayQuote()}”</p>

      <div class="tiles" style="margin-top:12px">
        <div class="tile warm"><div class="big">${toWed>=0?toWed:"—"}</div><div class="lbl">days to the wedding</div></div>
        <div class="tile accent"><div class="big">${toEnd>=0?toEnd:"0"}</div><div class="lbl">days to 12-wk finish</div></div>
      </div>

      ${pd?`<div class="perfect">🎉 Perfect day — every box ticked. This is exactly how it's done.</div>`:""}

      <div class="card">
        <div class="streak">
          <div class="flame">🔥</div>
          <div><div class="n">${st} day${st===1?"":"s"}</div><small>on-track streak — don't break the chain</small></div>
        </div>
        <div class="chain">${chain}</div>
        ${badgeRow}
        ${nextLine}
      </div>

      <div class="card">
        <div class="section-title" style="margin-top:0"><h2>Today's rings</h2><small>${today}</small></div>
        <div class="rings">
          ${ring(proteinPct,"var(--accent)","Protein",`${Math.round(tot.p)} / ${t.protein}g`)}
          ${ring(calPct,"var(--accent-2)","Calories",`${Math.round(tot.kcal)} / ${t.calories}`)}
          ${ring(d.morningDone?100:0,"var(--warm)","Morning","movement")}
          ${ring(d.workoutDone||(sched&&sched.type==="rest")?100:0,"#b197fc",(sched&&sched.type==="rest")?"Rest day":"Workout",(sched&&sched.type==="rest")?"recovery":"training")}
        </div>
      </div>

      <div class="card">
        <h2>Today's checklist</h2>
        <div class="check ${d.morningDone?"done":""}" data-act="toggleMorning">
          <div class="box">✓</div><div class="txt"><b>Morning movement</b><small>5-min coffee-brew routine</small></div>
          <span class="pill">Move ›</span>
        </div>
        <div class="check ${d.workoutDone?"done":""}" data-act="toggleWorkout">
          <div class="box">✓</div><div class="txt"><b>${sched?sched.focus:"Workout"}</b><small>${sched?sched.detail:""}</small></div>
          <span class="pill ${sched?sched.type:""}">${sched?sched.type:""}</span>
        </div>
        <div class="check ${tot.kcal>0?"done":""}" data-act="goMealsLog">
          <div class="box">✓</div><div class="txt"><b>Log your food</b><small>${tot.kcal>0?`${Math.round(tot.kcal)} kcal · ${Math.round(tot.p)}g protein so far`:"Nothing logged yet"}</small></div>
          <span class="pill">Add ›</span>
        </div>
        <div class="check ${hasWeightThisWeek?"done":""}" data-act="goWeigh">
          <div class="box">✓</div><div class="txt"><b>Weekly weigh-in</b><small>${hasWeightThisWeek?"Done this week":"Log weight + waist"}</small></div>
          <span class="pill">Log ›</span>
        </div>
      </div>

      <div class="card">
        <div class="section-title" style="margin-top:0"><h2>Quick add food</h2><small>tap a meal</small></div>
        <div class="chips" id="quickMeals">${quickMealChips()}</div>
        <div class="btnrow"><button class="btn sec" data-act="customFood">+ Custom entry</button></div>
        <div id="todayItems">${todayItemsList(today)}</div>
      </div>

      <div class="card">
        <div class="section-title" style="margin-top:0"><h2>Weight trend</h2><small>${cw.toFixed(1)} kg · goal ${state.profile.targetWeight}</small></div>
        ${sparkline()}
        <div class="barrow"><span>${lost>=0?"Lost":"Gained"} ${Math.abs(lost).toFixed(1)} kg</span><span>${Math.max(0,Math.round(wpct))}% to goal</span></div>
        <div class="bar"><span style="width:${Math.max(0,Math.min(100,wpct))}%"></span></div>
      </div>

      <div class="card tight">
        <div class="kv"><span>Workouts this week</span><b>${workoutsThisWeek} / ${state.targets.trainingDays}</b></div>
        <div class="kv"><span>Muscle to protect (SMM)</span><b>${state.profile.muscleMass} kg</b></div>
        <div class="kv"><span>Waist-hip start → goal</span><b>0.91 → &lt;0.85</b></div>
      </div>
    </div>`;
  }
  function phaseLabel(toWed){
    if(toWed>14) return "Build phase — lock the routine";
    if(toWed>0) return "Wedding sharpening 🎉";
    return "Post-wedding — keep the momentum";
  }
  function quickMealChips(){
    const out=[];
    PLAN.meals.slots.forEach(s=>{ const def=s.options.find(o=>o.default)||s.options[0];
      out.push(`<button class="chip" data-act="logMeal" data-meal='${encodeURIComponent(JSON.stringify(def))}'>+ ${def.name} <small>(${def.p}g P)</small></button>`);
    });
    return out.join("");
  }
  function todayItemsList(dstr){
    const d=state.days[dstr]; if(!d||!d.items.length) return "";
    return `<div style="margin-top:12px">`+d.items.map((it,idx)=>
      `<div class="kv"><span>${it.name} <small>${it.kcal}kcal · ${it.p}P</small></span><button class="pill" data-act="rmItem" data-i="${idx}">remove</button></div>`
    ).join("")+`</div>`;
  }
  function countWorkoutsThisWeek(){
    const {mon}=weekBounds(todayStr()); let n=0;
    for(let i=0;i<7;i++){ const ds=addDays(mon,i); const d=state.days[ds]; if(d&&d.workoutDone) n++; }
    return n;
  }
  function weighedThisWeek(){
    const {mon}=weekBounds(todayStr());
    for(let i=0;i<7;i++){ const ds=addDays(mon,i); const d=state.days[ds]; if(d&&d.weight) return true; }
    return false;
  }
  function weekBounds(dstr){ // Monday-start week
    const d=parse(dstr); const dow=(d.getDay()+6)%7; return { mon:addDays(dstr,-dow) };
  }

  /* ---------- sparkline ---------- */
  function sparkline(){
    const pts=Object.keys(state.days).filter(k=>state.days[k].weight).sort()
      .map(k=>({x:k,y:+state.days[k].weight}));
    // seed with start
    pts.unshift({x:state.profile.startDate,y:state.profile.startWeight});
    const uniq=[]; const seen=new Set();
    pts.forEach(p=>{ if(!seen.has(p.x)){seen.add(p.x);uniq.push(p);} });
    const ys=uniq.map(p=>p.y).concat([state.profile.targetWeight]);
    const min=Math.min(...ys)-0.5, max=Math.max(...ys)+0.5, W=100, H=70, pad=6;
    const n=uniq.length;
    const X=i=> n<=1?0: (i/(n-1))*(W-pad*2)+pad;
    const Y=v=> H-pad-((v-min)/(max-min))*(H-pad*2);
    let dpath=""; uniq.forEach((p,i)=>{ dpath+=(i?"L":"M")+X(i).toFixed(1)+" "+Y(p.y).toFixed(1)+" "; });
    const area=dpath+`L ${X(n-1).toFixed(1)} ${H} L ${X(0).toFixed(1)} ${H} Z`;
    const gy=Y(state.profile.targetWeight).toFixed(1);
    const last=uniq[n-1];
    return `<svg class="spark" viewBox="0 0 ${W} ${H}" preserveAspectRatio="none">
      <defs><linearGradient id="g" x1="0" x2="0" y1="0" y2="1">
        <stop offset="0" stop-color="var(--accent)"/><stop offset="1" stop-color="var(--accent)" stop-opacity="0"/></linearGradient></defs>
      <path class="area" d="${area}"/>
      <line class="goal" x1="0" y1="${gy}" x2="${W}" y2="${gy}"/>
      <path d="${dpath}"/>
      <circle cx="${X(n-1).toFixed(1)}" cy="${Y(last.y).toFixed(1)}" r="2.6"/>
    </svg>`;
  }

  /* ---------- MEALS ---------- */
  function renderMeals(){
    const t=state.targets;
    let slots=PLAN.meals.slots.map(s=>`
      <div class="slotlbl">${s.slot} · <span class="muted">${s.target}</span></div>
      ${s.options.map(o=>`
        <div class="item ${o.default?"def":""}">
          <h3>${o.name} ${o.default?'<span class="tag">repeat</span>':''}</h3>
          <small>${o.detail}</small>
          <div class="macros"><span><b>${o.kcal}</b> kcal</span><span><b>${o.p}</b>g P</span><span><b>${o.c}</b>g C</span><span><b>${o.f}</b>g F</span>
            <button class="pill" data-meal='${encodeURIComponent(JSON.stringify(o))}' data-act="logMeal">+ log today</button></div>
        </div>`).join("")}`).join("");

    const prep=PLAN.meals.prep;
    return `<div class="wrap">
      <h1>Nutrition</h1>
      <p class="muted">${PLAN.meals.note}</p>
      <div class="card tight">
        <div class="kv"><span>Daily calories</span><b>${t.calories} kcal</b></div>
        <div class="kv"><span>Protein</span><b>${t.protein} g</b></div>
        <div class="kv"><span>Carbs</span><b>${t.carbs} g</b></div>
        <div class="kv"><span>Fat</span><b>${t.fat} g</b></div>
        <div class="kv"><span>Steps</span><b>${t.steps.toLocaleString()}/day</b></div>
      </div>

      <div class="section-title"><h2>The repeatable day</h2></div>
      <div class="card">${slots}</div>

      <div class="section-title"><h2>${prep.title}</h2></div>
      <div class="card">
        ${prep.sessions.map(s=>`<details open><summary>${s.day}</summary><div class="body"><ul style="margin:0;padding-left:18px">${s.tasks.map(x=>`<li>${x}</li>`).join("")}</ul></div></details>`).join("")}
        <details><summary>🛒 Shopping staples</summary><div class="body"><div class="chips">${prep.staples.map(s=>`<span class="chip">${s}</span>`).join("")}</div></div></details>
      </div>
      <div class="help card">💡 <b>Protein is the priority.</b> Hit ${t.protein}g every day and keep calories near ${t.calories} — that's what keeps your ${state.profile.muscleMass}kg of muscle while the belly fat comes off.</div>
    </div>`;
  }

  /* ---------- TRAIN ---------- */
  function renderTrain(){
    const {mon}=weekBounds(todayStr());
    const rows=PLAN.workouts.week.map((w,i)=>{
      const ds=addDays(mon,i); const d=state.days[ds]; const isToday=ds===todayStr();
      const done=d&&d.workoutDone; const rest=w.type==="rest";
      return `<div class="item ${isToday?"def":""}">
        <h3>${w.day} · ${w.focus} ${isToday?'<span class="tag">today</span>':''}</h3>
        <small>${w.detail}</small>
        <div class="macros">
          <span class="pill ${w.type}">${w.type}</span>
          ${rest?'<span class="muted">recovery — no logging needed</span>':
            `<button class="pill" data-act="toggleWorkoutDate" data-d="${ds}">${done?"✓ done":"mark done"}</button>`}
        </div>
      </div>`;
    }).join("");
    return `<div class="wrap">
      <h1>Training week</h1>
      <p class="muted">${PLAN.workouts.note}</p>
      <div class="btnrow"><a class="btn" href="${PLAN.workouts.shreddyUrl}" target="_blank" rel="noopener">Open Shreddy ↗</a></div>
      <div class="card">${rows}</div>
      <div class="card tight">
        <div class="kv"><span>This week</span><b>${countWorkoutsThisWeek()} / ${state.targets.trainingDays} done</b></div>
        <div class="kv"><span>Goal</span><b>Keep muscle, lose fat</b></div>
      </div>
      <div class="help card">Strength ${state.targets.trainingDays}× a week + hitting ~${state.targets.steps.toLocaleString()} steps daily is the combination that gets you toned and trims the waistline — cardio alone would risk your muscle.</div>
    </div>`;
  }

  /* ---------- MOVE (morning) ---------- */
  function renderMove(){
    const today=todayStr(), d=day(today);
    d.morningBonus = d.morningBonus||[];
    const doneCount=PLAN.morning.steps.filter((_,i)=>d.morningSteps[i]).length;
    const total=PLAN.morning.steps.length;
    const steps=PLAN.morning.steps.map((s,i)=>{
      const on=d.morningSteps[i];
      return `<div class="check ${on?"done":""}" data-act="toggleStep" data-i="${i}">
        <div class="box">✓</div><div class="txt"><b>${i+1}. ${s.name}</b><small>${s.detail}</small></div>
        <span class="pill">${s.meta}</span></div>`;
    }).join("");
    const bonus=PLAN.morning.bonus.steps.map((s,i)=>{
      const on=d.morningBonus[i];
      return `<div class="check ${on?"done":""}" data-act="toggleBonus" data-i="${i}">
        <div class="box">✓</div><div class="txt"><b>${s.name}</b><small>${s.detail}</small></div></div>`;
    }).join("");
    const allDone=PLAN.morning.steps.every((_,i)=>d.morningSteps[i]);
    return `<div class="wrap">
      <h1>${PLAN.morning.title} ☕</h1>
      <p class="muted">${PLAN.morning.subtitle}</p>
      <div class="barrow"><span>Flow progress</span><span>${doneCount}/${total}</span></div>
      <div class="bar"><span style="width:${(doneCount/total)*100}%"></span></div>
      <div class="card">${steps}</div>
      <button class="btn ${d.morningDone?"sec":""}" data-act="completeMorning">
        ${d.morningDone?"✓ Morning movement done — nice ☀️":"Mark morning movement complete"}</button>
      ${!d.morningDone&&allDone?'<p class="help" style="margin-top:8px">All steps ticked — tap above to log it 👆</p>':""}
      <details style="margin-top:14px"><summary>➕ ${PLAN.morning.bonus.title}</summary>
        <div class="body"><p class="help" style="margin-top:0">${PLAN.morning.bonus.subtitle}</p>${bonus}</div></details>
      <div class="help card" style="margin-top:16px">Same few minutes, every day. This is the keystone habit — flow through it before you even sit down and the rest of the day tends to follow.</div>
    </div>`;
  }

  /* ---------- PROGRESS ---------- */
  function renderProgress(){
    const today=todayStr(), d=day(today), p=state.profile;
    const cw=currentWeight();
    const rows=Object.keys(state.days).filter(k=>state.days[k].weight).sort().reverse().map(k=>{
      const x=state.days[k];
      return `<tr><td>${k}</td><td class="num">${(+x.weight).toFixed(1)}</td><td class="num">${x.bf?x.bf+"%":"—"}</td><td class="num">${x.waist||"—"}</td></tr>`;
    }).join("");
    return `<div class="wrap">
      <h1>Progress</h1>

      <div class="section-title" style="margin-top:6px"><h2>Weekly check-in</h2><small>${today}</small></div>
      <div class="card">
        <label class="f">Weight (kg)</label><input id="ci-w" type="number" step="0.1" inputmode="decimal" placeholder="${cw.toFixed(1)}" value="${d.weight||""}">
        <div class="grid two">
          <div><label class="f">Waist (cm, optional)</label><input id="ci-waist" type="number" step="0.1" inputmode="decimal" value="${d.waist||""}"></div>
          <div><label class="f">Body fat % (optional)</label><input id="ci-bf" type="number" step="0.1" inputmode="decimal" value="${d.bf||""}"></div>
        </div>
        <label class="f">Notes</label><input id="ci-notes" type="text" placeholder="How did the week feel?" value="${d.notes||""}">
        <div class="btnrow"><button class="btn" data-act="saveCheckin">Save check-in</button></div>
      </div>

      <div class="card">
        <div class="section-title" style="margin-top:0"><h2>Weight</h2><small>start ${p.startWeight} → goal ${p.targetWeight}</small></div>
        ${sparkline()}
      </div>

      <div class="card tight">
        <div class="kv"><span>Start (02 Aug)</span><b>${p.startWeight} kg · ${p.startBodyFat}%</b></div>
        <div class="kv"><span>Now</span><b>${cw.toFixed(1)} kg</b></div>
        <div class="kv"><span>Target</span><b>${p.targetWeight} kg</b></div>
        <div class="kv"><span>To go</span><b>${Math.max(0,(cw-p.targetWeight)).toFixed(1)} kg</b></div>
      </div>

      ${rows?`<div class="section-title"><h2>Weigh-in history</h2></div>
      <div class="card"><table><thead><tr><th>Date</th><th class="num">kg</th><th class="num">BF%</th><th class="num">Waist</th></tr></thead><tbody>${rows}</tbody></table></div>`:""}

      <div class="section-title"><h2>Settings</h2></div>
      <div class="card">
        <div class="grid two">
          <div><label class="f">Calories</label><input id="s-cal" type="number" value="${state.targets.calories}"></div>
          <div><label class="f">Protein (g)</label><input id="s-p" type="number" value="${state.targets.protein}"></div>
          <div><label class="f">Carbs (g)</label><input id="s-c" type="number" value="${state.targets.carbs}"></div>
          <div><label class="f">Fat (g)</label><input id="s-f" type="number" value="${state.targets.fat}"></div>
          <div><label class="f">Wedding date</label><input id="s-wed" type="date" value="${p.weddingDate}"></div>
          <div><label class="f">12-wk end date</label><input id="s-end" type="date" value="${p.endDate}"></div>
        </div>
        <div class="btnrow"><button class="btn" data-act="saveSettings">Save settings</button></div>
      </div>

      <div class="section-title"><h2>Backup</h2></div>
      <div class="card">
        <p class="help">On-device storage keeps phone &amp; desktop separate. Export here, then import on your other device to sync.</p>
        <div class="btnrow">
          <button class="btn sec" data-act="export">⬇ Export data</button>
          <button class="btn ghost" data-act="importBtn">⬆ Import</button>
        </div>
        <input id="importFile" type="file" accept="application/json" class="hide">
      </div>
      <div class="help" style="text-align:center;margin:18px 0 4px">Toned in 12 · your data stays on this device</div>
    </div>`;
  }

  /* ---------- actions ---------- */
  function addFood(meal){ const d=day(todayStr()); d.items.push({name:meal.name,kcal:+meal.kcal||0,p:+meal.p||0,c:+meal.c||0,f:+meal.f||0}); save(); }

  function wire(){
    // nav handled globally; here wire in-view actions
    app.querySelectorAll("[data-act]").forEach(node=>{
      node.addEventListener("click",e=>{
        const act=node.dataset.act;
        const t=todayStr(), d=day(t);
        if(act==="toggleMorning"){ d.morningDone=!d.morningDone; save(); render(); }
        else if(act==="toggleWorkout"){ d.workoutDone=!d.workoutDone; save(); toast(d.workoutDone?"Workout logged 💪":"Unmarked"); render(); }
        else if(act==="goMealsLog"){ go("meals"); }
        else if(act==="goWeigh"){ go("progress"); }
        else if(act==="customFood"){ customFood(); }
        else if(act==="rmItem"){ d.items.splice(+node.dataset.i,1); save(); render(); }
        else if(act==="logMeal"||node.dataset.meal){ const m=JSON.parse(decodeURIComponent(node.dataset.meal)); addFood(m); toast(`Added ${m.name}`); render(); }
        else if(act==="toggleWorkoutDate"){ const dd=day(node.dataset.d); dd.workoutDone=!dd.workoutDone; save(); render(); }
        else if(act==="toggleStep"){ const i=+node.dataset.i; d.morningSteps[i]=!d.morningSteps[i];
          if(PLAN.morning.steps.every((_,k)=>d.morningSteps[k])) d.morningDone=true; save(); render(); }
        else if(act==="toggleBonus"){ const i=+node.dataset.i; d.morningBonus=d.morningBonus||[]; d.morningBonus[i]=!d.morningBonus[i]; save(); render(); }
        else if(act==="completeMorning"){ d.morningDone=!d.morningDone; if(d.morningDone) PLAN.morning.steps.forEach((_,i)=>d.morningSteps[i]=true); save(); toast(d.morningDone?"Nice — morning done ☀️":""); render(); }
        else if(act==="saveCheckin"){ saveCheckin(); }
        else if(act==="saveSettings"){ saveSettings(); }
        else if(act==="export"){ exportData(); }
        else if(act==="importBtn"){ $("#importFile").click(); }
      });
    });
    const imp=$("#importFile"); if(imp) imp.addEventListener("change",importData);
  }

  function customFood(){
    const name=prompt("Food name:","Meal"); if(name===null) return;
    const kcal=+prompt("Calories:","0")||0;
    const p=+prompt("Protein (g):","0")||0;
    const c=+prompt("Carbs (g):","0")||0;
    const f=+prompt("Fat (g):","0")||0;
    addFood({name,kcal,p,c,f}); toast("Added"); render();
  }
  function saveCheckin(){
    const d=day(todayStr());
    const w=$("#ci-w").value, waist=$("#ci-waist").value, bf=$("#ci-bf").value, notes=$("#ci-notes").value;
    if(w) d.weight=+w; if(waist) d.waist=+waist; if(bf) d.bf=+bf; d.notes=notes;
    save(); toast("Check-in saved ✓"); render();
  }
  function saveSettings(){
    state.targets.calories=+$("#s-cal").value||state.targets.calories;
    state.targets.protein=+$("#s-p").value||state.targets.protein;
    state.targets.carbs=+$("#s-c").value||state.targets.carbs;
    state.targets.fat=+$("#s-f").value||state.targets.fat;
    state.profile.weddingDate=$("#s-wed").value||state.profile.weddingDate;
    state.profile.endDate=$("#s-end").value||state.profile.endDate;
    save(); toast("Settings saved ✓"); render();
  }
  function exportData(){
    const blob=new Blob([JSON.stringify(state,null,2)],{type:"application/json"});
    const url=URL.createObjectURL(blob); const a=document.createElement("a");
    a.href=url; a.download=`tonedin12-backup-${todayStr()}.json`; a.click(); URL.revokeObjectURL(url);
    toast("Exported");
  }
  function importData(e){
    const file=e.target.files[0]; if(!file) return;
    const r=new FileReader();
    r.onload=()=>{ try{ const s=JSON.parse(r.result); if(!s.days) throw 0;
      state=Object.assign(defaults(),s); state.targets={...PLAN.targets,...s.targets}; state.profile={...PLAN.profile,...s.profile};
      save(); toast("Imported ✓"); render();
    }catch(err){ toast("Import failed — bad file"); } };
    r.readAsText(file);
  }

  /* ---------- boot ---------- */
  document.querySelectorAll("nav.tabs button").forEach(b=>b.addEventListener("click",()=>go(b.dataset.tab)));
  render();

  if("serviceWorker" in navigator){ navigator.serviceWorker.register("./sw.js").catch(()=>{}); }
})();
