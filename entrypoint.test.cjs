const {test}=require('node:test'),assert=require('node:assert/strict'),fs=require('node:fs'),path=require('node:path'),vm=require('node:vm');
const html=fs.readFileSync(path.join(__dirname,'index.html'),'utf8');
const code=fs.readFileSync(path.join(__dirname,'app.js'),'utf8');
const reportCode=fs.readFileSync(path.join(__dirname,'report-tools.js'),'utf8');
const Model=require('./model.js'),hotel=!!Model.rooms;
function createHarness(){
 const nodes=new Map(),mem=new Map(),listeners={};
 class FakeNode {
  constructor(tag,id=''){this.tag=tag;this.id=id;this.children=[];this.textContent='';this.className='';this.style={};this.attributes={};this.listeners={};this.classList={add(){},remove(){}};this.checked=false;this._value='';this.hidden=false;}
  get options(){return this.children.filter(n=>n.tag==='option')}
  get value(){if(this.tag==='select'&&!this.options.some(n=>n.value===this._value))return this.options[0]?.value||this._value;return this._value;}
  set value(v){this._value=String(v);}
  append(...x){this.children.push(...x);}
  replaceChildren(...x){this.children=x;this._value='';}
  setAttribute(k,v){this.attributes[k]=v;}
  addEventListener(k,f){this.listeners[k]=f;}
  querySelectorAll(q){let out=[];this.children.forEach(n=>{if(q==='input'&&n.tag==='input'||q==='input:checked'&&n.tag==='input'&&n.checked)out.push(n);out.push(...n.querySelectorAll(q));});return out;}
  querySelector(q){if(q==='button[type=submit]')return this.submit||=new FakeNode('button');return null;}
  reset(){} scrollIntoView(){} remove(){}
 }
 for(const match of html.matchAll(/<([a-z]+)([^>]*?)\bid="([^"]+)"([^>]*?)>/g)){
  const [,tag,before,id,after]=match,n=new FakeNode(tag,id);nodes.set(id,n);
  const attrs=before+after;const v=attrs.match(/\bvalue="([^"]*)"/);if(v)n.value=v[1];
  if(tag==='select'){const rest=html.slice(match.index+match[0].length),close=rest.indexOf('</select>');if(close>=0){for(const o of rest.slice(0,close).matchAll(/<option(?: value="([^"]*)")?>([^<]*)<\/option>/g)){const option=new FakeNode('option');option.value=o[1]??o[2];option.textContent=o[2];n.append(option);}}}
 }
 const body=new FakeNode('body'),storage={getItem:k=>mem.get(k)||null,setItem:(k,v)=>mem.set(k,v)};
 const document={getElementById:id=>nodes.get(id),createElement:tag=>new FakeNode(tag),querySelectorAll:()=>[],body,head:new FakeNode('head')};
 const ctx=vm.createContext({document,window:{[hotel?'Hotel':'Estate']:Model,localStorage:storage,confirm:()=>true},HTMLElement:FakeNode,Date,Intl,console,setTimeout:()=>0,clearTimeout(){}});
 vm.runInContext(reportCode,ctx);
 vm.runInContext(code,ctx);
 return {ctx,nodes};
}
function chartValues(chart){return chart.children.filter(n=>n.className==='chart-row').map(r=>[r.children[0].children[0].textContent,Number(r.children[0].children[1].textContent)]);}
test('actual entry script renders three charts, live state counts and refresh',()=>{
 assert.match(html,/github.com\/Vikram-Pagadala\/[^"]+\/discussions/);
 const {ctx,nodes}=createHarness(),charts=nodes.get('overviewCharts');
 assert.equal(charts.children.length,3);
 if(hotel){
  assert.deepEqual(chartValues(charts.children[0]),[['Available',6],['Reserved',1],['Occupied',2],['Maintenance',1]]);
  assert.deepEqual(chartValues(charts.children[1]),[['Ready',8],['Needs cleaning',1],['Cleaning',1]]);
  vm.runInContext("ops=H.closeTicket(ops,'MT-1',day);render();",ctx);
  assert.equal(chartValues(charts.children[0]).find(x=>x[0]==='Maintenance')[1],0);
  assert.equal(chartValues(charts.children[1]).find(x=>x[0]==='Needs cleaning')[1],2);
 }else{
  assert.equal(chartValues(charts.children[0]).reduce((sum,row)=>sum+row[1],0),4);
  assert.equal(chartValues(charts.children[1]).reduce((sum,row)=>sum+row[1],0),5);
  assert.equal(chartValues(charts.children[2]).find(x=>x[0]==='Overdue')[1],1);
  vm.runInContext("state=E.stage(state,'L1','Closed',day);render();",ctx);
  assert.equal(chartValues(charts.children[0]).find(x=>x[0]==='Closed')[1],1);
  assert.equal(chartValues(charts.children[2]).find(x=>x[0]==='Overdue')[1],0);
 }
});

test('report date filters are inclusive, invalid ranges disable exports, CSV protects formulas',()=>{const {ctx,nodes}=createHarness();assert.match(nodes.get('reportSummary').textContent,/Clients: 4/);nodes.get('reportFrom').value='2026-12-31';nodes.get('reportTo').value='2026-12-01';vm.runInContext('renderReport()',ctx);assert.match(nodes.get('reportSummary').textContent,/From must/);assert.equal(nodes.get('export').disabled,true);nodes.get('reportFrom').value='9999-01-01';nodes.get('reportTo').value='9999-12-31';vm.runInContext('renderReport()',ctx);assert.match(nodes.get('reportSummary').textContent,/Clients: 0/);assert.equal(vm.runInContext(`PortfolioReports.range([['2026-12-01'],['2026-12-31'],['2027-01-01']],0,'2026-12-01','2026-12-31').length`,ctx),2);assert.match(vm.runInContext(`PortfolioReports.csv(['A'],[['=1+1']])`,ctx),/\x27=1\+1/);});
