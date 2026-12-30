const test=require('node:test'),assert=require('node:assert/strict'),fs=require('node:fs'),vm=require('node:vm'),path=require('node:path');
const src=fs.readFileSync(path.join(__dirname,'workspace.js'),'utf8'),page=fs.readFileSync(path.join(__dirname,'index.html'),'utf8');
const cfg=JSON.parse(page.match(/<script id="workspace-config" type="application\/json">([^<]+)<\/script>/)[1]);
const apiCtx={module:{exports:{}}};vm.runInNewContext(src,apiCtx);const api=apiCtx.module.exports;
test('public sample access accepts exact password and case-insensitive email',()=>{
 assert.equal(api.loginMatches('Admin@'+cfg.slug+'.com','Admin#9999',cfg.slug),true);assert.equal(api.loginMatches('admin@'+cfg.slug+'.com','Admin#3696',cfg.slug),false);assert.equal(api.loginMatches('Admin@'+cfg.slug+'.com','wrong',cfg.slug),false);assert.equal(api.loginMatches('other@example.com','Admin#9999',cfg.slug),false);
 assert.match(page,/<body data-workspace-locked>/);assert.match(page,/Public access, not secure authentication/);assert.match(page,/No|no external appointment request/);assert.doesNotMatch(page,/<iframe\b/);
});
test('appointment slots are validated; duplicate requests rejected; cancellation frees slot',()=>{
 const date='2027-02-01',entry={date,time:'11:30',location:cfg.locations[0],service:cfg.services[0]};
 let rows=api.addAppointment([],entry,cfg,'2027-01-01');
 assert.equal(rows.length,1);assert.throws(()=>api.addAppointment(rows,entry,cfg,'2027-01-01'),/already/);
 assert.throws(()=>api.addAppointment([], {...entry,date:'2027-02-30'},cfg,'2027-01-01'),/valid/);
 assert.throws(()=>api.addAppointment([], {...entry,time:'24:00'},cfg,'2027-01-01'),/valid/);
 assert.throws(()=>api.addAppointment([], {...entry,location:'arbitrary'},cfg,'2027-01-01'),/valid/);
 assert.throws(()=>api.updateAppointment(rows,1,'Completed','2027-01-01'),/unavailable/);
 rows=api.updateAppointment(rows,1,'Cancelled','2027-01-01');rows=api.addAppointment(rows,entry,cfg,'2027-01-01');assert.equal(rows.length,2);
 assert.equal(api.validateStored(rows,cfg),true);assert.equal(api.validateStored([...rows,rows[0]],cfg),false);assert.equal(api.validateStored([{id:1}],cfg),false);
});
function harness({session=new Map(),stored=new Map()}={}){
  const nodes=new Map(),events={},ids=[...page.matchAll(/\bid="([^"]+)"/g)].map(x=>x[1]);assert.equal(new Set(ids).size,ids.length);
  const doc={};class Node{constructor(tag='div'){this.tag=tag;this.value='';this.textContent='';this.hidden=false;this.children=[];this.attrs={};this.handlers={};this.dataset={};}
    addEventListener(k,f){this.handlers[k]=f;} setAttribute(k,v){this.attrs[k]=v;}getAttribute(k){return this.attrs[k];}
    toggleAttribute(k,v){if(v)this.attrs[k]='';else delete this.attrs[k];}append(...children){this.children.push(...children);}
    replaceChildren(){this.children=[];}focus(){doc.activeElement=this;}scrollIntoView(){this.scrolled=true;}
    reset(){get('workspace-email').value='';get('workspace-password').value='';}
    click(){this.handlers.click?.({preventDefault(){}});}submit(){this.handlers.submit?.({preventDefault(){}});}
  }
  const get=id=>{assert.ok(ids.includes(id),'mapped entry point node '+id);if(!nodes.has(id))nodes.set(id,new Node());return nodes.get(id);};
  const mapButtons=cfg.locations.map((_,i)=>Object.assign(new Node('button'),{dataset:{workspaceLocation:String(i)}}));const navLink=new Node('a');
  doc.body=new Node('body');doc.body.attrs['data-workspace-locked']='';
  doc.getElementById=id=>ids.includes(id)?get(id):null;doc.createElement=t=>new Node(t);
  doc.querySelectorAll=s=>s==='[data-workspace-location]'?mapButtons:s==='[data-workspace-schedule-link]'?[navLink]:[];
  get('workspace-config').textContent=JSON.stringify(cfg);get('workspace-time').value='11:00';
  const store=m=>({getItem:k=>m.get(k)??null,setItem:(k,v)=>m.set(k,v),removeItem:k=>m.delete(k)});
  const location={pathname:'/',search:''};const window={document:doc,location,scrollTo(){},sessionStorage:store(session),localStorage:store(stored),addEventListener:(k,f)=>events[k]=f,dispatchEvent:e=>events[e.type]?.(e)};
  vm.runInNewContext(src,{window,history:{replaceState(){}},location,Date,Event:class{constructor(type){this.type=type;}}});
  return {doc,get,mapButtons,navLink,events,session,stored};
}
test('entry page: account, map selection, appointment persistence, logout and reset',()=>{
 const h=harness(),{doc,get,mapButtons,navLink,events}=h;assert.equal(get('workspace-home').hidden,false);
 get('workspace-email').value='wrong';get('workspace-password').value='wrong';get('workspace-login').submit();assert.equal(get('workspace-login-error').hidden,false);
 get('workspace-fill').click();assert.equal(get('workspace-email').value,'admin@'+cfg.slug+'.com');get('workspace-login').submit();assert.equal(get('workspace-home').hidden,true);
 assert.equal(doc.activeElement,get('main'));
 mapButtons[2].click();assert.equal(get('workspace-location').value,cfg.locations[2]);assert.equal(mapButtons[2].attrs['aria-pressed'],'true');
 get('workspace-service').value=cfg.services[0];get('workspace-day').value='2099-12-20';get('workspace-time').value='11:30';get('workspace-appointment').submit();
 assert.equal(get('workspace-count').textContent,'3 scheduled');assert.match(get('workspace-status').textContent,/saved/);
 get('workspace-appointment').submit();assert.match(get('workspace-status').textContent,/already/);
 const reopened=harness({session:h.session,stored:h.stored});assert.equal(reopened.get('workspace-home').hidden,true);assert.equal(reopened.get('workspace-count').textContent,'3 scheduled');
 navLink.click();assert.equal(get('workspace-schedule').scrolled,true);
 const item=get('workspace-list').children.find(n=>n.children[0].children[1].textContent.includes('2099-12-20'));assert.ok(item);item.children[1].children[1].click();assert.equal(get('workspace-count').textContent,'2 scheduled');
 events['workspace:reset']();assert.equal(get('workspace-list').children.length,2);
 get('workspace-exit').click();assert.equal(get('workspace-home').hidden,false);assert.equal(h.session.size,0);
});
