"use strict";
// Loopback-only static preview. Exact allowlisted assets; no directory browsing.
const http = require("node:http");
const fs = require("node:fs/promises");
const path = require("node:path");

const TYPES = {".html":"text/html; charset=utf-8", ".js":"text/javascript; charset=utf-8", ".css":"text/css; charset=utf-8", ".json":"application/json; charset=utf-8"};
const ASSETS = new Set(["index.html", "style.css", "peer_connection.js", "signaling_report.js", "sdp_inventory.js", "report_history.js"]);

function createServer() {
  return http.createServer(async (request, response) => {
    const finish = (status, body, contentType) => {
      const bytes=Buffer.from(body);
      response.writeHead(status, {"Content-Type":contentType,"Content-Length":bytes.length,
        "Cache-Control":"no-store","X-Content-Type-Options":"nosniff", "Referrer-Policy":"no-referrer"});
      response.end(request.method==="HEAD"?undefined:bytes);
    };
    if (!["GET","HEAD"].includes(request.method)) {
      return finish(405, JSON.stringify({error:"Method not allowed"}), TYPES[".json"]);
    }
    // The exact raw path must be present in the allowlist; traversal is not normalized into a valid asset.
    const raw=request.url.split("?")[0];
    if (raw==="/api/health") return finish(200,JSON.stringify({status:"ok",mode:"local preview"}),TYPES[".json"]);
    const name=raw==="/"?"index.html":raw.slice(1);
    if (!ASSETS.has(name)) return finish(404,JSON.stringify({error:"Not found"}),TYPES[".json"]);
    try {
      const bytes=await fs.readFile(path.join(__dirname,name));
      finish(200,bytes,TYPES[path.extname(name)]);
    } catch (error) {
      finish(500,JSON.stringify({error:"Unable to load asset"}),TYPES[".json"]);
    }
  });
}

if (require.main===module) {
  const port=process.argv[2]===undefined?8000:Number(process.argv[2]);
  if (!Number.isInteger(port)||port<1||port>65535) throw Error("Invalid port");
  const server=createServer();
  server.listen(port,"127.0.0.1",()=>console.log(`Open http://127.0.0.1:${port}`));
}
module.exports={createServer};
