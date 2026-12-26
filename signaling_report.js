function baseAnalyze({signal}){
  let description;
  try{description=JSON.parse(signal);}catch(e){throw new Error("Paste a valid JSON signaling message");}
  if(!["offer","answer"].includes(description.type)||typeof description.sdp!=="string")throw new Error("Invalid description");
  const lines=description.sdp.split(/\r?\n/),media=[],candidateTypes={};
  for(const line of lines){
    if(line.startsWith("m=")){const fields=line.slice(2).split(" ");media.push({kind:fields[0],protocol:fields[2]||"unknown"});}
    if(line.startsWith("a=candidate:")){const fields=line.split(" "),i=fields.indexOf("typ"),type=i>=0?fields[i+1]:"unknown";candidateTypes[type]=(candidateTypes[type]||0)+1;}
  }
  return {type:description.type,media,candidateTypes,hasIceCredentials:lines.some(x=>x.startsWith("a=ice-ufrag:")),lineCount:lines.length};
}
function analyze(data) {
  const inspect = typeof module !== "undefined" ? require("./sdp_inventory.js").inspect : globalThis.projectInsight;
  return {...baseAnalyze(data), engineeringAnalysis: inspect(data)};
}
function readData(){return {signal:document.getElementById("signal").value};}

if(typeof module!=="undefined") module.exports={analyze};
if(typeof document!=="undefined"){
  const output=document.getElementById("advanced-report");
  const status=document.getElementById("advanced-status");
  const generate=document.getElementById("advanced-run");
  const download=document.getElementById("advanced-export");
  const history = typeof globalThis.ReportHistory === "function" ? new globalThis.ReportHistory() : null;
  let report=null;
  generate.addEventListener("click",()=>{
    try{
      report=analyze(readData());
      output.textContent=JSON.stringify(report,null,2);
      if (history) {
        history.record(report);
        document.getElementById("report-changes").textContent=history.entries.length<2?"Generate another report to compare.":JSON.stringify(history.latestChanges(),null,2);
      }
      status.textContent="Report generated locally.";
      download.disabled=false;
    }catch(error){
      status.textContent=error.message;
      output.textContent="";
      report=null;
      download.disabled=true;
    }
  });
  download.addEventListener("click",()=>{
    if(!report)return;
    const url=URL.createObjectURL(new Blob([JSON.stringify(report,null,2)],{type:"application/json"}));
    const link=document.createElement("a");
    link.href=url;
    link.download="analysis-report.json";
    link.click();
    URL.revokeObjectURL(url);
  });
}
