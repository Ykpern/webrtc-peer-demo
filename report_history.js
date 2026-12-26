// In-memory versioned report history. No report is persisted or transmitted.
(function () {
  "use strict";
  function flatten(value,path="",output=new Map()) {
    if(value!==null&&typeof value==="object") {
      for(const [key,child] of Object.entries(value)) flatten(child,path+"/"+key.replace(/~/g,"~0").replace(/\//g,"~1"),output);
      if(Object.keys(value).length===0) output.set(path,JSON.stringify(value));
    } else output.set(path,value);
    return output;
  }
  function compare(before,after) {
    const a=flatten(before),b=flatten(after),changes=[];
    for(const key of new Set([...a.keys(),...b.keys()])) {
      if(!a.has(key)) changes.push({path:key,kind:"added",after:b.get(key)});
      else if(!b.has(key)) changes.push({path:key,kind:"removed",before:a.get(key)});
      else if(!Object.is(a.get(key),b.get(key))) {
        const left=a.get(key),right=b.get(key);
        const change={path:key,kind:"changed",before:left,after:right};
        if(typeof left==="number"&&typeof right==="number") change.delta=right-left;
        changes.push(change);
      }
    }
    return changes.sort((a,b)=>a.path.localeCompare(b.path));
  }
  class ReportHistory {
    constructor(limit=10) {
      if(!Number.isInteger(limit)||limit<2) throw Error("Invalid history limit");
      this.limit=limit;this.entries=[];this.sequence=0;
    }
    record(report) {
      const snapshot=JSON.parse(JSON.stringify(report));
      const entry={version:++this.sequence,report:snapshot};
      this.entries.push(entry);
      if(this.entries.length>this.limit) this.entries.shift();
      return entry.version;
    }
    latestChanges() {
      if(this.entries.length<2) return [];
      return compare(this.entries.at(-2).report,this.entries.at(-1).report);
    }
    clear() { this.entries=[]; }
  }
  if(typeof module!=="undefined") module.exports={ReportHistory,compare};
  else globalThis.ReportHistory=ReportHistory;
})();
