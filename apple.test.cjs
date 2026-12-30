const test=require('node:test');const assert=require('node:assert/strict');const fs=require('node:fs');const vm=require('node:vm');const path=require('node:path');const load=x=>fs.readFileSync(path.join(__dirname,x),'utf8');
test('theme bootstrap handles system and persisted appearance before paint',()=>{for(const [preference,dark,expected] of [['system',true,'dark'],['system',false,'light'],['dark',false,'dark'],['light',true,'light'],['bad',true,'dark']]){const dataset={};vm.runInNewContext(load('apple-theme.js'),{location:{pathname:'/example-management-system/'},document:{documentElement:{dataset}},localStorage:{getItem:()=>preference},matchMedia:()=>({matches:dark})});assert.equal(dataset.theme,expected);}});
test('entrypoint installs design script before CSS, and retains model/workspace contracts',()=>{const html=load('index.html');assert.ok(html.indexOf('apple-theme.js')<html.indexOf('styles.css'));for(const name of ['model.js','app.js','workspace.js','apple.css','apple.js'])assert.ok(html.includes(name));assert.ok(html.includes('workspace-login'));assert.ok(html.includes('workspace-schedule'));});
test('stylesheet includes exact requested palettes and accessibility breakpoints',()=>{const css=load('apple.css');for(const token of ['#F5F5F7','#FFFFFF','#1D1D1F','#0071E3','#000000','#1C1C1E','#0A84FF','prefers-reduced-motion','44px','max-width:767px','max-width:1023px'])assert.ok(css.includes(token));});
test('enhancements parse independently without external dependencies',()=>assert.doesNotThrow(()=>new vm.Script(load('apple.js'))));

test('dark legacy toolbar controls pair theme text with theme surfaces',()=>{
 const css=load('apple.css');
 const selector='html[data-theme=dark] :is(.topbar,.top,.bar) :is(#site-tour-open,#open-guide,#workspace-exit,#reset)';
 const start=css.lastIndexOf(selector+'{');assert.ok(start>=0);
 const rule=css.slice(start,css.indexOf('}',start));
 for(const declaration of ['background:var(--app-surface)!important','color:var(--app-text)!important','border-color:var(--app-line)!important'])assert.ok(rule.includes(declaration));
 assert.ok(css.includes(selector+':hover{background:var(--app-soft)!important}'));
 const dark=css.match(/:root\[data-theme=dark\]\{([^}]+)\}/)[1];
 const hex=name=>dark.match(new RegExp('--app-'+name+':(#(?:[0-9a-fA-F]{6}))'))[1];
 const luminance=value=>{const channels=value.slice(1).match(/../g).map(n=>parseInt(n,16)/255).map(v=>v<=.04045?v/12.92:((v+.055)/1.055)**2.4);return .2126*channels[0]+.7152*channels[1]+.0722*channels[2];};
 for(const surface of ['surface','soft']){const a=luminance(hex('text')),b=luminance(hex(surface));assert.ok((Math.max(a,b)+.05)/(Math.min(a,b)+.05)>=4.5);}
 assert.ok(load('index.html').includes('apple.css?v=20261230-dark-controls'));
});
