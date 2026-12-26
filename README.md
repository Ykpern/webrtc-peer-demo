# WebRTC Peer Demo

A browser peer-connection demo using explicit manual offer and answer signaling.

## Overview

Requires compatible browsers and user-approved microphone/camera permissions. Manual copy/paste exchanges SDP. Connectivity depends on network topology; no signaling server or TURN relay included.

## Architecture

The frontend consists of semantic HTML, responsive CSS, and a JavaScript model. Pure state-management or validation functions are exported for automated tests. Browser event handlers interact directly with the rendered interface.

## Getting started

From the repository root:

```sh
python -m http.server 8000 --bind 127.0.0.1
```

Open http://127.0.0.1:8000 in a modern browser. The app does not require npm dependencies.

## Project layout

| File | Purpose |
|---|---|
| index.html | Application layout |
| style.css | Responsive styling |
| peer_connection.js | Core logic and interface handlers |
| test_peer_connection.js | Automated model tests |

## Testing

```sh
node test_peer_connection.js
```

The test suite validates the core domain logic independently of the browser. Browser interaction requires manual smoke testing.

## Limitations and extensions

Requires compatible browsers and user-approved microphone/camera permissions. Manual copy/paste exchanges SDP. Connectivity depends on network topology; no signaling server or TURN relay included. Potential extensions include improved accessibility, end-to-end browser tests and a production backend when relevant.

## Advanced reporting dashboard

Inspect pasted SDP structure, media sections, ICE candidate types and description validity. Reports omit raw SDP and addresses.

The additional report panel reads the application's current local state, processes it through an independent data analysis module, and offers an explicit JSON export. No external network requests are required by this feature.

Run both test suites:

    node test_peer_connection.js
    node test_signaling_report.js

The advanced logic lives in signaling_report.js, the reproducible input in examples/scenario.json, and the independent verification in test_signaling_report.js.

The browser-side reporting events can additionally be verified with node test_ui.js. This test exercises the report generation and export controls through a minimal DOM adapter; real browser/device compatibility still requires manual testing.

## Domain-specific architecture

**Privacy-preserving SDP media and codec inventory.** The independent `sdp_inventory.js` analysis runs on the browser's current state and on the sample fixture, with results included under `engineeringAnalysis` in the reporting panel. No external services or dependencies are needed.

| Module | Responsibility |
|---|---|
| `peer_connection.js` | Domain model and interactive application |
| `signaling_report.js` | JSON reporting and export orchestration |
| `sdp_inventory.js` | Privacy-preserving SDP media and codec inventory |
| `test_peer_connection.js`, `test_signaling_report.js` | Core and report checks |
| `test_sdp_inventory.js` | Domain behavior, integration and input immutability |
| `test_ui.js` | Browser report-controller verification |

Run the new analysis suite with `node test_sdp_inventory.js`. The report panel exercises the same function directly in the browser.

## Local preview and report comparisons

Run `node preview_server.js 8000` and open http://127.0.0.1:8000. The loopback preview server serves an explicit asset allowlist and a health endpoint; it does not expose the repository directory. Report generation also maintains an in-memory, bounded history in `report_history.js`. Generate two reports to inspect added, removed and changed fields, including numerical deltas. The history is discarded on reload. `test_preview_server.js` exercises real HTTP requests and `test_report_history.js` verifies snapshot and diff behavior.
