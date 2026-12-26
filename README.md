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
| app.js | Core logic and interface handlers |
| test_app.js | Automated model tests |

## Testing

```sh
node test_app.js
```

The test suite validates the core domain logic independently of the browser. Browser interaction requires manual smoke testing.

## Limitations and extensions

Requires compatible browsers and user-approved microphone/camera permissions. Manual copy/paste exchanges SDP. Connectivity depends on network topology; no signaling server or TURN relay included. Potential extensions include improved accessibility, end-to-end browser tests and a production backend when relevant.

## Advanced reporting dashboard

Inspect pasted SDP structure, media sections, ICE candidate types and description validity. Reports omit raw SDP and addresses.

The additional report panel reads the application's current local state, processes it through an independent data analysis module, and offers an explicit JSON export. No external network requests are required by this feature.

Run both test suites:

    node test_app.js
    node test_advanced.js

The advanced logic lives in advanced.js, the reproducible input in examples/scenario.json, and the independent verification in test_advanced.js.

The browser-side reporting events can additionally be verified with node test_ui.js. This test exercises the report generation and export controls through a minimal DOM adapter; real browser/device compatibility still requires manual testing.
