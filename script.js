// ---- API data: add more entries here any time ----
const APIS = [
  { name: "Jikan", category: "Entertainment", desc: "Unofficial MyAnimeList API for anime and manga details, characters, seasons and rankings.", keyRequired: false, url: "https://jikan.moe/" },
  { name: "AniList", category: "Entertainment", desc: "GraphQL API for anime and manga metadata, staff, characters and user lists.", keyRequired: false, url: "https://anilist.gitbook.io/anilist-apiv2-docs/" },
  { name: "Kitsu", category: "Entertainment", desc: "JSON:API for anime and manga library data, episodes and streaming links.", keyRequired: false, url: "https://kitsu.docs.apiary.io/" },
  { name: "Open-Meteo", category: "Weather", desc: "Weather forecasts, historical weather and climate data with no rate limit for non-commercial use.", keyRequired: false, url: "https://open-meteo.com/" },
  { name: "OpenWeatherMap", category: "Weather", desc: "Current weather, forecasts and historical data for any location worldwide.", keyRequired: true, url: "https://openweathermap.org/api" },
  { name: "WeatherAPI.com", category: "Weather", desc: "Current, forecast and historical weather plus astronomy and sports data.", keyRequired: true, url: "https://www.weatherapi.com/" },
  { name: "RAWG", category: "Entertainment", desc: "Metadata, ratings, screenshots and platforms for over 500,000 video games.", keyRequired: true, url: "https://rawg.io/apidocs" },
  { name: "FreeToGame", category: "Entertainment", desc: "Catalog of free-to-play PC and browser games, filterable by genre and platform.", keyRequired: false, url: "https://www.freetogame.com/api-doc" },
  { name: "Deck of Cards API", category: "Entertainment", desc: "Shuffle and draw from a virtual deck of playing cards for card-game prototypes.", keyRequired: false, url: "https://deckofcardsapi.com/" },
  { name: "Deezer API", category: "Music", desc: "Search tracks, albums and artists, and pull metadata and 30-second previews.", keyRequired: false, url: "https://developers.deezer.com/api" },
  { name: "Jamendo", category: "Music", desc: "Catalog of Creative-Commons music with full track streaming and metadata.", keyRequired: true, url: "https://developer.jamendo.com/v3.0" },
  { name: "Last.fm API", category: "Music", desc: "Scrobbles, artist info, top tracks and listening-history data.", keyRequired: true, url: "https://www.last.fm/api" },
  { name: "Hugging Face Inference API", category: "AI", desc: "Run thousands of hosted text, image and audio models with a single request.", keyRequired: true, url: "https://huggingface.co/docs/api-inference/index" },
  { name: "DeepAI", category: "AI", desc: "Image generation, style transfer, colorization and NLP endpoints with a free tier.", keyRequired: true, url: "https://deepai.org/apis" },
  { name: "TMDB", category: "Movies", desc: "Movies, TV, cast and crew data with a large community-maintained catalog.", keyRequired: true, url: "https://www.themoviedb.org/documentation/api" },
  { name: "OMDb", category: "Movies", desc: "Movie and series details, ratings and poster art, sourced from IMDb.", keyRequired: true, url: "https://www.omdbapi.com/" },
  { name: "CoinGecko", category: "Finance", desc: "Live and historical prices, market caps and volumes for thousands of cryptocurrencies.", keyRequired: false, url: "https://www.coingecko.com/en/api" },
  { name: "Alpha Vantage", category: "Finance", desc: "Stock, forex and crypto time series plus technical indicators.", keyRequired: true, url: "https://www.alphavantage.co/" },
  { name: "TheSportsDB", category: "Sports", desc: "Teams, players, league schedules and artwork for sports around the world.", keyRequired: false, url: "https://www.thesportsdb.com/api.php" },
  { name: "balldontlie", category: "Sports", desc: "NBA player stats, game scores and season data, free and easy to query.", keyRequired: false, url: "https://www.balldontlie.io/" },
  { name: "GNews", category: "News", desc: "Search and headline endpoints covering thousands of news sources worldwide.", keyRequired: true, url: "https://gnews.io/" },
  { name: "NewsAPI", category: "News", desc: "Breaking headlines and historical article search across 80,000+ sources.", keyRequired: true, url: "https://newsapi.org/" },
  { name: "JSONPlaceholder", category: "Dev Tools", desc: "Fake REST endpoints (posts, comments, users) for prototyping without a backend.", keyRequired: false, url: "https://jsonplaceholder.typicode.com/" },
  { name: "Random User Generator", category: "Dev Tools", desc: "Generates realistic fake user profiles for test data — name, address, photo, login.", keyRequired: false, url: "https://randomuser.me/" },
];

const CATEGORIES = ["All", "Entertainment", "Weather", "Music", "AI", "Movies", "Finance", "Sports", "News", "Dev Tools"];

