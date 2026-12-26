const assert = require("node:assert/strict");
const { parseSignal } = require("./peer_connection.js");
assert.deepEqual(parseSignal('{"type":"offer","sdp":"demo"}', "offer"), {type:"offer",sdp:"demo"});
assert.throws(() => parseSignal('{"type":"answer","sdp":"demo"}', "offer"));
assert.throws(() => parseSignal('{"type":"offer"}', "offer"));
assert.throws(() => parseSignal("not JSON", "answer"));
assert.equal(parseSignal('{"type":"answer","sdp":"demo"}', "answer").type, "answer");
console.log("Signaling model tests passed");
