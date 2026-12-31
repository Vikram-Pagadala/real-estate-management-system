'use strict';
const E=window.Estate,$=id=>document.getElementById(id),day=E.today();
let storage;try{storage=window.localStorage;}catch{storage=null;}let state=E.load(storage,day);
function node(tag,text,cls){const n=document.createElement(tag);if(text!==undefined)n.textContent=text;if(cls)n.className=cls;return n;}
function opts(el,values,prior=el.value){el.replaceChildren();values.forEach(v=>{const o=node('option',typeof v==='string'?v:v.label);o.value=typeof v==='string'?v:v.value;el.append(o);});if([...el.options].some(o=>o.value===prior))el.value=prior;}
function all(label='All') {return {value:'all',label};}
const lakh=n=>'₹'+Number(n).toLocaleString('en-IN',{maximumFractionDigits:20})+' lakh';
const labels=xs=>xs.map(x=>({value:x.id,label:x.label}));
const lookup=(xs,id)=>xs.find(x=>x.id===id)?.label||id;
function info(text,error=false){const n=$('message');n.textContent=text;n.hidden=false;n.className='message '+(error?'error':'');clearTimeout(info.timer);info.timer=setTimeout(()=>n.hidden=true,6000);}
function update(fn,msg){try{state=fn();const saved=E.save(storage,state);info(msg+(saved?'':' (Storage unavailable; this session only.)'));render();globalThis.PortfolioMotion?.feedback($('message'),saved?'success':'info');return true;}catch(e){info(e.message,true);return false;}}
function controls(){const leads=labels(state.leads), active=labels(state.leads.filter(l=>l.stage!=='Closed')), properties=labels(state.properties), available=labels(state.properties.filter(p=>p.status==='Available'));
 ['contactLead','matchLead','feedbackLead','followLead'].forEach(id=>opts($(id),leads));opts($('contactFilter'),[all('All clients'),...leads]);opts($('visitLead'),active);opts($('visitProperty'),available);opts($('feedbackProperty'),properties);
 ['contactForm','followForm'].forEach(id=>$(id).querySelector('button[type=submit]').disabled=!leads.length);$('visitForm').querySelector('button[type=submit]').disabled=!active.length||!available.length;$('feedbackForm').querySelector('button[type=submit]').disabled=!leads.length||!properties.length;
}
function box(parent,values){parent.replaceChildren();values.forEach(v=>{const l=node('label');const input=node('input');input.type='checkbox';input.value=v;l.append(input,node('span',v));parent.append(l);});}
function checked(id){return [...$(id).querySelectorAll('input:checked')].map(n=>n.value);}
function setChecked(id,values){$(id).querySelectorAll('input').forEach(n=>n.checked=values.includes(n.value));}
function values(prefix,priceField){return {type:$(prefix+'Type').value,location:$(prefix+'Location').value,[priceField]:$(prefix+(priceField==='budget'?'Budget':'Price')).value,bedrooms:$(prefix+'Bedrooms').value,amenities:checked(prefix+'Amenities')};}
function cells(parent,values){const tr=node('tr');values.forEach(v=>tr.append(v instanceof HTMLElement?v:node('td',String(v))));parent.append(tr);}
function empty(parent,count,text){if(!parent.children.length){const td=node('td',text,'empty');td.colSpan=count;cells(parent,[td]);}}
function action(label,fn){const b=node('button',label,'small');b.type='button';b.addEventListener('click',fn);return b;}
function actionCell(...children){const td=node('td');children.forEach(x=>td.append(x));return td;}
function badge(label,kind=''){return node('span',label,'badge '+kind);}
function init(){
 ['client','property'].forEach(p=>{opts($(p+'Type'),E.TYPES);opts($(p+'Location'),E.LOCATIONS);box($(p+'Amenities'),E.AMENITIES);});
 opts($('newPropertyStatus'),E.PROPERTY_STATES);opts($('propertyStatusFilter'),[all('All statuses'),...E.PROPERTY_STATES]);opts($('propertyFilter'),[all('All types'),...E.TYPES]);opts($('contactKind'),E.CONTACTS);opts($('visitFilter'),[all('All statuses'),...E.VISIT_STATES]);opts($('reason'),E.REASONS);opts($('reportFilter'),[all('All stages'),...E.STAGES]);
 $('dateLabel').textContent=new Intl.DateTimeFormat('en-IN',{dateStyle:'medium'}).format(new Date());$('contactDate').max=day;$('contactDate').value=day;$('visitDate').min=day;$('visitDate').value=E.offset(day,1);$('followDate').value=day;
}
function resetClientForm(){ $('clientForm').reset();$('editId').value='';$('clientFormTitle').textContent='Add sample client';$('cancelEdit').hidden=true; }
function render(){
 controls();
 const stats=E.stats(state,day),metrics=$('stats');metrics.replaceChildren();[['Active clients',stats.activeLeads,'Client registry'],['Available properties',stats.available,'Inventory status'],['Scheduled visits',stats.scheduled,'Upcoming and pending'],['Overdue follow-ups',stats.overdue,'Client reminders']].forEach(([label,value,detail])=>{const c=node('article',undefined,'metric');c.append(node('small',label),node('strong',String(value)),node('span',detail));metrics.append(c);});
 renderOverviewCharts();
 const clientRows=$('clientRows');clientRows.replaceChildren();
 state.leads.forEach(l=>{const r=l.requirements;const req=node('td');req.append(node('strong',r.type+' · '+r.location),node('small','Up to '+lakh(r.budget)+' · '+r.bedrooms+'+ bedrooms'),node('small',r.amenities.join(', ')||'No amenity preference'));cells(clientRows,[l.label,req,l.stage,actionCell(action('Edit',()=>{$('editId').value=l.id;$('clientFormTitle').textContent='Edit '+l.label;$('clientType').value=r.type;$('clientLocation').value=r.location;$('clientBudget').value=r.budget;$('clientBedrooms').value=r.bedrooms;setChecked('clientAmenities',r.amenities);$('clientFollowUp').value=l.followUp||'';$('cancelEdit').hidden=false;$('clientForm').scrollIntoView({block:'nearest'});}),action('Delete',()=>{if(confirm('Delete '+l.label+' and its demo contacts, visits and feedback?')){if(update(()=>E.deleteLead(state,l.id,day),'Demo client deleted.')){if($('editId').value===l.id)resetClientForm();}}}))]);});
 empty(clientRows,4,'No sample clients. Add one using the form.');
 const timeline=$('contactRows');timeline.replaceChildren();state.contacts.slice().sort((a,b)=>b.date.localeCompare(a.date)).filter(c=>$('contactFilter').value==='all'||c.leadId===$('contactFilter').value).forEach(c=>cells(timeline,[c.date,lookup(state.leads,c.leadId),c.kind]));empty(timeline,3,'No matching interactions.');
 const props=$('propertyCards');props.replaceChildren();state.properties.filter(p=>($('propertyFilter').value==='all'||p.type===$('propertyFilter').value)&&($('propertyStatusFilter').value==='all'||p.status===$('propertyStatusFilter').value)).forEach(p=>{const card=node('article',undefined,'property-card');const heading=node('div',undefined,'property-top');heading.append(node('strong',p.label),badge(p.status,p.status==='Available'?'good':'warn'));card.append(heading,node('span',p.type+' · '+p.location),node('strong',lakh(p.price),'price'),node('small',p.bedrooms+' bedrooms · '+(p.amenities.join(', ')||'No listed amenities')));const l=node('label','Update availability');const sel=node('select');opts(sel,E.PROPERTY_STATES,p.status);sel.setAttribute('aria-label','Status for '+p.label);sel.addEventListener('change',()=>update(()=>E.propertyStatus(state,p.id,sel.value,day),'Property status updated.'));l.append(sel);card.append(l);props.append(card);});if(!props.children.length)props.append(node('p','No matching properties.','description'));
 const matches=$('matchCards');matches.replaceChildren();try{E.matches(state,$('matchLead').value).forEach(m=>{const p=m.property,c=node('article',undefined,'match-card');c.append(badge(m.score+'% amenity fit','good'),node('h3',p.label),node('p',p.type+' · '+p.location+' · '+lakh(p.price)),node('small','Matched: '+(m.matched.join(', ')||'None requested/matched')),node('small','Missing: '+(m.missing.join(', ')||'None')));matches.append(c);});}catch{}if(!matches.children.length)matches.append(node('p','No available properties match this client’s hard requirements.','description'));
 const visits=$('visitRows');visits.replaceChildren();state.visits.slice().sort((a,b)=>(a.date+a.time).localeCompare(b.date+b.time)).filter(v=>$('visitFilter').value==='all'||v.status===$('visitFilter').value).forEach(v=>{const td=node('td');td.append(node('strong',lookup(state.leads,v.leadId)),node('small',lookup(state.properties,v.propertyId)));const actions=node('td');if(v.status==='Scheduled'){(v.date<=day?['Attended','Missed','Cancelled']:['Cancelled']).forEach(next=>actions.append(action(next,()=>update(()=>E.visitStatus(state,v.id,next,day),'Visit updated.'))));}else actions.textContent='—';cells(visits,[v.date+' '+v.time,td,v.status,actions]);});empty(visits,4,'No matching visits.');
 const feedback=$('feedbackRows');feedback.replaceChildren();state.feedback.slice().reverse().filter(f=>$('feedbackFilter').value==='all'||f.rating===$('feedbackFilter').value).forEach(f=>cells(feedback,[f.date,lookup(state.leads,f.leadId)+' / '+lookup(state.properties,f.propertyId),f.rating,f.reason]));empty(feedback,4,'No matching feedback.');
 const pipeline=$('stageColumns');pipeline.replaceChildren();E.STAGES.forEach(status=>{const col=node('article',undefined,'stage-col'), items=state.leads.filter(l=>l.stage===status);col.append(node('h3',status+' · '+items.length));items.forEach(l=>{const c=node('div',undefined,'stage-card');c.append(node('strong',l.label),node('small',l.requirements.type+' · '+lakh(l.requirements.budget)));const sel=node('select');opts(sel,E.STAGES,l.stage);sel.setAttribute('aria-label','Move '+l.label+' to stage');sel.addEventListener('change',()=>update(()=>E.stage(state,l.id,sel.value,day),'Client stage updated.'));c.append(sel);col.append(c);});if(!items.length)col.append(node('small','No clients'));pipeline.append(col);});
 const rem=$('reminderRows');rem.replaceChildren();E.reminders(state,day).filter(r=>$('reminderFilter').value==='all'||r.timing===$('reminderFilter').value).forEach(r=>cells(rem,[r.label,r.followUp,r.timing,actionCell(action('Clear',()=>update(()=>E.followUp(state,r.id,null,day),'Follow-up cleared.')))]));empty(rem,4,'No matching follow-ups.');
 renderReport();
 const hist=$('activityRows');hist.replaceChildren();state.activity.forEach(a=>cells(hist,[a.day,a.event,a.detail]));
}
function form(id,fn){$(id).addEventListener('submit',e=>{e.preventDefault();fn();});}
form('clientForm',()=>{const input={...values('client','budget'),followUp:$('clientFollowUp').value},id=$('editId').value;if(update(()=>id?E.editLead(state,id,input,day):E.addLead(state,input,day),id?'Requirements updated.':'Demo client registered.'))resetClientForm();});
$('cancelEdit').addEventListener('click',resetClientForm);
form('propertyForm',()=>{if(update(()=>E.addProperty(state,{...values('property','price'),status:$('newPropertyStatus').value},day),'Sample property added.'))setChecked('propertyAmenities',[]);});
form('contactForm',()=>update(()=>E.logContact(state,$('contactLead').value,$('contactKind').value,$('contactDate').value,day),'Interaction recorded.'));
form('visitForm',()=>update(()=>E.scheduleVisit(state,{leadId:$('visitLead').value,propertyId:$('visitProperty').value,date:$('visitDate').value,time:$('visitTime').value},day),'Demo visit scheduled.'));
form('feedbackForm',()=>update(()=>E.addFeedback(state,{leadId:$('feedbackLead').value,propertyId:$('feedbackProperty').value,rating:$('rating').value,reason:$('reason').value},day),'Feedback saved.'));
form('followForm',()=>update(()=>E.followUp(state,$('followLead').value,$('followDate').value,day),'Follow-up saved.'));
['contactFilter','propertyFilter','propertyStatusFilter','matchLead','visitFilter','feedbackFilter','reminderFilter','reportFilter'].forEach(id=>$(id).addEventListener('change',render));
const reportHeaders=['Client','Stage','Budget (INR lakh)','Matches','Visits','Follow-up date'];
function filteredModelRows(){const rows=E.report(state,$('reportFilter').value);return PortfolioReports.range(rows.map(r=>[r,r.followUp||'']),1,$('reportFrom').value,$('reportTo').value).map(r=>r[0])}
function filteredReport(){return filteredModelRows().map(r=>[r.client,r.stage,r.budget,r.matched,r.visits,r.followUp||''])}
function reportTotals(rows){return [['Clients',rows.length],['Total requested budget',lakh(rows.reduce((n,r)=>n+r[2],0))],['Matched properties',rows.reduce((n,r)=>n+r[3],0)],['Visits',rows.reduce((n,r)=>n+r[4],0)]]}
function renderReport(){const body=$('reportRows');body.replaceChildren();try{const rows=filteredReport();rows.forEach(r=>cells(body,[r[0],r[1],lakh(r[2]),r[3],r[4],r[5]||'—']));empty(body,6,'No clients match this report.');$('reportSummary').textContent=reportTotals(rows).map(x=>x.join(': ')).join(' · ');$('export').disabled=$('report-print').disabled=false;}catch(e){$('reportSummary').textContent=e.message;$('export').disabled=$('report-print').disabled=true;}}
PortfolioReports.style();['reportFrom','reportTo'].forEach(k=>$(k).addEventListener('change',renderReport));$('reportClear').onclick=()=>{$('reportFrom').value=$('reportTo').value='';$('reportFilter').value='all';renderReport()};
$('export').addEventListener('click',()=>{const fields=['client','stage','type','location','budget','bedrooms','matched','followUp','visits','positive'];PortfolioReports.download('estatetrail-demo-report',fields.map(x=>x==='budget'?'budget_inr_lakh':x),filteredModelRows().map(r=>fields.map(x=>r[x])))});
$('report-print').onclick=()=>{const rows=filteredReport();PortfolioReports.printed('EstateTrail · Client pipeline report','Stage: '+$('reportFilter').selectedOptions[0].textContent+' · Follow-up: '+($('reportFrom').value||'Any start')+' to '+($('reportTo').value||'Any end'),reportTotals(rows),reportHeaders,rows.map(r=>[r[0],r[1],lakh(r[2]),r[3],r[4],r[5]||'—']))};
$('reset').addEventListener('click',()=>{if(confirm('Reset the entire local sample workspace?')){state=E.seed(day);E.save(storage,state);resetClientForm();render();info('Sample records restored.');window.dispatchEvent?.(new Event('workspace:reset'));}});
init();render();

