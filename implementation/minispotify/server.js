const crypto = require("crypto");
const fs = require("fs");
const http = require("http");
const path = require("path");

const express = require("express");
const { WebSocketServer } = require("ws");

const app = express();
const server = http.createServer(app);
const wss = new WebSocketServer({ server });

const PORT = Number(process.env.PORT || 3000);
const ROOT_DIR = __dirname;
const MEDIA_DIR = path.join(ROOT_DIR, "media");
const SONGS_PATH = path.join(ROOT_DIR, "data", "songs.json");
const MAX_USERNAME_LENGTH = 32;
const MAX_SEARCH_LENGTH = 80;

const songs = JSON.parse(fs.readFileSync(SONGS_PATH, "utf8"));
const sessions = new Map();

app.use(express.json({ limit: "16kb" }));
app.use(express.static(path.join(ROOT_DIR, "public")));

function publicSong(song) {
  return {
    id: song.id,
    title: song.title,
    artist: song.artist,
    duration: song.duration,
    genre: song.genre,
    streamUrl: `/stream/${song.id}`
  };
}

function normalizeInput(value) {
  return String(value || "").trim();
}

function createToken(username) {
  const random = crypto.randomBytes(18).toString("base64url");
  return `mini_${Buffer.from(username).toString("base64url")}_${random}`;
}

function extractToken(req) {
  const auth = req.get("authorization") || "";
  if (auth.toLowerCase().startsWith("bearer ")) {
    return auth.slice(7).trim();
  }
  return normalizeInput(req.query.token);
}

function requireAuth(req, res, next) {
  const token = extractToken(req);
  if (!token || !sessions.has(token)) {
    return res.status(401).json({
      status: "error",
      message: "Token tidak valid atau belum login"
    });
  }

  req.user = sessions.get(token);
  req.token = token;
  return next();
}

function findSongById(id) {
  return songs.find((song) => song.id === id);
}

app.post("/api/login", (req, res) => {
  const username = normalizeInput(req.body.username);

  if (!username) {
    return res.status(400).json({
      status: "error",
      message: "Username wajib diisi"
    });
  }

  if (username.length > MAX_USERNAME_LENGTH) {
    return res.status(400).json({
      status: "error",
      message: `Username maksimal ${MAX_USERNAME_LENGTH} karakter`
    });
  }

  if (!/^[a-zA-Z0-9_. -]+$/.test(username)) {
    return res.status(400).json({
      status: "error",
      message: "Username hanya boleh berisi huruf, angka, spasi, titik, underscore, dan minus"
    });
  }

  const token = createToken(username);
  sessions.set(token, {
    username,
    createdAt: new Date().toISOString()
  });

  return res.json({
    status: "success",
    data: {
      username,
      token
    }
  });
});

app.get("/api/songs", requireAuth, (req, res) => {
  return res.json({
    status: "success",
    data: songs.map(publicSong)
  });
});

app.get("/api/search", requireAuth, (req, res) => {
  const query = normalizeInput(req.query.q).toLowerCase();

  if (!query) {
    return res.status(400).json({
      status: "error",
      message: "Query pencarian wajib diisi"
    });
  }

  if (query.length > MAX_SEARCH_LENGTH) {
    return res.status(400).json({
      status: "error",
      message: `Query pencarian maksimal ${MAX_SEARCH_LENGTH} karakter`
    });
  }

  const data = songs
    .filter((song) => {
      return (
        song.title.toLowerCase().includes(query) ||
        song.artist.toLowerCase().includes(query) ||
        song.genre.toLowerCase().includes(query)
      );
    })
    .map(publicSong);

  return res.json({
    status: "success",
    data
  });
});

app.get("/stream/:id", requireAuth, (req, res) => {
  const song = findSongById(req.params.id);
  if (!song) {
    return res.status(404).json({
      status: "error",
      message: "Lagu tidak ditemukan"
    });
  }

  const filePath = path.join(MEDIA_DIR, song.file);
  const resolved = path.resolve(filePath);
  if (!resolved.startsWith(path.resolve(MEDIA_DIR) + path.sep) || !fs.existsSync(resolved)) {
    return res.status(404).json({
      status: "error",
      message: "File audio tidak ditemukan"
    });
  }

  const stat = fs.statSync(resolved);
  const range = req.headers.range;
  const commonHeaders = {
    "Content-Type": "audio/wav",
    "Accept-Ranges": "bytes",
    "Cache-Control": "no-store"
  };

  if (range) {
    const match = range.match(/^bytes=(\d*)-(\d*)$/);
    if (!match) {
      return res.status(416).set({
        ...commonHeaders,
        "Content-Range": `bytes */${stat.size}`
      }).end();
    }

    const start = match[1] ? Number(match[1]) : 0;
    const end = match[2] ? Number(match[2]) : stat.size - 1;

    if (start >= stat.size || end >= stat.size || start > end) {
      return res.status(416).set({
        ...commonHeaders,
        "Content-Range": `bytes */${stat.size}`
      }).end();
    }

    res.writeHead(206, {
      ...commonHeaders,
      "Content-Length": end - start + 1,
      "Content-Range": `bytes ${start}-${end}/${stat.size}`
    });

    return fs.createReadStream(resolved, { start, end }).pipe(res);
  }

  res.writeHead(200, {
    ...commonHeaders,
    "Content-Length": stat.size
  });

  return fs.createReadStream(resolved).pipe(res);
});

app.use((req, res) => {
  return res.status(404).json({
    status: "error",
    message: "Endpoint tidak ditemukan"
  });
});

function broadcastActivity(payload, sender) {
  const message = JSON.stringify(payload);
  for (const client of wss.clients) {
    if (client.readyState === client.OPEN && client !== sender) {
      client.send(message);
    }
  }
}

wss.on("connection", (ws) => {
  ws.send(JSON.stringify({
    type: "system",
    message: "Terhubung ke MiniSpotify realtime server"
  }));

  ws.on("message", (raw) => {
    let data;
    try {
      data = JSON.parse(raw.toString());
    } catch (error) {
      ws.send(JSON.stringify({
        type: "error",
        message: "Format pesan WebSocket harus JSON"
      }));
      return;
    }

    if (data.type !== "now_playing") {
      ws.send(JSON.stringify({
        type: "error",
        message: "Tipe pesan WebSocket tidak dikenal"
      }));
      return;
    }

    const username = normalizeInput(data.username).slice(0, MAX_USERNAME_LENGTH);
    const song = findSongById(normalizeInput(data.songId));

    if (!username || !song) {
      ws.send(JSON.stringify({
        type: "error",
        message: "Data now playing tidak valid"
      }));
      return;
    }

    broadcastActivity({
      type: "activity",
      message: `${username} sedang memutar ${song.title}`,
      username,
      songId: song.id,
      title: song.title,
      artist: song.artist,
      timestamp: new Date().toISOString()
    }, ws);
  });
});

server.listen(PORT, () => {
  console.log(`MiniSpotify server berjalan di http://localhost:${PORT}`);
  console.log(`HTTP API dan WebSocket menggunakan port ${PORT}`);
});
