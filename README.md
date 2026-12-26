# WebRTC Peer Demo

[![Tests](https://github.com/Ykpern/webrtc-peer-demo/actions/workflows/tests.yml/badge.svg)](https://github.com/Ykpern/webrtc-peer-demo/actions/workflows/tests.yml)

WebRTC signalling can be difficult to inspect because session descriptions contain technical fields. This manual signalling demo offers a local interface and a limited inventory of media and candidate information.

## How it works

The peer UI creates and accepts signalling descriptions using the browser API. The report parses sample SDP lines into media and candidate types. The independent inventory groups media sections, counts candidate lines and reads supported codec descriptors without including raw candidate addresses in that inventory.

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

## Getting started

**Requirements:** Node.js 22 and a modern browser. The repository has no third-party package installation step.

```sh
git clone https://github.com/Ykpern/webrtc-peer-demo.git
cd webrtc-peer-demo
```

Start the local preview server:

```sh
node preview_server.js 8000
```

Visit <http://127.0.0.1:8000>. Use the application controls or sample data as appropriate, select **Generate report** in the reporting panel and export the report as JSON. Generate a second report to inspect field-level changes.

The reporting function can also run directly against the fixture without a browser:

```sh
node -e "const {analyze}=require('./signaling_report.js'); console.log(JSON.stringify(analyze(require('./examples/scenario.json')),null,2))"
```

## Input and sample results

`signal` contains a JSON description with type and SDP text; the committed fixture uses documentation/example values.

| Field | Shape in the fixture |
| --- | --- |
| `signal` | string |

The shipped input in `examples/scenario.json` is reproduced below.

```json
{
  "signal": "{\"type\":\"offer\",\"sdp\":\"v=0\\nm=audio 9 UDP/TLS/RTP/SAVPF 111\\na=ice-ufrag:demo\\na=candidate:1 1 UDP 1 192.0.2.2 9 typ host\"}"
}
```

### What to look for in the report

The values below come from an actual local run of the shipped fixture. Arrays and long objects are summarized where necessary; the full command output contains every field. Timings, random IDs or platform-dependent measurements can vary.

| Result field | Meaning | Sample result |
| --- | --- | --- |
| `type` | Signalling description type | `"offer"` |
| `candidateTypes` | Candidate counts grouped by type | `{"host": 1}` |
| `engineeringAnalysis.media` | Media and codec inventory | `[{"kind": "audio", "transport": "UDP/TLS/RTP/SAVPF", "payloads": ["111"], "candidates": 1, "codecs": []}]` |

The `engineeringAnalysis` section comes from `sdp_inventory.js`. It uses the assumptions described in the implementation notes above.

### Experiment

Use the shipped sample to generate a diagnostic report, then compare another locally generated test description.

## Repository map

| File or directory | Responsibility |
| --- | --- |
| [`peer_connection.js`](peer_connection.js) | Parse signalling description. |
| [`signaling_report.js`](signaling_report.js) | Parse the current scenario and assemble the primary and independent reports. |
| [`sdp_inventory.js`](sdp_inventory.js) | Inventory media and codecs. |
| [`examples/scenario.json`](examples/scenario.json) | Reproducible input used by the report and tests. |
| `index.html` / `style.css` | Browser interface and responsive styling. |
| `report_history.js` | Bounded in-memory report snapshots and field-level diff. |
| `preview_server.js` | Loopback preview with a static asset allowlist and health endpoint. |
| `test_*` | Standalone core tests plus scenario, analysis and integration verification. |
| `.github/workflows/tests.yml` | CI commands for the repository. |

## Preview and report history

The preview server binds to loopback and serves a fixed set of application files. `GET /api/health` provides a simple local health response. The application runs in the browser, where the reporter keeps a bounded history of up to ten snapshots in memory and computes added, removed or changed fields (including numeric deltas). The history is discarded on page reload.

## Tests

The scenario and `sdp_inventory.js` tests check sample-specific behavior, the merged report and preservation of the input. The report-controller test uses a minimal DOM adapter, while the preview-server test makes real loopback HTTP requests. Report-history tests verify snapshots and field differences.

A regression check from [`test_sdp_inventory.js`](test_sdp_inventory.js) pins the following sample expectations (excerpt):

```javascript
assert.equal(result.media[0].kind,"audio");
assert.equal(result.media[0].candidates,1);
assert.ok(!JSON.stringify(result).includes("192.0.2.2"));
```

Run the same standalone test scripts configured in GitHub Actions:

```sh
node test_peer_connection.js
node test_signaling_report.js
node test_ui.js
node test_sdp_inventory.js
node test_preview_server.js
node test_report_history.js
```

## Scope and trade-offs

Real peer connectivity depends on browser, network, permissions and signalling exchange. The sample tests do not demonstrate a live peer-to-peer call.
