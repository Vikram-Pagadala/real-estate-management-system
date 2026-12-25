(function(root,factory){const api=factory();if(typeof module==='object'&&module.exports)module.exports=api;else root.Estate=api;})(globalThis,()=>{
'use strict';
const STAGES=['New','Qualified','Viewing','Evaluating','On hold','Closed'], TYPES=['Apartment','Villa','Office','Plot'], LOCATIONS=['North Grove','Harbour Park','Lakeview','Westfield'], AMENITIES=['Parking','Lift','Garden','Security','Transit'], PROPERTY_STATES=['Available','On hold','Unavailable'],CONTACTS=['Call attempted','Intro completed','Requirements reviewed','Information shared','Follow-up completed'], VISIT_STATES=['Scheduled','Attended','Missed','Cancelled'], REASONS=['Budget fit','Location fit','Layout fit','Amenities fit','Price concern','Travel concern','Layout concern','Other demo reason'];
const today=()=>{const d=new Date();return [d.getFullYear(),String(d.getMonth()+1).padStart(2,'0'),String(d.getDate()).padStart(2,'0')].join('-');};
function validDate(s){return typeof s==='string'&&/^\d{4}-\d{2}-\d{2}$/.test(s)&&Number.isFinite(Date.parse(s+'T00:00:00Z'))&&new Date(s+'T00:00:00Z').toISOString().slice(0,10)===s;}
function offset(s,n){if(!validDate(s))throw Error('Invalid date.');const d=new Date(s+'T00:00:00Z');d.setUTCDate(d.getUTCDate()+n);return d.toISOString().slice(0,10);}
const clone=x=>JSON.parse(JSON.stringify(x)), ids=(rows,prefix)=>rows.reduce((n,r)=>Math.max(n,Number(r.id.slice(prefix.length))||0),0);
function nextId(state,prefix){const n=state.serials[prefix]+1;state.serials[prefix]=n;return prefix+n;}
function audit(s,event,detail,day=today()){s.activity.unshift({day,event,detail});return s;}
function requireLead(s,id){const r=s.leads.find(x=>x.id===id);if(!r)throw Error('Unknown demo lead.');return r;}
function requireProperty(s,id){const p=s.properties.find(x=>x.id===id);if(!p)throw Error('Unknown demo property.');return p;}
function parseRequirements(x){
 const budget=Number(x.budget),bedrooms=Number(x.bedrooms);
 if(!TYPES.includes(x.type)||!LOCATIONS.includes(x.location)||!Number.isFinite(budget)||budget<5||budget>5000||!Number.isInteger(bedrooms)||bedrooms<0||bedrooms>8)throw Error('Select a valid type, location, budget (5–5000 lakhs), and bedroom count (0–8).');
 if(!Array.isArray(x.amenities)||!x.amenities.every(a=>AMENITIES.includes(a)))throw Error('Invalid amenity.');
 return {type:x.type,location:x.location,budget,bedrooms,amenities:[...new Set(x.amenities)]};
}
function parseProperty(x){const req=parseRequirements({...x,budget:x.price});if(!PROPERTY_STATES.includes(x.status))throw Error('Invalid property status.');return {type:req.type,location:req.location,price:req.budget,bedrooms:req.bedrooms,amenities:req.amenities,status:x.status};}
function seed(day=today()){
 const properties=[
 ['P1','Apartment','North Grove',75,2,['Parking','Lift','Security'],'Available'],
 ['P2','Villa','Lakeview',160,3,['Parking','Garden','Security'],'Available'],
 ['P3','Apartment','Harbour Park',92,3,['Parking','Lift','Transit'],'Available'],
 ['P4','Office','Westfield',135,0,['Parking','Lift','Transit'],'Available'],
 ['P5','Plot','North Grove',54,0,['Security'],'On hold'],
 ['P6','Apartment','North Grove',88,3,['Parking','Lift','Garden','Security'],'Available'],
 ['P7','Villa','Lakeview',210,4,['Garden','Parking'],'Unavailable']
 ].map(([id,type,location,price,bedrooms,amenities,status])=>({id,label:'Demo Property '+id.slice(1),type,location,price,bedrooms,amenities,status}));
 const leads=[
 ['L1','Qualified','Apartment','North Grove',90,2,['Parking','Lift'],offset(day,-1)],
 ['L2','Viewing','Villa','Lakeview',180,3,['Garden'],offset(day,1)],
 ['L3','New','Office','Westfield',145,0,['Transit'],day],
 ['L4','Evaluating','Apartment','Harbour Park',100,3,['Lift'],offset(day,3)]
 ].map(([id,stage,type,location,budget,bedrooms,amenities,followUp])=>({id,label:'Demo Client '+id.slice(1),stage,requirements:{type,location,budget,bedrooms,amenities},followUp}));
 return {version:1,leads,properties,contacts:[{id:'C1',leadId:'L1',date:offset(day,-2),kind:'Requirements reviewed'},{id:'C2',leadId:'L2',date:offset(day,-1),kind:'Intro completed'}],
 visits:[{id:'V1',leadId:'L2',propertyId:'P2',date:offset(day,1),time:'10:30',status:'Scheduled'},{id:'V2',leadId:'L4',propertyId:'P3',date:offset(day,-2),time:'11:00',status:'Attended'}],
 feedback:[{id:'F1',leadId:'L4',propertyId:'P3',date:offset(day,-2),rating:'Liked',reason:'Layout fit'}],serials:{L:4,P:7,C:2,V:2,F:1},activity:[{day,event:'Demo seeded',detail:'Synthetic clients, properties and visit examples created.'}]};
}
function addLead(s,input,day=today()){
 if(!validDate(day))throw Error('Invalid operational date.');
 const requirements=parseRequirements(input),followUp=input.followUp||null;
 if(followUp&&!validDate(followUp))throw Error('Invalid follow-up date.');
 const n=clone(s),id=nextId(n,'L');n.leads.push({id,label:'Demo Client '+id.slice(1),stage:'New',requirements,followUp});
 return audit(n,'Client added',id,day);
}
function editLead(s,id,input,day=today()){requireLead(s,id);const n=clone(s),r=requireLead(n,id);r.requirements=parseRequirements(input);if(input.followUp&&!validDate(input.followUp))throw Error('Invalid follow-up date.');r.followUp=input.followUp||null;return audit(n,'Client updated',id,day);}
function deleteLead(s,id,day=today()){requireLead(s,id);const n=clone(s);n.leads=n.leads.filter(x=>x.id!==id);for(const key of ['contacts','visits','feedback'])n[key]=n[key].filter(x=>x.leadId!==id);return audit(n,'Client deleted',id,day);}
function stage(s,id,status,day=today()){if(!STAGES.includes(status))throw Error('Invalid stage.');const n=clone(s);requireLead(n,id).stage=status;return audit(n,'Pipeline stage',id+' → '+status,day);}
function followUp(s,id,date,day=today()){if(date!==null&&!validDate(date))throw Error('Invalid follow-up date.');const n=clone(s);requireLead(n,id).followUp=date;return audit(n,'Follow-up updated',id+' · '+(date||'cleared'),day);}
function logContact(s,id,kind,date,day=today()){if(!CONTACTS.includes(kind)||!validDate(date)||date>day)throw Error('Choose a valid contact type and date no later than today.');const n=clone(s);requireLead(n,id);n.contacts.push({id:nextId(n,'C'),leadId:id,date,kind});return audit(n,'Contact logged',id+' · '+kind,day);}
function addProperty(s,input,day=today()){const p=parseProperty(input),n=clone(s),id=nextId(n,'P');n.properties.push({id,label:'Demo Property '+id.slice(1),...p});return audit(n,'Property added',id,day);}
function propertyStatus(s,id,status,day=today()){if(!PROPERTY_STATES.includes(status))throw Error('Invalid property status.');const n=clone(s);requireProperty(n,id).status=status;return audit(n,'Property status',id+' → '+status,day);}
function matches(s,id){const r=requireLead(s,id).requirements;return s.properties.filter(p=>p.status==='Available'&&p.type===r.type&&p.location===r.location&&p.price<=r.budget&&p.bedrooms>=r.bedrooms).map(p=>{const hits=r.amenities.filter(a=>p.amenities.includes(a));return {property:p,matched:hits,missing:r.amenities.filter(a=>!p.amenities.includes(a)),score:r.amenities.length?Math.round(100*hits.length/r.amenities.length):100};}).sort((a,b)=>b.score-a.score||a.property.price-b.property.price||a.property.id.localeCompare(b.property.id));}
function scheduleVisit(s,input,day=today()){
 const {leadId,propertyId,date,time}=input,lead=requireLead(s,leadId),property=requireProperty(s,propertyId);
 if(lead.stage==='Closed'||property.status!=='Available')throw Error('Choose an active client and available property.');
 if(!validDate(date)||date<day||typeof time!=='string'||!/^([01]\d|2[0-3]):[0-5]\d$/.test(time))throw Error('Choose a valid date today or later and time.');
 if(s.visits.some(v=>v.status==='Scheduled'&&v.date===date&&v.time===time&&(v.leadId===leadId||v.propertyId===propertyId)))throw Error('This client or property already has a scheduled visit at that date and time.');
 const n=clone(s);n.visits.push({id:nextId(n,'V'),leadId,propertyId,date,time,status:'Scheduled'});return audit(n,'Visit scheduled',leadId+' · '+propertyId+' · '+date+' '+time,day);
}
function visitStatus(s,id,status,day=today()){if(!VISIT_STATES.includes(status)||status==='Scheduled')throw Error('Invalid target visit status.');const n=clone(s),v=n.visits.find(x=>x.id===id);if(!v||v.status!=='Scheduled')throw Error('Only scheduled visits can be updated.');if(status!=='Cancelled'&&v.date>day)throw Error('Attendance or missed status requires the visit date to have arrived.');v.status=status;return audit(n,'Visit '+status.toLowerCase(),id,day);}
function addFeedback(s,input,day=today()){const {leadId,propertyId,rating,reason}=input;requireLead(s,leadId);requireProperty(s,propertyId);if(!['Liked','Disliked'].includes(rating)||!REASONS.includes(reason))throw Error('Choose a rating and feedback reason.');const n=clone(s);n.feedback.push({id:nextId(n,'F'),leadId,propertyId,rating,reason,date:day});return audit(n,'Feedback recorded',leadId+' · '+propertyId+' · '+rating,day);}
function reminders(s,day=today()){return s.leads.filter(x=>x.stage!=='Closed'&&x.followUp).map(x=>({...x,timing:x.followUp<day?'Overdue':x.followUp===day?'Due today':'Upcoming'})).sort((a,b)=>a.followUp.localeCompare(b.followUp));}
function stats(s,day=today()){const rem=reminders(s,day);return {activeLeads:s.leads.filter(l=>l.stage!=='Closed').length,available:s.properties.filter(p=>p.status==='Available').length,scheduled:s.visits.filter(v=>v.status==='Scheduled').length,overdue:rem.filter(x=>x.timing==='Overdue').length};}
function report(s,filter='all'){if(filter!=='all'&&!STAGES.includes(filter))throw Error('Invalid report filter.');return s.leads.filter(l=>filter==='all'||l.stage===filter).map(l=>({client:l.label,stage:l.stage,type:l.requirements.type,location:l.requirements.location,budget:l.requirements.budget,bedrooms:l.requirements.bedrooms,matched:matches(s,l.id).length,followUp:l.followUp||'',visits:s.visits.filter(v=>v.leadId===l.id).length,positive:s.feedback.filter(f=>f.leadId===l.id&&f.rating==='Liked').length}));}
function csv(rows){const cols=['client','stage','type','location','budget','bedrooms','matched','followUp','visits','positive'];return cols.join(',')+'\n'+rows.map(r=>cols.map(c=>'"'+String(r[c]).replaceAll('"','""')+'"').join(',')).join('\n')+'\n';}
const KEY='estatetrail-demo-v1';
function load(storage,day=today()){try{const r=JSON.parse(storage.getItem(KEY));if(r?.version===1&&['leads','properties','contacts','visits','feedback','activity'].every(k=>Array.isArray(r[k]))&&r.serials&&['L','P','C','V','F'].every(k=>Number.isInteger(r.serials[k]))&&r.leads.every(x=>/^L\d+$/.test(x.id)&&/^Demo Client \d+$/.test(x.label)&&STAGES.includes(x.stage)&&parseRequirements(x.requirements)&&(!x.followUp||validDate(x.followUp)))&&r.properties.every(x=>/^P\d+$/.test(x.id)&&/^Demo Property \d+$/.test(x.label)&&parseProperty(x)))return r;}catch{}return seed(day);}
function save(storage,s){try{storage.setItem(KEY,JSON.stringify(s));return true;}catch{return false;}}
return {STAGES,TYPES,LOCATIONS,AMENITIES,PROPERTY_STATES,CONTACTS,VISIT_STATES,REASONS,today,validDate,offset,seed,addLead,editLead,deleteLead,stage,followUp,logContact,addProperty,propertyStatus,matches,scheduleVisit,visitStatus,addFeedback,reminders,stats,report,csv,load,save};
});
