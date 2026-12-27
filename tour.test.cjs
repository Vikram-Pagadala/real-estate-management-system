const {test}=require('node:test');
const assert=require('node:assert/strict');
const vm=require('node:vm');
const fs=require('node:fs');
const path=require('node:path');
const code=fs.readFileSync(path.join(__dirname,'tour.js'),'utf8');
function harness(initialStore={},hash=''){
 const nodes=new Map(),storage=new Map(Object.entries(initialStore)),windows={},document={};
 class MockNode {
  constructor(id){this.id=id;this.hidden=false;this.disabled=false;this.textContent='';this.attrs={};this.listeners={};this.children=new Set();this.isConnected=true;
   this.classList={values:new Set(),add(x){this.values.add(x)},remove(x){this.values.delete(x)}};
  }
  set innerHTML(html){for(const x of html.matchAll(/id="([^"]+)"/g)){const n=new MockNode(x[1]);nodes.set(x[1],n);this.children.add(n);}}
  setAttribute(k,v){this.attrs[k]=v}
  addEventListener(k,f){this.listeners[k]=f}
  click(){this.listeners.click?.({})}
  focus(){document.activeElement=this}
  contains(el){return this.children.has(el)||this===el}
  append(node){nodes.set(node.id,node)}
  scrollIntoView(){this.scrolled=true}
 }
 const body=new MockNode('body'),opener=new MockNode('site-tour-open');nodes.set(opener.id,opener);
 document.body=body;document.activeElement=body;document.createElement=()=>new MockNode('');document.getElementById=id=>nodes.get(id);
 document.querySelector=()=>{if(!nodes.has('target'))nodes.set('target',new MockNode('target'));return nodes.get('target')};
 const ctx={document,location:{hash},window:{addEventListener:(k,f)=>windows[k]=f},localStorage:{getItem:k=>storage.get(k),setItem:(k,v)=>storage.set(k,v)},setTimeout:f=>f()};
 vm.runInNewContext(code,ctx);
 return {nodes,storage,ctx};
}
test('first visit opens walkthrough; next, back, skip and reopen work',()=>{
 const {nodes,storage,ctx}=harness({workspace:'unchanged'});
 const get=id=>nodes.get('site-tour-'+id);
 assert.equal(get('panel').hidden,false);assert.match(get('progress').textContent,/STEP 1 OF/);assert.equal(get('prev').disabled,true);assert.equal(get('open').attrs['aria-expanded'],'true');
 get('next').click();assert.match(get('progress').textContent,/STEP 2 OF/);assert.ok(ctx.location.hash);assert.equal(nodes.get('target').scrolled,true);assert.ok(nodes.get('target').classList.values.has('apple-guide-target'));get('focus').click();assert.equal(ctx.document.activeElement,nodes.get('target'));
 get('prev').click();assert.match(get('progress').textContent,/STEP 1 OF/);
 get('skip').click();assert.equal(get('panel').hidden,true);assert.equal(get('open').attrs['aria-expanded'],'false');assert.ok(!nodes.get('target').classList.values.has('apple-guide-target'));
 assert.equal(storage.get('workspace'),'unchanged');assert.equal([...storage].filter(([k,v])=>k.endsWith('-tour-dismissed-v1')&&v==='1').length,1);
 get('open').click();assert.equal(get('panel').hidden,false);get('close').click();assert.equal(get('panel').hidden,true);
});
test('dismissal prevents automatic opening, manual reopen and finish still work',()=>{
 let first=harness();first.nodes.get('site-tour-close').click();const second=harness(Object.fromEntries(first.storage));
 const get=id=>second.nodes.get('site-tour-'+id);assert.equal(get('panel').hidden,true);
 get('open').click();assert.equal(get('panel').hidden,false);
 let count=0;while(!get('panel').hidden&&count++<20)get('next').click();assert.ok(count<20);assert.equal(get('panel').hidden,true);
});