function barChart(title,subtitle,rows,max){
 const card=node('article',undefined,'overview-chart');card.append(node('h3',title),node('p',subtitle,'chart-subtitle'));
 rows.forEach(([label,value,variant])=>{const item=node('div',undefined,'chart-row');const desc=node('div',undefined,'chart-label');desc.append(node('span',label),node('strong',String(value)));
 const track=node('div',undefined,'chart-track');track.setAttribute('aria-hidden','true');const bar=node('span',undefined,'chart-fill '+variant);bar.style.width=(max?Math.max(0,Math.min(100,value/max*100)):0)+'%';track.append(bar);item.append(desc,track);card.append(item);});
 return card;
}
function renderOverviewCharts(){
 const c=$('overviewCharts');c.replaceChildren();
 c.append(barChart('Lead pipeline','Client counts by current stage',E.STAGES.map((status,i)=>[status,state.leads.filter(l=>l.stage===status).length,['green','gold','green','blue','clay','slate'][i]]),state.leads.length));
 const available=state.properties.filter(p=>p.status==='Available');
 c.append(barChart('Available inventory','Current available properties by type',E.TYPES.map((type,i)=>[type,available.filter(p=>p.type===type).length,['green','gold','blue','slate'][i]]),available.length));
 const reminders=E.reminders(state,day);
 c.append(barChart('Follow-up queue','Assigned follow-ups for active clients', ['Overdue','Due today','Upcoming'].map((timing,i)=>[timing,reminders.filter(r=>r.timing===timing).length,['clay','gold','green'][i]]),reminders.length));
}
