const assert=require("node:assert/strict");
const {createServer}=require("./preview_server.js");

(async()=>{
  const server=createServer();
  await new Promise(resolve=>server.listen(0,"127.0.0.1",resolve));
  const base=`http://127.0.0.1:${server.address().port}`;
  try {
    const home=await fetch(base);
    assert.equal(home.status,200);
    const html=await home.text();
    assert.ok(html.includes("peer_connection.js"));
    for(const name of ["peer_connection.js","signaling_report.js","sdp_inventory.js","report_history.js","style.css"]) {
      const asset=await fetch(`${base}/${name}`);
      assert.equal(asset.status,200); assert.ok((await asset.text()).length>0);
    }
    const health=await fetch(`${base}/api/health`);
    assert.equal((await health.json()).status,"ok");
    assert.equal((await fetch(`${base}/README.md`)).status,404);
    assert.equal((await fetch(base,{method:"POST"})).status,405);
    assert.equal((await fetch(base,{method:"HEAD"})).status,200);
    console.log("Preview HTTP integration checks passed");
  } finally {
    await new Promise(resolve=>server.close(resolve));
  }
})().catch(error=>{console.error(error);process.exitCode=1;});
