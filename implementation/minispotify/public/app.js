const state = {
  username: "",
  token: "",
  songs: [],
  socket: null
};

const els = {
  authPanel: document.querySelector("#authPanel"),
  loginForm: document.querySelector("#loginForm"),
  usernameInput: document.querySelector("#usernameInput"),
  loginFeedback: document.querySelector("#loginFeedback"),
  dashboard: document.querySelector("#dashboard"),
  songList: document.querySelector("#songList"),
  songCount: document.querySelector("#songCount"),
  searchForm: document.querySelector("#searchForm"),
  searchInput: document.querySelector("#searchInput"),
  resetSearchButton: document.querySelector("#resetSearchButton"),
  audioPlayer: document.querySelector("#audioPlayer"),
  nowPlayingTitle: document.querySelector("#nowPlayingTitle"),
  nowPlayingMeta: document.querySelector("#nowPlayingMeta"),
  activityList: document.querySelector("#activityList"),
  connectionStatus: document.querySelector("#connectionStatus")
};

function apiHeaders() {
  return {
    "Content-Type": "application/json",
    Authorization: `Bearer ${state.token}`
  };
}

async function readJson(response) {
  const payload = await response.json();
  if (!response.ok) {
    throw new Error(payload.message || "Request gagal");
  }
  return payload;
}

async function login(username) {
  const response = await fetch("/api/login", {
    method: "POST",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify({ username })
  });
  return readJson(response);
}

async function fetchSongs() {
  const response = await fetch("/api/songs", {
    headers: apiHeaders()
  });
  return readJson(response);
}

async function searchSongs(query) {
  const response = await fetch(`/api/search?q=${encodeURIComponent(query)}`, {
    headers: apiHeaders()
  });
  return readJson(response);
}

function formatDuration(seconds) {
  const minute = Math.floor(seconds / 60);
  const second = String(seconds % 60).padStart(2, "0");
  return `${minute}:${second}`;
}

function renderSongs(songs) {
  els.songCount.textContent = `${songs.length} lagu tersedia`;
  els.songList.innerHTML = "";

  if (!songs.length) {
    const empty = document.createElement("p");
    empty.textContent = "Tidak ada lagu yang cocok.";
    els.songList.append(empty);
    return;
  }

  for (const song of songs) {
    const card = document.createElement("article");
    card.className = "song-card";

    const title = document.createElement("h3");
    title.textContent = song.title;

    const artist = document.createElement("p");
    artist.textContent = song.artist;

    const meta = document.createElement("p");
    meta.textContent = `${song.genre} - ${formatDuration(song.duration)}`;

    const button = document.createElement("button");
    button.type = "button";
    button.textContent = "Play";
    button.addEventListener("click", () => playSong(song));

    card.append(title, artist, meta, button);
    els.songList.append(card);
  }
}

function playSong(song) {
  els.nowPlayingTitle.textContent = song.title;
  els.nowPlayingMeta.textContent = `${song.artist} - ${song.genre}`;
  els.audioPlayer.src = `${song.streamUrl}?token=${encodeURIComponent(state.token)}`;
  els.audioPlayer.play().catch(() => {
    els.nowPlayingMeta.textContent = `${song.artist} - klik tombol play pada audio player jika autoplay diblokir browser`;
  });

  if (state.socket && state.socket.readyState === WebSocket.OPEN) {
    state.socket.send(JSON.stringify({
      type: "now_playing",
      username: state.username,
      songId: song.id,
      title: song.title
    }));
  }
}

function addActivity(message) {
  const item = document.createElement("li");
  item.textContent = message;
  els.activityList.prepend(item);

  while (els.activityList.children.length > 8) {
    els.activityList.lastElementChild.remove();
  }
}

function connectWebSocket() {
  const protocol = location.protocol === "https:" ? "wss" : "ws";
  state.socket = new WebSocket(`${protocol}://${location.host}`);

  state.socket.addEventListener("open", () => {
    els.connectionStatus.textContent = "Realtime: terhubung";
    els.connectionStatus.classList.add("is-online");
  });

  state.socket.addEventListener("close", () => {
    els.connectionStatus.textContent = "Realtime: terputus";
    els.connectionStatus.classList.remove("is-online");
  });

  state.socket.addEventListener("message", (event) => {
    const data = JSON.parse(event.data);
    if (data.type === "activity" || data.type === "system") {
      addActivity(data.message);
    }
  });
}

els.loginForm.addEventListener("submit", async (event) => {
  event.preventDefault();
  els.loginFeedback.textContent = "";

  try {
    const payload = await login(els.usernameInput.value);
    state.username = payload.data.username;
    state.token = payload.data.token;
    els.authPanel.classList.add("is-hidden");
    els.dashboard.classList.remove("is-disabled");

    const songPayload = await fetchSongs();
    state.songs = songPayload.data;
    renderSongs(state.songs);
  } catch (error) {
    els.loginFeedback.textContent = error.message;
  }
});

els.searchForm.addEventListener("submit", async (event) => {
  event.preventDefault();
  const query = els.searchInput.value.trim();

  try {
    const payload = query ? await searchSongs(query) : await fetchSongs();
    renderSongs(payload.data);
  } catch (error) {
    addActivity(error.message);
  }
});

els.resetSearchButton.addEventListener("click", async () => {
  els.searchInput.value = "";
  const payload = await fetchSongs();
  renderSongs(payload.data);
});

connectWebSocket();
