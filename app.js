"use strict";

function parseSignal(text, type) {
  const signal = JSON.parse(text);
  if (signal.type !== type || typeof signal.sdp !== "string") throw new Error("Invalid " + type);
  return signal;
}

function initialize() {
  const $ = id => document.getElementById(id);
  let connection = null;
  let stream = null;

  function status(text) {
    $("status").textContent = text;
  }

  function peer() {
    if (!connection) {
      connection = new RTCPeerConnection();
      connection.ontrack = event => { $("remote").srcObject = event.streams[0]; };
      connection.onconnectionstatechange = () => status(connection.connectionState);
      if (stream) stream.getTracks().forEach(track => connection.addTrack(track, stream));
    }
    return connection;
  }

  async function waitForIce() {
    if (connection.iceGatheringState === "complete") return;
    await new Promise(resolve => {
      const timeout = setTimeout(finish, 12000);
      function finish() {
        clearTimeout(timeout);
        if (connection) connection.removeEventListener("icegatheringstatechange", changed);
        resolve();
      }
      function changed() {
        if (connection.iceGatheringState === "complete") finish();
      }
      connection.addEventListener("icegatheringstatechange", changed);
    });
  }

  async function output(description) {
    await connection.setLocalDescription(description);
    await waitForIce();
    $("signal").value = JSON.stringify(connection.localDescription);
    status("Signaling message ready for the consenting peer");
  }

  function disconnect() {
    if (connection) connection.close();
    connection = null;
    if (stream) stream.getTracks().forEach(track => track.stop());
    stream = null;
    $("local").srcObject = null;
    $("remote").srcObject = null;
    status("Disconnected");
  }

  $("media").onclick = async () => {
    try {
      if (connection) throw new Error("Enable media before creating a connection");
      if (stream) return;
      stream = await navigator.mediaDevices.getUserMedia({ video: true, audio: true });
      $("local").srcObject = stream;
      status("Media ready");
    } catch (error) { status(error.message); }
  };

  $("offer").onclick = async () => {
    try {
      peer();
      await output(await connection.createOffer());
    } catch (error) { status(error.message); }
  };
  $("answer").onclick = async () => {
    try {
      peer();
      await connection.setRemoteDescription(parseSignal($("signal").value, "offer"));
      await output(await connection.createAnswer());
    } catch (error) { status(error.message); }
  };
  $("apply").onclick = async () => {
    try {
      await peer().setRemoteDescription(parseSignal($("signal").value, "answer"));
    } catch (error) { status(error.message); }
  };
  const stop = $("disconnect");
  if (stop) stop.onclick = disconnect;
  window.addEventListener("pagehide", disconnect);
}

if (typeof module !== "undefined") module.exports = { parseSignal };
if (typeof document !== "undefined") initialize();
