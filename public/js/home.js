// Sample data
const SONGS = [
  { title: "Blinding Lights", artist: "The Weeknd", img: "assets/song1.jpg" },
  { title: "Levitating", artist: "Dua Lipa", img: "assets/song2.jpg" },
  { title: "Stay", artist: "Justin Bieber", img: "assets/song3.jpg" },
  { title: "Industry Baby", artist: "Lil Nas X", img: "assets/song4.jpg" }
];
const PLAYLISTS = [
  { title: "Chill Hits", desc: "Relax and unwind.", img: "assets/playlist1.jpg" },
  { title: "Workout Mix", desc: "Get pumped!", img: "assets/playlist2.jpg" },
  { title: "Classic Rock", desc: "Rock legends.", img: "assets/playlist3.jpg" }
];
const ACTIVITIES = [
  "Recently played: Blinding Lights by The Weeknd",
  "You liked: Workout Mix Playlist",
  "Followed: Dua Lipa",
  "Played: Classic Rock"
];

// Router
const mainContent = document.getElementById('main-content');
function loadPage(page) {
  if (page === 'home') renderHome();
  else if (page === 'search') renderSearch();
  else if (page === 'library') renderLibrary();
}

// Sidebar nav listeners
document.querySelectorAll('.sidebar nav a').forEach(link => {
  link.onclick = e => {
    e.preventDefault();
    const page = link.dataset.page;
    loadPage(page);
    document.querySelectorAll('.sidebar nav a').forEach(l => l.classList.remove('active'));
    link.classList.add('active');
  }
});
loadPage('home');

// Home page
function renderHome() {
  mainContent.innerHTML = `
    <div class="home-feature">
      <div class="home-discover">
        <h1>Welcome back!</h1>
        <p>Discover new playlists, revisit your favorites, or see what’s trending today.</p>
        <div class="hero-playlist-list">
          ${PLAYLISTS.map(p => `
            <div class="hero-playlist-item">
              <img src="${p.img}" alt="">
              <span>${p.title}</span>
            </div>`).join('')}
        </div>
      </div>
      <div class="home-activity">
        <h3>Activity Feed</h3>
        <ul class="home-activity-list">
          ${ACTIVITIES.map(a => `<li>${a}</li>`).join('')}
        </ul>
      </div>
    </div>
    <section class="featured-section">
      <h2>Featured Playlists</h2>
      <div class="featured-grid">
        ${PLAYLISTS.map(p => `
          <div class="playlist-card">
            <img src="${p.img}" alt="">
            <div class="playlist-title">${p.title}</div>
            <div class="desc">${p.desc}</div>
          </div>`).join('')}
      </div>
    </section>
  `;
}

// Search page with toggle songs/playlists and filtering
function renderSearch() {
  let searchType = 'songs';
  let searchTerm = '';
  mainContent.innerHTML = `
    <div class="search-top">
      <input class="search-input" type="text" placeholder="Search songs or playlists..."/>
      <div class="search-switch">
        <button data-type="songs" class="active">Songs</button>
        <button data-type="playlists">Playlists</button>
      </div>
    </div>
    <div id="search-results"></div>
  `;

  function renderResults() {
    let html = '';
    let data = searchType === 'songs' ? SONGS : PLAYLISTS;
    if (searchTerm) {
      data = data.filter(item => 
        item.title.toLowerCase().includes(searchTerm.toLowerCase()) || 
        (item.artist && item.artist.toLowerCase().includes(searchTerm.toLowerCase())) ||
        (item.desc && item.desc.toLowerCase().includes(searchTerm.toLowerCase()))
      );
    }
    if (searchType === 'songs') {
      html = `<div class="songs-grid">${data.map(s => `
        <div class="song-card">
          <img src="${s.img}" alt="">
          <div class="song-title">${s.title}</div>
          <div class="artist">${s.artist}</div>
        </div>`).join('')}</div>`;
    } else {
      html = `<div class="playlist-grid">${data.map(p => `
        <div class="playlist-card">
          <img src="${p.img}" alt="">
          <div class="playlist-title">${p.title}</div>
          <div class="desc">${p.desc}</div>
        </div>`).join('')}</div>`;
    }
    document.getElementById('search-results').innerHTML = html;
  }

  renderResults();

  mainContent.querySelectorAll('.search-switch button').forEach(btn => {
    btn.onclick = () => {
      searchType = btn.getAttribute('data-type');
      mainContent.querySelectorAll('.search-switch button').forEach(b => b.classList.remove('active'));
      btn.classList.add('active');
      renderResults();
    };
  });

  mainContent.querySelector('.search-input').oninput = (e) => {
    searchTerm = e.target.value;
    renderResults();
  };
}

// Library page - show all playlists
function renderLibrary() {
  mainContent.innerHTML = `
    <div class="header-bar">
      <h1>Your Library</h1>
      <div class="profile"><img src="assets/profile.jpg" alt=""/><span>User</span></div>
    </div>
    <section>
      <h2>All Playlists</h2>
      <div class="library-grid">
        ${PLAYLISTS.map(pl => `
          <div class="playlist-card">
            <img src="${pl.img}" alt="">
            <div class="playlist-title">${pl.title}</div>
            <div class="desc">${pl.desc}</div>
          </div>
        `).join('')}
      </div>
    </section>
  `;
}

// Music player controls
const audio = document.getElementById('audio-player');
const playBtn = document.getElementById('play');
let playing = false;

playBtn.onclick = function() {
  if (playing) {
    audio.pause();
    playBtn.textContent = '►';
  } else {
    audio.play();
    playBtn.textContent = '⏸';
  }
  playing = !playing;
};

audio.addEventListener('timeupdate', function() {
  const seekbar = document.getElementById('seekbar');
  seekbar.value = (audio.currentTime / audio.duration) * 100 || 0;
});
document.getElementById('seekbar').addEventListener('input', function(e) {
  audio.currentTime = (e.target.value / 100) * audio.duration;
});
document.getElementById('prev').onclick = function() { /* prev logic */ };
document.getElementById('next').onclick = function() { /* next logic */ };
