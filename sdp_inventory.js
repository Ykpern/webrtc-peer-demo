// Privacy-preserving SDP media and codec inventory.
(function () {
"use strict";
function inspect({signal}) {
  const description=typeof signal==="string"?JSON.parse(signal):signal;
  if(!["offer","answer"].includes(description.type)||typeof description.sdp!=="string") throw Error("Invalid signal");
  const media=[];let current=null;
  for(const line of description.sdp.split(/\r?\n/)) {
    if(line.startsWith("m=")) {
      const [kind,,transport,...payloads]=line.slice(2).split(/\s+/);
      current={kind,transport,payloads,candidates:0,codecs:[]};media.push(current);
    } else if(current&&line.startsWith("a=candidate:")) current.candidates++;
    else if(current&&line.startsWith("a=rtpmap:")) {
      const codec=line.match(/^a=rtpmap:(\d+)\s+([\w-]+)\/(\d+)/);
      if(codec) current.codecs.push({payload:codec[1],name:codec[2],clock:Number(codec[3])});
    }
  }
  return {type:description.type,media};
}
if (typeof module !== "undefined") module.exports = { inspect };
else globalThis.projectInsight = inspect;
})();
