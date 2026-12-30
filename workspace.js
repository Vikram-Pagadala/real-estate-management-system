/* Public, browser-local example workspace. Never use this as authentication. */
(function(root){
  'use strict';
  const dateText=(d)=>[d.getFullYear(),String(d.getMonth()+1).padStart(2,'0'),String(d.getDate()).padStart(2,'0')].join('-');
  function validDate(value){ const m=/^(\d{4})-(\d{2})-(\d{2})$/.exec(value); if(!m)return false;const d=new Date(+m[1],+m[2]-1,+m[3]);return dateText(d)===value; }
  function loginMatches(email,password,brand){return String(email).trim().toLowerCase()==='admin@'+brand+'.com'&&password==='Admin#9999';}
  function addAppointment(rows,entry,config,today){
    if(!config.services.includes(entry.service)||!config.locations.includes(entry.location)||!validDate(entry.date)||entry.date<today||!/^([01]\d|2[0-3]):[0-5]\d$/.test(entry.time))throw Error('Please choose a service, location and valid future appointment time.');
    if(rows.some(r=>r.status==='Scheduled'&&r.location===entry.location&&r.date===entry.date&&r.time===entry.time))throw Error('That location already has an appointment at the selected time.');
    return [...rows,{id:Math.max(0,...rows.map(r=>r.id))+1,service:entry.service,location:entry.location,date:entry.date,time:entry.time,status:'Scheduled'}];
  }
  function updateAppointment(rows,id,status,today){
    const row=rows.find(r=>r.id===id);
    if(!row||row.status!=='Scheduled'||!['Completed','Cancelled'].includes(status)||status==='Completed'&&row.date>today)throw Error('That status change is unavailable.');
    return rows.map(r=>r.id===id?{...r,status}:r);
  }
  function sampleAppointments(cfg,now=new Date()){
    const d=new Date(now);d.setDate(d.getDate()+1);
    return [{id:1,service:cfg.services[0],location:cfg.locations[0],date:dateText(d),time:'10:30',status:'Scheduled'},{id:2,service:cfg.services[1],location:cfg.locations[1],date:dateText(now),time:'14:00',status:'Scheduled'}];
  }
  function validateStored(data,cfg){
    return Array.isArray(data)&&data.every(r=>Number.isSafeInteger(r.id)&&r.id>0&&cfg.services.includes(r.service)&&cfg.locations.includes(r.location)&&validDate(r.date)&&/^([01]\d|2[0-3]):[0-5]\d$/.test(r.time)&&['Scheduled','Completed','Cancelled'].includes(r.status))&&new Set(data.map(r=>r.id)).size===data.length;
  }
  const API={dateText,validDate,loginMatches,addAppointment,updateAppointment,sampleAppointments,validateStored};
  if(typeof module==='object'&&module.exports)module.exports=API;
  if(!root.document)return;
  const d=root.document,$=id=>d.getElementById(id),home=$('workspace-home'),body=d.body;
  if(!home)return;
  const cfg=JSON.parse($('workspace-config').textContent);
  const sessionKey=cfg.slug+'-public-access-v1',recordKey=cfg.slug+'-appointments-v1';
  const session=()=>{try{return root.sessionStorage.getItem(sessionKey)==='open';}catch{return false;}};
  let rows=sampleAppointments(cfg);try{const saved=JSON.parse(root.localStorage.getItem(recordKey));if(validateStored(saved,cfg))rows=saved;}catch{}
  const el=(tag,text,cls)=>{const result=d.createElement(tag);if(text!==undefined)result.textContent=text;if(cls)result.className=cls;return result;};
  function showWorkspace(open,focus){
    body.toggleAttribute('data-workspace-locked',!open);
    home.hidden=open;
    if(open){if(focus){root.scrollTo(0,0);$('main').setAttribute('tabindex','-1');$('main').focus({preventScroll:true});}root.dispatchEvent(new Event('workspace:entered'));}
    else{if(focus){root.scrollTo(0,0);$('workspace-email').focus();}}
  }
  $('workspace-fill').addEventListener('click',()=>{$('workspace-email').value='admin@'+cfg.slug+'.com';$('workspace-password').value='Admin#9999';$('workspace-enter').focus();});
  $('workspace-login').addEventListener('submit',e=>{
    e.preventDefault();const err=$('workspace-login-error');
    if(!loginMatches($('workspace-email').value,$('workspace-password').value,cfg.slug)){err.textContent='Use the shared account shown below.';err.hidden=false;return;}
    err.hidden=true;$('workspace-password').value='';try{root.sessionStorage.setItem(sessionKey,'open');}catch{}
    showWorkspace(true,true);
  });
  $('workspace-exit').addEventListener('click',()=>{
    try{root.sessionStorage.removeItem(sessionKey);}catch{}
    const guide=$('welcome-guide');if(guide?.open)guide.close();
    if($('site-tour-open')?.getAttribute('aria-expanded')==='true')$('site-tour-open').click();
    const dialog=$('dialog');if(dialog?.open)dialog.close();
    history.replaceState(null,'',location.pathname+location.search);root.dispatchEvent(new Event('hashchange'));$('workspace-login').reset();showWorkspace(false,true);
  });
  const target=$('workspace-schedule');
  function notify(message){$('workspace-status').textContent=message;}
  function setOptions(id,options){const select=$(id);for(const val of options){const opt=el('option',val);opt.value=val;select.append(opt);}}
  setOptions('workspace-service',cfg.services);setOptions('workspace-location',cfg.locations);
  $('workspace-day').min=dateText(new Date());$('workspace-day').value=dateText(new Date());
  function save(){try{root.localStorage.setItem(recordKey,JSON.stringify(rows));return true;}catch{return false;}}
  function render(){
    const list=$('workspace-list');list.replaceChildren();
    $('workspace-count').textContent=rows.filter(r=>r.status==='Scheduled').length+' scheduled';
    for(const row of [...rows].sort((a,b)=>(a.date+a.time).localeCompare(b.date+b.time))){
      const item=el('li',undefined,'ws-entry'),info=el('div',undefined,'ws-entry-info');info.append(el('strong',row.service),el('span',row.location+' · '+row.date+' · '+row.time),el('small',row.status,'ws-status-pill'));item.append(info);
      if(row.status==='Scheduled'){
        const group=el('div',undefined,'ws-entry-actions');
        for(const status of ['Completed','Cancelled']){const b=el('button',status==='Completed'?'Complete':'Cancel','ws-outline');b.type='button';b.disabled=status==='Completed'&&row.date>dateText(new Date());b.setAttribute('aria-label',b.textContent+' '+row.service+' '+row.location+' '+row.date+' '+row.time);b.addEventListener('click',()=>{try{rows=updateAppointment(rows,row.id,status,dateText(new Date()));notify(save()?'Appointment '+status.toLowerCase()+'.':'Updated for this session only.');render();}catch(err){notify(err.message);}});group.append(b);}item.append(group);
      }list.append(item);
    }
  }
  $('workspace-appointment').addEventListener('submit',e=>{
    e.preventDefault();try{rows=addAppointment(rows,{service:$('workspace-service').value,location:$('workspace-location').value,date:$('workspace-day').value,time:$('workspace-time').value},cfg,dateText(new Date()));notify(save()?'Appointment saved in this browser.':'Appointment saved for this session only.');render();}catch(err){notify(err.message);}
  });
  // Existing reset controls also restore the companion calendar after their own confirmation.
  root.addEventListener('workspace:reset',()=>{rows=sampleAppointments(cfg);save();render();notify('Sample appointment calendar restored.');});
  const mapButtons=d.querySelectorAll('[data-workspace-location]');
  function selectZone(){const chosen=$('workspace-location').value;$('workspace-map-detail').textContent=chosen+' selected. Illustrative zone, not a real address.';for(const peer of mapButtons)peer.setAttribute('aria-pressed',String(cfg.locations[Number(peer.dataset.workspaceLocation)]===chosen));}
  for(const b of mapButtons)b.addEventListener('click',()=>{const index=Number(b.dataset.workspaceLocation);if(!cfg.locations[index])return;$('workspace-location').value=cfg.locations[index];selectZone();});
  $('workspace-location').addEventListener('change',selectZone);
  for(const link of d.querySelectorAll('[data-workspace-schedule-link]'))link.addEventListener('click',e=>{e.preventDefault();target.scrollIntoView({block:'start'});target.setAttribute('tabindex','-1');target.focus({preventScroll:true});});
  render();showWorkspace(session(),false);
})(typeof window!=='undefined'?window:globalThis);
