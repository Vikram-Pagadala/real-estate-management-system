// Project-specific walkthrough; navigation only.
const config = {
  "brand": "EstateTrail",
  "steps": [
    [
      "Welcome to EstateTrail",
      "#overview",
      "#overview .sectionhead",
      "Start with the dashboard and ten workflows. The workspace uses sample clients, properties and rates; no real appointments, transactions or external messaging occur. The tour never changes records."
    ],
    [
      "Client requirements",
      "#clients",
      "#clients .sectionhead",
      "Add a demo client with property type, location, maximum budget, bedrooms and amenity preferences. Edit or remove sample clients in the adjacent register."
    ],
    [
      "Contact and follow-up",
      "#contacts",
      "#contacts .sectionhead",
      "Log a predefined sample contact interaction for a selected client. Set or clear a follow-up date in Follow-ups to see due, overdue and upcoming tasks. No calls or messages are sent."
    ],
    [
      "Property inventory",
      "#inventory",
      "#inventory .sectionhead",
      "Add a sample property or filter inventory by type and availability. Change a property status using its selector to keep matching up to date."
    ],
    [
      "Rule-based matching",
      "#matches",
      "#matches .sectionhead",
      "Choose a sample client. Eligible available properties satisfy type, location, budget and minimum bedrooms, then rank by amenity match percentage."
    ],
    [
      "Visits and feedback",
      "#visits",
      "#visits .sectionhead",
      "Schedule a sample client/property visit, avoiding exact-time conflicts. Update attendance after the day arrives; review Feedback to record liked/disliked preferences and predefined reasons."
    ],
    [
      "Lead pipeline and reminders",
      "#pipeline",
      "#pipeline .sectionhead",
      "Change a client’s stage using its selector. Follow-ups shows dates to review; closed leads are excluded. No stage represents a completed real transaction."
    ],
    [
      "Reports and local reset",
      "#reports",
      "#reports .sectionhead",
      "Filter by stage, download the generated CSV and expand activity history. Use Reset demo to restore the sample workspace."
    ]
  ]
};

(() => {
  'use strict';
  const key = config.brand.toLowerCase().replace(/[^a-z0-9]+/g, '-') + '-tour-dismissed-v1';
  let step = 0, active = false, priorFocus = null, target = null;
  const el = id => document.getElementById(id);
  const panel = document.createElement('section');
  panel.className = 'site-tour'; panel.id = 'site-tour-panel'; panel.hidden = true;
  panel.setAttribute('role', 'region'); panel.setAttribute('aria-labelledby', 'site-tour-heading');
  panel.innerHTML = '<div class="site-tour-top"><span id="site-tour-progress"></span><button type="button" id="site-tour-close" class="site-tour-close" aria-label="Close walkthrough">×</button></div><h2 tabindex="-1" id="site-tour-heading"></h2><p id="site-tour-text" aria-live="polite"></p><div class="site-tour-actions"><button type="button" id="site-tour-skip">Skip tour</button><button type="button" id="site-tour-prev">Back</button><button type="button" class="site-tour-primary" id="site-tour-next">Next</button></div>';
  document.body.append(panel);
  const opener=el('site-tour-open');
  opener.setAttribute('aria-controls', panel.id); opener.setAttribute('aria-expanded', 'false');
  function highlight() {
    if(target)target.classList.remove('site-tour-target');
    target=null;
    if(!active)return;
    const current=config.steps[step];
    if(location.hash!==current[1] && !(step===0&&!location.hash))return;
    target=document.querySelector(current[2]);
    if(target)target.classList.add('site-tour-target');
  }
  function navigate() {
    const current=config.steps[step];
    if(location.hash!==current[1])location.hash=current[1];
    // Allow the page’s own route handler to render the destination first.
    setTimeout(()=>{if(!active||config.steps[step]!==current)return;highlight();target?.scrollIntoView({block:'start',behavior:'auto'});},50);
  }
  function showStep(move) {
    const current=config.steps[step];
    el('site-tour-progress').textContent='EXPLORE · STEP '+(step+1)+' OF '+config.steps.length;
    el('site-tour-heading').textContent=current[0];
    el('site-tour-text').textContent=current[3];
    el('site-tour-prev').disabled=step===0;
    el('site-tour-next').textContent=step===config.steps.length-1?'Finish':'Next →';
    if(move)navigate();else highlight();
    el('site-tour-heading').focus({preventScroll:true});
  }
  function open(move=false) {
    if(active)return;
    priorFocus=document.activeElement;step=0;active=true;panel.hidden=false;
    document.body.classList.add('site-tour-active');opener.setAttribute('aria-expanded','true');
    showStep(move);
  }
  function close() {
    if(!active)return;
    const hadFocus=panel.contains(document.activeElement);
    active=false;panel.hidden=true;document.body.classList.remove('site-tour-active');opener.setAttribute('aria-expanded','false');
    if(target)target.classList.remove('site-tour-target');
    try{localStorage.setItem(key,'1');}catch{}
    if(hadFocus){const destination=priorFocus?.isConnected&&priorFocus!==document.body?priorFocus:opener;destination.focus({preventScroll:true});}
  }
  opener.addEventListener('click',()=>{if(active)close();else open(true);});
  el('site-tour-close').addEventListener('click',close);el('site-tour-skip').addEventListener('click',close);
  el('site-tour-prev').addEventListener('click',()=>{if(step>0){step--;showStep(true);}});
  el('site-tour-next').addEventListener('click',()=>{if(step===config.steps.length-1)close();else{step++;showStep(true);}});
  panel.addEventListener('keydown',e=>{if(e.key==='Escape'){e.preventDefault();close();}});
  window.addEventListener('hashchange',()=>setTimeout(highlight,50));
  let dismissed=false;try{dismissed=localStorage.getItem(key)==='1';}catch{}
  if(!dismissed&&!document.body.hasAttribute?.('data-workspace-locked'))open(false);
  window.addEventListener('workspace:entered',()=>{let seen=false;try{seen=localStorage.getItem(key)==='1';}catch{}if(!seen)open(false);});
})();
