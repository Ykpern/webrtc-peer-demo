// Exercise the actual browser-side report event handlers through a minimal DOM adapter.
const assert = require("node:assert/strict");
const fs = require("node:fs");
const vm = require("node:vm");
const fixture = require("./examples/scenario.json");
const storage = {};
const values = {};
values.signal=fixture.signal;
const elements = new Map();
let exported = false, revoked = false;
function element(id){
  if(!elements.has(id)) elements.set(id,{
    value:values[id]||"",textContent:"",disabled:false,events:{},
    addEventListener(name,callback){this.events[name]=callback;}
  });
  return elements.get(id);
}
const context = {
  document:{getElementById:element,createElement:()=>({click(){exported=true;}})},
  localStorage:{getItem:key=>storage[key]||null},
  sessionStorage:{getItem:key=>storage[key]||null},
  Blob:global.Blob,
  URL:{createObjectURL:()=>"blob:test",revokeObjectURL:()=>{revoked=true;}},
  console
};
const html=fs.readFileSync("index.html","utf8");
assert.ok(html.includes('src="signaling_report.js"'));
for(const id of ["advanced-report","advanced-status","advanced-run","advanced-export"]){
  assert.ok(html.includes('id="'+id+'"'),"Missing interface element "+id);
}
vm.createContext(context);
vm.runInContext(fs.readFileSync("report_history.js","utf8"),context);
vm.runInContext(fs.readFileSync("sdp_inventory.js","utf8"),context);
vm.runInNewContext(fs.readFileSync("signaling_report.js","utf8"),context);
element("advanced-run").events.click();
assert.equal(element("advanced-status").textContent,"Report generated locally.");
const report=JSON.parse(element("advanced-report").textContent);
assert.ok(report&&typeof report==="object");
assert.ok(report.engineeringAnalysis);
assert.equal(element("advanced-export").disabled,false);
element("advanced-export").events.click();
assert.equal(exported,true);
element("advanced-run").events.click();
assert.equal(element("report-changes").textContent,"[]");
assert.equal(revoked,true);
console.log("Report UI integration checks passed");