const grid = document.getElementById('grid');
const emptyEl = document.getElementById('empty');
const countEl = document.getElementById('count');
const activeFilterEl = document.getElementById('activeFilter');
const searchEl = document.getElementById('search');
const catRail = document.getElementById('catRail');
const toastEl = document.getElementById('toast');
const menuToggle = document.getElementById('menuToggle');
const mainNav = document.getElementById('mainNav');
const themeToggle = document.getElementById('themeToggle');
const rootEl = document.documentElement;

let state = { q: '', cat: 'All' };
let toastTimer = null;

function applyTheme(theme){
  rootEl.setAttribute('data-theme', theme);
  themeToggle.setAttribute('aria-label', theme === 'dark' ? 'Switch to light mode' : 'Switch to dark mode');
  try{ localStorage.setItem('apivault-theme', theme); }catch(e){}
}

(function initTheme(){
  let saved = null;
  try{ saved = localStorage.getItem('apivault-theme'); }catch(e){}
  applyTheme(saved === 'dark' ? 'dark' : 'light');
})();

themeToggle.addEventListener('click', () => {
  const current = rootEl.getAttribute('data-theme') === 'dark' ? 'dark' : 'light';
  applyTheme(current === 'dark' ? 'light' : 'dark');
});

function renderCategories(){
  catRail.innerHTML = CATEGORIES.map(c => {
    const n = c === 'All' ? APIS.length : APIS.filter(a => a.category === c).length;
    return `<button type="button" class="cat-btn ${state.cat === c ? 'active' : ''}" data-cat="${c}">${c} (${n})</button>`;
  }).join('');
}

function escapeHtml(s){
  return s.replace(/[&<>"']/g, c => ({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]));
}

function render(){
  const q = state.q.trim().toLowerCase();
  const filtered = APIS.filter(a => {
    if (state.cat !== 'All' && a.category !== state.cat) return false;
    if (!q) return true;
    return (a.name + ' ' + a.desc + ' ' + a.category).toLowerCase().includes(q);
  });

  countEl.textContent = filtered.length;
  activeFilterEl.textContent = 'Showing: ' + state.cat + (q ? ` · "${state.q}"` : '');

  if (filtered.length === 0){
    grid.style.display = 'none';
    emptyEl.style.display = 'block';
    return;
  }
  grid.style.display = 'grid';
  emptyEl.style.display = 'none';

  grid.innerHTML = filtered.map((a, i) => `
    <div class="card">
      <div class="card-top">
        <h3>${escapeHtml(a.name)}</h3>
        <span class="cat-pill">${escapeHtml(a.category)}</span>
      </div>
      <p class="desc">${escapeHtml(a.desc)}</p>
      <div class="badges">
        <span class="badge ${a.keyRequired ? 'warn' : 'ok'}">${a.keyRequired ? 'API key required' : 'No key needed'}</span>
      </div>
      <div class="card-actions">
        <a class="btn primary" href="${a.url}" target="_blank" rel="noopener noreferrer">View Docs</a>
        <button type="button" class="btn icon-btn copy-btn" data-url="${a.url}" aria-label="Copy API link">
          <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><rect x="9" y="9" width="12" height="12" rx="2"></rect><path d="M5 15V5a2 2 0 0 1 2-2h10"></path></svg>
        </button>
      </div>
    </div>
  `).join('');
}

function showToast(msg){
  toastEl.textContent = msg;
  toastEl.classList.add('show');
  clearTimeout(toastTimer);
  toastTimer = setTimeout(() => toastEl.classList.remove('show'), 1700);
}

async function copyLink(url){
  try{
    await navigator.clipboard.writeText(url);
    showToast('Link copied');
  }catch(err){
    try{
      const ta = document.createElement('textarea');
      ta.value = url;
      ta.style.position = 'fixed';
      ta.style.opacity = '0';
      document.body.appendChild(ta);
      ta.focus();
      ta.select();
      document.execCommand('copy');
      document.body.removeChild(ta);
      showToast('Link copied');
    }catch(err2){
      showToast('Could not copy — long-press the link instead');
    }
  }
}

catRail.addEventListener('click', e => {
  const btn = e.target.closest('.cat-btn');
  if (!btn) return;
  state.cat = btn.dataset.cat;
  renderCategories();
  render();
});

searchEl.addEventListener('input', e => {
  state.q = e.target.value;
  render();
});

grid.addEventListener('click', e => {
  const btn = e.target.closest('.copy-btn');
  if (!btn) return;
  copyLink(btn.dataset.url);
});

menuToggle.addEventListener('click', () => {
  const open = mainNav.classList.toggle('open');
  menuToggle.setAttribute('aria-expanded', String(open));
});

mainNav.addEventListener('click', e => {
  if (e.target.tagName === 'A') mainNav.classList.remove('open');
});

renderCategories();
render();

// keep the footer copyright year current
document.getElementById('year').textContent = new Date().getFullYear();
