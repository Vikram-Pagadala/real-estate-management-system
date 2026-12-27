// Project-specific walkthrough; navigation only.
const config = {
  "brand": "EstateTrail",
  "steps": [
    [
      "Welcome to EstateTrail",
      "#overview",
      "#overview a[href=\"#clients\"]",
      "Click Register a client to jump to the sample client workflow. Nothing is submitted by the tour."
    ],
    [
      "Client requirements",
      "#clients",
      "#clientType",
      "Click Property type, then choose a sample type. Continue with location and budget; save only if you want to."
    ],
    [
      "Contact and follow-up",
      "#contacts",
      "#contactLead",
      "Click the client selector to choose a sample client for a contact interaction; no real message is sent."
    ],
    [
      "Property inventory",
      "#inventory",
      "#propertyType",
      "Click the Property type selector to choose an inventory category. Complete the sample form if you choose."
    ],
    [
      "Rule-based matching",
      "#matches",
      "#matchLead",
      "Click the client selector to see matching available properties and amenity ranking."
    ],
    [
      "Visits and feedback",
      "#visits",
      "#visitLead",
      "Click the client selector to start a sample site visit; choose property, date and time afterward."
    ],
    [
      "Lead pipeline and reminders",
      "#reminders",
      "#followLead",
      "Click the client selector in Follow-ups to choose the lead for a reminder. No real transaction occurs."
    ],
    [
      "Reports and local reset",
      "#reports",
      "#export",
      "Click Download CSV to export the sample report. This tour does not reset or change records."
    ]
  ]
};

// The walkthrough never clicks controls or submits forms.
function guidedSpotlight(doc, win) {
  const arrow=doc.createElement('span');arrow.className='apple-guide-arrow';arrow.textContent='↓';arrow.hidden=true;arrow.setAttribute('aria-hidden','true');doc.body.append(arrow);
  let target=null;
  function clear(){target?.classList.remove('apple-guide-target');target=null;arrow.hidden=true;}
  function position(){if(!target?.isConnected||!target.getBoundingClientRect)return;const r=target.getBoundingClientRect(),h=win.innerHeight||800,w=win.innerWidth||360;const shown=r.width>0&&r.height>0&&r.bottom>0&&r.top<h;arrow.hidden=!shown;if(shown){arrow.style.left=Math.max(12,Math.min(w-36,r.left+r.width/2-15))+'px';arrow.style.top=Math.max(8,r.top-38)+'px';}}
  function show(selector,scroll=true){clear();target=doc.querySelector(selector);if(!target)return;target.classList.add('apple-guide-target');if(scroll)target.scrollIntoView({block:'center',inline:'nearest',behavior:'auto'});position();}
  win.addEventListener('scroll',position,{passive:true,capture:true});win.addEventListener('resize',position);return{show,clear,focus(){target?.focus?.({preventScroll:true});position();}};
}

(() => {
  'use strict';
  const key = config.brand.toLowerCase().replace(/[^a-z0-9]+/g, '-') + '-tour-dismissed-v1';
  let step = 0, active = false, priorFocus = null, target = null;
  const el = id => document.getElementById(id);
  const panel = document.createElement('section');
  panel.className = 'site-tour'; panel.id = 'site-tour-panel'; panel.hidden = true;
  panel.setAttribute('role', 'region'); panel.setAttribute('aria-labelledby', 'site-tour-heading');
  panel.innerHTML = '<div class="site-tour-top"><span id="site-tour-progress"></span><button type="button" id="site-tour-close" class="site-tour-close" aria-label="Close walkthrough">×</button></div><h2 tabindex="-1" id="site-tour-heading"></h2><p id="site-tour-text" aria-live="polite"></p><div class="site-tour-actions"><button type="button" id="site-tour-skip">Skip tour</button><button type="button" id="site-tour-focus">Focus highlighted control</button><button type="button" id="site-tour-prev">Back</button><button type="button" class="site-tour-primary" id="site-tour-next">Next</button></div>';
  document.body.append(panel);
  const opener=el('site-tour-open'); const spotlight=guidedSpotlight(document,window);
  opener.setAttribute('aria-controls', panel.id); opener.setAttribute('aria-expanded', 'false');
  function highlight() {
    spotlight.clear(); target=null;
    if(!active)return;
    const current=config.steps[step];
    if(location.hash!==current[1] && !(step===0&&!location.hash))return;
    target=document.querySelector(current[2]);
    if(target)spotlight.show(current[2],false);
  }
  function navigate() {
    const current=config.steps[step];
    if(location.hash!==current[1])location.hash=current[1];
    // Allow the page’s own route handler to render the destination first.
    setTimeout(()=>{if(!active||config.steps[step]!==current)return;highlight();spotlight.show(current[2],true);},50);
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
    showStep(true);
  }
  function close() {
    if(!active)return;
    const hadFocus=panel.contains(document.activeElement);
    active=false;panel.hidden=true;document.body.classList.remove('site-tour-active');opener.setAttribute('aria-expanded','false');
    spotlight.clear();
    try{localStorage.setItem(key,'1');}catch{}
    if(hadFocus){const destination=priorFocus?.isConnected&&priorFocus!==document.body?priorFocus:opener;destination.focus({preventScroll:true});}
  }
  opener.addEventListener('click',()=>{if(active)close();else open(true);});
  el('site-tour-close').addEventListener('click',close);el('site-tour-skip').addEventListener('click',close);
  el('site-tour-focus').addEventListener('click',()=>spotlight.focus());
  el('site-tour-prev').addEventListener('click',()=>{if(step>0){step--;showStep(true);}});
  el('site-tour-next').addEventListener('click',()=>{if(step===config.steps.length-1)close();else{step++;showStep(true);}});
  panel.addEventListener('keydown',e=>{if(e.key==='Escape'){e.preventDefault();close();}});
  window.addEventListener('hashchange',()=>setTimeout(highlight,50));
  let dismissed=false;try{dismissed=localStorage.getItem(key)==='1';}catch{}
  if(!dismissed&&!document.body.hasAttribute?.('data-workspace-locked'))open(false);
  window.addEventListener('workspace:entered',()=>{let seen=false;try{seen=localStorage.getItem(key)==='1';}catch{}if(!seen)open(false);});
})();
