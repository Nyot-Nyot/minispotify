const { WebSocket } = require("ws");

const base = "http://127.0.0.1:3000";

async function json(path, opts = {}) {
  const response = await fetch(base + path, opts);
  let body = null;
  try {
    body = await response.json();
  } catch (error) {
    body = null;
  }
  return { status: response.status, body };
}

function assert(condition, message) {
  if (!condition) {
    throw new Error(message);
  }
}

function once(target, event) {
  return new Promise((resolve) => target.once(event, resolve));
}

async function run() {
  const noToken = await json("/api/songs");
  console.log("NO_TOKEN", noToken.status, noToken.body.status);
  assert(noToken.status === 401, "GET /api/songs tanpa token harus 401");

  const emptyLogin = await json("/api/login", {
    method: "POST",
    headers: { "content-type": "application/json" },
    body: JSON.stringify({ username: "" })
  });
  console.log("EMPTY_LOGIN", emptyLogin.status, emptyLogin.body.status);
  assert(emptyLogin.status === 400, "Login kosong harus 400");

  const login = await json("/api/login", {
    method: "POST",
    headers: { "content-type": "application/json" },
    body: JSON.stringify({ username: "dzaki" })
  });
  console.log("LOGIN", login.status, login.body.status, Boolean(login.body.data.token));
  assert(login.status === 200 && login.body.data.token, "Login valid harus menghasilkan token");

  const token = login.body.data.token;
  const headers = { authorization: `Bearer ${token}` };

  const songs = await json("/api/songs", { headers });
  console.log("SONGS", songs.status, songs.body.data.length);
  assert(songs.status === 200 && songs.body.data.length === 3, "Daftar lagu harus berisi 3 item");

  const search = await json("/api/search?q=ocean", { headers });
  console.log("SEARCH", search.status, search.body.data[0].id);
  assert(search.status === 200 && search.body.data[0].id === "song-1", "Search ocean harus menemukan song-1");

  const emptySearch = await json("/api/search?q=", { headers });
  console.log("EMPTY_SEARCH", emptySearch.status, emptySearch.body.status);
  assert(emptySearch.status === 400, "Search kosong harus 400");

  const badStream = await fetch(`${base}/stream/not-found?token=${encodeURIComponent(token)}`);
  console.log("BAD_STREAM", badStream.status);
  assert(badStream.status === 404, "Stream songId tidak valid harus 404");

  const stream = await fetch(`${base}/stream/song-1?token=${encodeURIComponent(token)}`);
  console.log("STREAM", stream.status, stream.headers.get("content-type"), Number(stream.headers.get("content-length")) > 0);
  assert(stream.status === 200, "Stream song-1 harus 200");
  assert(stream.headers.get("content-type").includes("audio/wav"), "Content-Type stream harus audio/wav");

  const rangeStream = await fetch(`${base}/stream/song-1?token=${encodeURIComponent(token)}`, {
    headers: { range: "bytes=0-99" }
  });
  console.log("RANGE_STREAM", rangeStream.status, rangeStream.headers.get("content-range"));
  assert(rangeStream.status === 206, "Range request stream harus 206");
  assert(rangeStream.headers.get("content-range").startsWith("bytes 0-99/"), "Content-Range harus sesuai request");

  const ws1 = new WebSocket("ws://127.0.0.1:3000");
  const ws2 = new WebSocket("ws://127.0.0.1:3000");
  await Promise.all([once(ws1, "open"), once(ws2, "open")]);

  const activity = new Promise((resolve, reject) => {
    const timer = setTimeout(() => reject(new Error("WebSocket activity tidak diterima")), 1500);
    ws2.on("message", (message) => {
      const data = JSON.parse(message);
      if (data.type === "activity") {
        clearTimeout(timer);
        resolve(data);
      }
    });
  });

  ws1.send(JSON.stringify({
    type: "now_playing",
    username: "dzaki",
    songId: "song-1",
    title: "Ocean Lights"
  }));

  const data = await activity;
  console.log("WS_ACTIVITY", data.songId, data.message.includes("Ocean Lights"));
  assert(data.songId === "song-1", "WebSocket harus broadcast song-1");

  ws1.close();
  ws2.close();
  await Promise.all([once(ws1, "close"), once(ws2, "close")]);
}

run()
  .then(() => {
    console.log("SMOKE_TEST passed");
  })
  .catch((error) => {
    console.error(error);
    process.exitCode = 1;
  });
