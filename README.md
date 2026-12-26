# WebRTC Peer Demo

WebRTC signalling can be difficult to inspect because session descriptions contain technical fields. This manual signalling demo offers a local interface and a limited inventory of media and candidate information.

[![Tests](https://github.com/Ykpern/webrtc-peer-demo/actions/workflows/tests.yml/badge.svg)](https://github.com/Ykpern/webrtc-peer-demo/actions/workflows/tests.yml)

## Run the application

**Runtime:** Node.js 22 and a modern browser; no npm installation required.

```sh
git clone https://github.com/Ykpern/webrtc-peer-demo.git
cd webrtc-peer-demo
node preview_server.js 8000
```

Open <http://127.0.0.1:8000>, use the application controls and select **Generate report** in the reporting panel. For a direct terminal run of the sample:

```sh
node -e "const {analyze}=require('./signaling_report.js'); console.log(JSON.stringify(analyze(require('./examples/scenario.json')),null,2))"
```

## Inspect a supplied signaling offer

The fixture includes an audio media declaration and one host candidate. The report identifies it as an offer and counts a candidate; the media inventory summarizes payload and transport without raw candidate addresses.

- Signalling description type: `"offer"` (`type`)
- Candidate counts grouped by type: `{"host": 1}` (`candidateTypes`)
- Media and codec inventory: `[{"kind": "audio", "transport": "UDP/TLS/RTP/SAVPF", "payloads": ["111"], "candidates": 1, "codecs": []}]` (`engineeringAnalysis.media`)

Input from [`examples/scenario.json`](examples/scenario.json):

```json
{
  "signal": "{\"type\":\"offer\",\"sdp\":\"v=0\\nm=audio 9 UDP/TLS/RTP/SAVPF 111\\na=ice-ufrag:demo\\na=candidate:1 1 UDP 1 192.0.2.2 9 typ host\"}"
}
```

`signal` contains a JSON description with type and SDP text; the committed fixture uses documentation/example values.

## Try it yourself

Use the shipped sample to generate a diagnostic report, then compare another locally generated test description.

## Signaling inventory is not media transfer

The peer UI creates and accepts signalling descriptions using the browser API. The report parses sample SDP lines into media and candidate types. The independent inventory groups media sections, counts candidate lines and reads supported codec descriptors without including raw candidate addresses in that inventory.

The offer/answer interface uses browser peer mechanisms, while the parser operates on supplied descriptions. Reading SDP does not mean ICE connectivity, negotiation or media streaming has succeeded.

### SDP media inventory

This chart covers the local signalling diagnostic parser. It counts candidate lines and supported codec fields but does not publish candidate addresses or establish a real peer connection.

```mermaid
flowchart TD
    A["Offer or answer JSON description"] --> B{"Valid type and SDP string?"}
    B -->|No| X["Reject malformed description"]
    B -->|Yes| C["Read next SDP line"]
    C --> D{"Line starts a media section?"}
    D -->|Yes| E["Create media inventory entry"]
    D -->|No| F{"Current media section present?"}
    F -->|No| I["Skip unrelated line"]
    F -->|Yes| G{"Candidate or codec descriptor?"}
    G -->|Candidate| H["Increment candidate count only"]
    G -->|Codec| J["Extract payload, codec name and clock when recognized"]
    G -->|Other| I
    E --> K{"Lines remain?"}
    H --> K
    J --> K
    I --> K
    K -->|Yes| C
    K -->|No| L["Return media and codec inventory"]
```

## Implementation entry points

- [`peer_connection.js`](peer_connection.js) — Parse signalling description. Code: `parseSignal`, `initialize`, `status`, `peer`.
- [`signaling_report.js`](signaling_report.js) — Signalling diagnostics report (scenario orchestration). Code: `baseAnalyze`, `analyze`, `readData`.
- [`sdp_inventory.js`](sdp_inventory.js) — Inventory media and codecs. Code: `inspect`.

## Report snapshots

Generate another report after editing a scenario. [`report_history.js`](report_history.js) compares changed, added and removed fields, including numeric deltas. Ten in-memory snapshots maximum; reload clears them. [`preview_server.js`](preview_server.js) serves [`index.html`](index.html), [`style.css`](style.css) and `GET /api/health`.

## What this prototype does not provide

Real peer connectivity depends on browser, network, permissions and signalling exchange. The sample tests do not demonstrate a live peer-to-peer call.

## Automated checks

Commands in [GitHub Actions](.github/workflows/tests.yml):

```sh
node test_peer_connection.js
node test_signaling_report.js
node test_ui.js
node test_sdp_inventory.js
node test_preview_server.js
node test_report_history.js
```

[`test_sdp_inventory.js`](test_sdp_inventory.js) checks the sample invariants, including:

```javascript
assert.equal(result.media[0].kind,"audio");
assert.equal(result.media[0].candidates,1);
assert.ok(!JSON.stringify(result).includes("192.0.2.2"));
```
