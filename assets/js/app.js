(function () {
  'use strict';

  const DATA = window.DASHBOARD;
  window.CITY_LAYERS = window.CITY_LAYERS || {};
  const CITY_LAYERS = window.CITY_LAYERS;
  const AUTH = window.IUSWDMP_AUTH;
  const APP_SCRIPT = document.currentScript;
  const APP_VERSION = APP_SCRIPT && APP_SCRIPT.src
    ? new URL(APP_SCRIPT.src, window.location.href).searchParams.get('v') || ''
    : '';
  let session = null;
  let eventsWired = false;

  const BASEMAPS = {
    streets: {
      url: 'https://{s}.tile.openstreetmap.org/{z}/{x}/{y}.png',
      options: {
        maxZoom: 19,
        attribution: '&copy; <a href="https://www.openstreetmap.org/copyright" target="_blank" rel="noopener">OpenStreetMap</a> contributors'
      }
    },
    satellite: {
      url: 'https://server.arcgisonline.com/ArcGIS/rest/services/World_Imagery/MapServer/tile/{z}/{y}/{x}',
      options: {
        maxZoom: 19,
        attribution: 'Tiles &copy; Esri &mdash; Source: Esri, Maxar, Earthstar Geographics, and the GIS User Community'
      }
    },
    satelliteLabels: {
      url: 'https://server.arcgisonline.com/ArcGIS/rest/services/Reference/World_Boundaries_and_Places/MapServer/tile/{z}/{y}/{x}',
      options: { maxZoom: 19, attribution: '' }
    }
  };

  const LAYER_DEFAULTS = {
    ortho: false,
    dsm: false,
    drains: false,
    namedDrains: false,
    floodHotspots: false,
    cad: false,
    cadLevels: false,
    gcp: false,
    tbm: false,
    static: false,
    surveyPoints: false,
    resurveyPoints: false,
    photos: false,
    resurveyPhotos: false,
    blocks: false,
    wards: false,
    catchment: false,
    subcatchments: false,
    microCatchments: false,
    wdtChannels: false,
    outer: true,
    buffer: false
  };

  const state = {
    currentCity: null,
    map: null,
    coverageMap: null,
    layers: null,
    layerGroups: {},
    tileLayers: [],
    basemap: 'streets',
    landingScroll: 0,
    restoredScroll: false
  };

  const el = {};

  /* ---------------------------------------------------------------------- */
  /* Utilities                                                              */
  /* ---------------------------------------------------------------------- */

  const HTML_ESCAPES = { '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' };

  function escapeHtml(value) {
    return String(value == null ? '' : value).replace(/[&<>"']/g, (ch) => HTML_ESCAPES[ch]);
  }

  function formatNumber(value, digits) {
    if (value == null || Number.isNaN(Number(value))) return '—';
    const d = digits == null ? 1 : digits;
    return new Intl.NumberFormat('en-IN', {
      minimumFractionDigits: 0,
      maximumFractionDigits: d
    }).format(Number(value));
  }

  function formatKm(value) {
    if (value == null) return '—';
    const d = value < 10 ? 2 : value < 1000 ? 1 : 0;
    return formatNumber(value, d);
  }

  const SUBCATCHMENT_TAG_COLORS = {
    Nagdeo_River_Catchment: '#2563eb',
    Dhamola_River_Catchment: '#16a34a',
    Paondhoi_River_Catchment: '#f59e0b',
    Open_Field_Catchment: '#a855f7',
    WDT: '#facc15',
    'SubBasin-1': '#2563eb',
    'SubBasin-2': '#16a34a',
    'SubBasin-3': '#f59e0b',
    'SubBasin-4': '#a855f7',
    'Sub-Basin1': '#2563eb',
    'Sub-Basin2': '#16a34a',
    'Sub-Basin3': '#f59e0b',
    'Sub-Basin4': '#a855f7',
    'Sub-Basin5': '#ef4444',
    'Sub-Basin6': '#0ea5e9',
    'Sub-Basin7': '#14b8a6',
    'Sub-Basin8': '#f97316',
    'Sub-Basin9': '#84cc16',
    'Sub-Basin10': '#ec4899',
    'Sub-Basin11': '#8b5cf6',
    'Sub-Basin12': '#eab308',
    Unclassified: '#94a3b8'
  };

  function subcatchmentTagColor(tag) {
    return SUBCATCHMENT_TAG_COLORS[tag] || '#facc15';
  }

  function prettySubcatchmentTag(tag) {
    if (!tag) return 'Unclassified';
    return String(tag).replace(/_Catchment$/i, '').replace(/_/g, ' ');
  }

  function formatPct(value) {
    if (value == null || Number.isNaN(Number(value))) return '—';
    const rounded = Math.round(Number(value) * 10) / 10;
    return Number.isInteger(rounded) ? String(rounded) : rounded.toFixed(1);
  }

  function pctLabel(value) {
    return value == null ? '—' : formatPct(value) + '%';
  }

  function formatDate(isoDate) {
    if (!isoDate) return '—';
    const date = new Date(isoDate + 'T00:00:00');
    if (Number.isNaN(date.getTime())) return isoDate;
    return new Intl.DateTimeFormat('en-GB', { day: 'numeric', month: 'short', year: 'numeric' }).format(date);
  }

  function getCity(id) {
    return DATA && DATA.cities ? DATA.cities.find((city) => city.id === id) : null;
  }

  function ringMarkup(pct, size, variant) {
    const stroke = variant === 'xl' ? 7 : 6;
    const radius = (size - stroke) / 2;
    const circumference = 2 * Math.PI * radius;
    const safePct = pct == null ? null : Math.max(0, Math.min(100, Number(pct)));
    const offset = safePct == null ? circumference : circumference * (1 - safePct / 100);
    return `<div class="ring-wrap ring-${variant || 'sm'} ${safePct == null ? 'is-empty' : ''}" style="--ring-size:${size}px;--ring-circ:${circumference};--ring-offset:${offset}" role="img" aria-label="${safePct == null ? 'No progress data' : 'Overall progress ' + formatPct(safePct) + ' percent'}">
      <svg viewBox="0 0 ${size} ${size}" aria-hidden="true">
        <circle class="ring-track" cx="${size / 2}" cy="${size / 2}" r="${radius}"></circle>
        ${safePct == null ? '' : `<circle class="ring-value" cx="${size / 2}" cy="${size / 2}" r="${radius}"></circle>`}
      </svg>
      <div class="ring-label">${safePct == null ? '<b>—</b>' : `<b>${formatPct(safePct)}</b><small>%</small>`}</div>
    </div>`;
  }

  function barMarkup(pct, tone) {
    const width = pct == null ? 0 : Math.max(0, Math.min(100, Number(pct)));
    return `<div class="bar ${tone ? 'bar-' + tone : ''}" role="progressbar" aria-valuemin="0" aria-valuemax="100" aria-valuenow="${formatPct(width)}"><span style="--bar-width:${width}%"></span></div>`;
  }

  function icon(id, className) {
    return `<svg class="icon ${className || ''}" aria-hidden="true"><use href="#i-${id}"></use></svg>`;
  }

  function readout(city) {
    if (!city) return '';
    if (city.area) {
      const kml = city.area.kml != null ? city.area.kml : city.area.rfp;
      return `${formatNumber(kml, 2)} sq km`;
    }
    return 'Area awaited';
  }

  /* ---------------------------------------------------------------------- */
  /* App setup                                                              */
  /* ---------------------------------------------------------------------- */

  function allowedCityIds() {
    if (!session) return [];
    if (session.role === 'admin' || (session.cities || []).includes('*')) {
      return DATA.cities.map((city) => city.id);
    }
    const allowed = new Set(session.cities || []);
    return DATA.cities.filter((city) => allowed.has(city.id)).map((city) => city.id);
  }

  function allowedCities() {
    const allowed = new Set(allowedCityIds());
    return DATA.cities.filter((city) => allowed.has(city.id));
  }

  function canAccessCity(cityId) {
    return allowedCityIds().includes(cityId);
  }

  function loadLayerScript(key) {
    return new Promise((resolve, reject) => {
      const script = document.createElement('script');
      const suffix = APP_VERSION ? '?v=' + encodeURIComponent(APP_VERSION) : '';
      script.src = 'data/layers/' + key + '.js' + suffix;
      script.async = false;
      script.onload = () => resolve();
      script.onerror = () => reject(new Error('Could not load the ' + key + ' map data.'));
      document.body.appendChild(script);
    });
  }

  async function ensureLayers(keys) {
    const missing = Array.from(new Set(keys.filter(Boolean))).filter((key) => !CITY_LAYERS[key]);
    await Promise.all(missing.map(loadLayerScript));
  }

  function showAuthGate(message) {
    document.body.classList.add('auth-locked');
    if (el.appLoader) el.appLoader.hidden = true;
    if (el.authGate) el.authGate.hidden = false;
    if (el.authUser) el.authUser.hidden = true;
    if (el.authLogout) el.authLogout.hidden = true;
    if (el.authError) {
      el.authError.textContent = message || '';
      el.authError.hidden = !message;
    }
    if (el.authPassword) {
      el.authPassword.value = '';
      el.authPassword.focus();
    }
  }

  function updateAuthChrome() {
    if (!session) return;
    if (el.authUser) {
      el.authUser.textContent = session.role === 'admin' ? 'Super admin' : session.label;
      el.authUser.hidden = false;
    }
    if (el.authLogout) el.authLogout.hidden = false;
  }

  async function startDashboard() {
    if (!session || !allowedCities().length) {
      throw new Error('No city access is assigned to this password.');
    }
    document.body.classList.remove('auth-locked');
    if (el.authGate) el.authGate.hidden = true;
    if (el.appLoader) el.appLoader.hidden = false;
    applyMeta();
    buildCitySelect();
    if (!eventsWired) {
      wireEvents();
      eventsWired = true;
    }
    updateAuthChrome();
    try {
      await ensureLayers(allowedCities().map((city) => city.layerKey));
      route();
    } finally {
      if (el.appLoader) el.appLoader.hidden = true;
    }
  }

  function wireAuthEvents() {
    if (!el.authForm || el.authForm.dataset.wired === 'true') return;
    el.authForm.dataset.wired = 'true';
    el.authForm.addEventListener('submit', handleAuthSubmit);
    el.authToggle.addEventListener('click', () => {
      const showing = el.authPassword.type === 'text';
      el.authPassword.type = showing ? 'password' : 'text';
      el.authToggle.textContent = showing ? 'Show' : 'Hide';
      el.authToggle.setAttribute('aria-label', showing ? 'Show password' : 'Hide password');
      el.authPassword.focus();
    });
    el.authLogout.addEventListener('click', () => {
      AUTH.logout();
      session = null;
      window.location.hash = '#/';
      window.location.reload();
    });
  }

  async function handleAuthSubmit(event) {
    event.preventDefault();
    if (!el.authPassword) return;
    const password = el.authPassword.value.trim();
    if (!password) {
      el.authError.textContent = 'Enter your password.';
      el.authError.hidden = false;
      el.authPassword.focus();
      return;
    }
    el.authError.hidden = true;
    const originalLabel = el.authSubmit.textContent;
    el.authSubmit.disabled = true;
    el.authSubmit.textContent = 'Checking password…';
    try {
      const nextSession = await AUTH.login(password);
      if (!nextSession) {
        el.authError.textContent = 'Incorrect password. Please try again.';
        el.authError.hidden = false;
        el.authPassword.select();
        return;
      }
      session = nextSession;
      el.authSubmit.textContent = 'Loading dashboard…';
      await startDashboard();
    } catch (error) {
      AUTH.logout();
      session = null;
      showAuthGate(error && error.message ? error.message : 'Unable to open the dashboard.');
    } finally {
      el.authSubmit.disabled = false;
      el.authSubmit.textContent = originalLabel;
    }
  }

  async function init() {
    cacheDom();
    if (!DATA || !Array.isArray(DATA.cities)) {
      renderDataError();
      return;
    }
    if (!AUTH) {
      showAuthGate('Access control could not be loaded. Please refresh the page.');
      return;
    }
    wireAuthEvents();
    session = AUTH.getSession();
    if (!session) {
      showAuthGate();
      return;
    }
    try {
      await startDashboard();
    } catch (error) {
      AUTH.logout();
      session = null;
      showAuthGate(error && error.message ? error.message : 'Unable to load the dashboard data.');
    }
  }

  function applyMeta() {
    const latest = DATA.meta.latestReport || '';
    const topbar = document.getElementById('topbar-report');
    if (topbar) topbar.textContent = latest;
  }

  function cacheDom() {
    el.landing = document.getElementById('landing');
    el.cityView = document.getElementById('city-view');
    el.cityGrid = document.getElementById('city-grid');
    el.summaryGrid = document.getElementById('summary-grid');
    el.coverageMap = document.getElementById('coverage-map');
    el.cityTitle = document.getElementById('city-title');
    el.citySub = document.getElementById('city-sub');
    el.citySelect = document.getElementById('city-select');
    el.progressTitle = document.getElementById('progress-title');
    el.layersBody = document.getElementById('layers-body');
    el.layersFoot = document.getElementById('layers-foot');
    el.progressBody = document.getElementById('progress-body');
    el.map = document.getElementById('map');
    el.mapEmpty = document.getElementById('map-empty');
    el.mobileBackdrop = document.getElementById('mobile-backdrop');
    el.authGate = document.getElementById('auth-gate');
    el.authForm = document.getElementById('auth-form');
    el.authPassword = document.getElementById('auth-password');
    el.authToggle = document.getElementById('auth-toggle');
    el.authError = document.getElementById('auth-error');
    el.authSubmit = document.getElementById('auth-submit');
    el.authUser = document.getElementById('auth-user');
    el.authLogout = document.getElementById('auth-logout');
    el.appLoader = document.getElementById('app-loader');
  }

  function renderDataError() {
    if (el.cityGrid) {
      el.cityGrid.innerHTML = '<div class="data-error"><strong>Dashboard data not loaded.</strong><p>Check that <code>data/cities.js</code> is present and loads before <code>assets/js/app.js</code>.</p></div>';
    }
  }

  function buildCitySelect() {
    const cities = allowedCities();
    el.citySelect.innerHTML = cities
      .map((city) => `<option value="${escapeHtml(city.id)}">${escapeHtml(city.name)}${city.status === 'awaiting' ? ' — data awaited' : ''}</option>`)
      .join('');
    el.citySelect.addEventListener('change', () => {
      window.location.hash = '#/city/' + el.citySelect.value;
    });
    const tools = el.citySelect.closest('.city-head-tools');
    if (tools) tools.hidden = cities.length <= 1;
  }

  function wireEvents() {
    window.addEventListener('hashchange', route);
    window.addEventListener('resize', debounce(() => {
      if (state.map) {
        state.map.invalidateSize();
      }
      if (state.coverageMap) {
        state.coverageMap.invalidateSize();
        const cities = allowedCities();
        if (cities.length) {
          state.coverageMap.fitBounds(
            L.latLngBounds(cities.map((city) => city.coords)),
            { padding: [48, 48], maxZoom: 8 }
          );
        }
      }
    }, 150));

    document.getElementById('open-layers').addEventListener('click', () => openDrawer('layers'));
    document.getElementById('open-progress').addEventListener('click', () => openDrawer('progress'));
    el.mobileBackdrop.addEventListener('click', closeDrawers);
    document.querySelectorAll('[data-close-panel]').forEach((button) => {
      button.addEventListener('click', closeDrawers);
    });

    document.getElementById('fit-map').addEventListener('click', fitMap);
    document.querySelectorAll('[data-map-action]').forEach((button) => {
      button.addEventListener('click', () => {
        if (!state.map) return;
        const action = button.dataset.mapAction;
        if (action === 'in') state.map.zoomIn();
        else if (action === 'out') state.map.zoomOut();
        else fitMap();
      });
    });

    document.addEventListener('keydown', (event) => {
      if (event.key === 'Escape') closeDrawers();
    });
  }

  function debounce(fn, delay) {
    let timer;
    return function () {
      window.clearTimeout(timer);
      timer = window.setTimeout(fn, delay);
    };
  }

  /* ---------------------------------------------------------------------- */
  /* Routing                                                                */
  /* ---------------------------------------------------------------------- */

  function route() {
    const match = window.location.hash.match(/^#\/city\/([a-z0-9-]+)/i);
    if (match) {
      if (!canAccessCity(match[1])) {
        window.location.hash = '#/';
        return;
      }
      if (getCity(match[1])) {
        showCity(match[1]);
        return;
      }
    }
    showLanding();
  }

  function showLanding() {
    if (state.currentCity) {
      state.landingScroll = window.scrollY;
      state.restoredScroll = true;
    }
    state.currentCity = null;
    destroyMap();
    destroyCoverageMap();
    document.body.classList.remove('is-city', 'drawer-open');
    el.cityView.hidden = true;
    el.landing.hidden = false;
    renderLanding();
    document.title = 'Dashboard for Survey Progress';
    if (state.restoredScroll) {
      requestAnimationFrame(() => window.scrollTo(0, state.landingScroll));
      state.restoredScroll = false;
    } else {
      window.scrollTo(0, 0);
    }
  }

  function showCity(id) {
    if (!canAccessCity(id)) {
      window.location.hash = '#/';
      return;
    }
    const city = getCity(id);
    if (!city) {
      window.location.hash = '#/';
      return;
    }
    if (!state.currentCity) {
      state.landingScroll = window.scrollY;
    }
    state.currentCity = city;
    destroyCoverageMap();
    document.body.classList.add('is-city');
    document.body.classList.remove('drawer-open');
    el.landing.hidden = true;
    el.cityView.hidden = false;
    closeDrawers();
    setCityHeader(city);
    renderLayersPanel(city);
    renderProgressPanel(city);
    window.scrollTo(0, 0);
    document.title = city.name + ' · Survey Progress';
    requestAnimationFrame(() => {
      requestAnimationFrame(() => initMap(city));
    });
  }

  function setCityHeader(city) {
    el.cityTitle.textContent = city.name;
    const bits = [];
    if (city.area) bits.push(readout(city));
    if (city.outfalls != null) bits.push(city.outfalls + ' outfalls');
    if (city.reportPeriod) bits.push('WPR ' + city.reportPeriod);
    el.citySub.textContent = city.status === 'reporting' ? bits.join(' · ') : 'No weekly report received';
    el.citySelect.value = city.id;
    el.progressTitle.textContent = city.name;
  }

  /* ---------------------------------------------------------------------- */
  /* Landing page                                                           */
  /* ---------------------------------------------------------------------- */

  function renderLanding() {
    renderSummary();
    renderCityGrid(DATA.cities);
    observeReveal(el.landing);
    requestAnimationFrame(() => initCoverageMap());
  }

  function renderSummary() {
    if (!el.summaryGrid) return;
    const cities = allowedCities();
    let totalDrain = 0;
    let uav = 0;
    let dgps = 0;
    let gcp = 0;
    let tbm = 0;

    cities.forEach((city) => {
      const components = city.components || {};
      const primary = Number(components.primary && components.primary.done) || 0;
      const secondary = Number(components.secondary && components.secondary.done) || 0;
      const tertiary = Number(components.tertiary && components.tertiary.done) || 0;
      const combined = Number(components.secondaryTertiary && components.secondaryTertiary.done) || 0;
      const separated = secondary + tertiary;
      totalDrain += primary + (separated > 0 ? separated : combined);

      if (components.lidar && components.lidar.unit === 'sq km' && components.lidar.done != null) {
        uav += Number(components.lidar.done);
      }
      if (components.gcp && components.gcp.done != null) {
        gcp += Number(components.gcp.done);
      }

      const layers = city.layerKey ? CITY_LAYERS[city.layerKey] : null;
      if (layers && layers.surveyPoints && layers.surveyPoints.count) {
        dgps += layers.surveyPoints.count;
      }
      if (layers && layers.stats && layers.stats.tbm) {
        tbm += layers.stats.tbm;
      }
    });

    const cards = [
      ['Total Drains Surveyed', formatNumber(totalDrain, 0), 'km', 'drain'],
      ['UAV Area Covered', formatNumber(uav, 0), 'sq km', 'uav'],
      ['Survey Points Surveyed', formatNumber(dgps, 0), 'points', 'dgps'],
      ['GCP Points', formatNumber(gcp, 0), 'points', 'gcp'],
      ['TBM Marked', formatNumber(tbm, 0), 'points', 'tbm']
    ];

    el.summaryGrid.innerHTML = cards.map(([label, value, unit, tone]) => `
      <div class="summary-card summary-${tone}" data-reveal>
        <span class="summary-label">${label}</span>
        <span class="summary-value">${value}${unit ? `<small>${unit}</small>` : ''}</span>
      </div>`).join('');
  }

  function renderCityGrid(cities) {
    el.cityGrid.innerHTML = cities.map((city, index) => cityCard(city, index, !canAccessCity(city.id))).join('');
  }

  function cityCard(city, index, locked) {
    if (locked) {
      return `<div class="city-card-simple city-card-locked" data-reveal style="--delay:${index * 45}ms" aria-label="${escapeHtml(city.name)} — restricted access">
        <span class="simple-card-name">${escapeHtml(city.name)}</span>
        <span class="simple-card-stats" aria-hidden="true">
          <span class="simple-stat">
            <span class="simple-stat-label">Drains Surveyed</span>
            <span class="simple-stat-value">•••<small> km</small></span>
          </span>
          <span class="simple-stat">
            <span class="simple-stat-label">Rover Units</span>
            <span class="simple-stat-value">•••<small> units</small></span>
          </span>
        </span>
        <span class="locked-overlay">${icon('lock')}<b>${escapeHtml(city.name)}</b><small>Restricted access</small></span>
      </div>`;
    }
    const components = city.components || {};
    const primary = Number(components.primary && components.primary.done) || 0;
    const secondary = Number(components.secondary && components.secondary.done) || 0;
    const tertiary = Number(components.tertiary && components.tertiary.done) || 0;
    const combined = Number(components.secondaryTertiary && components.secondaryTertiary.done) || 0;
    const separated = secondary + tertiary;
    const drains = primary + (separated > 0 ? separated : combined);
    const team = city.surveyTeam || {};
    return `<a class="city-card-simple" href="#/city/${escapeHtml(city.id)}" data-reveal style="--delay:${index * 45}ms" aria-label="Open ${escapeHtml(city.name)} dashboard">
      <span class="simple-card-arrow">${icon('arrow')}</span>
      <span class="simple-card-name">${escapeHtml(city.name)}</span>
      <span class="simple-card-stats">
        <span class="simple-stat">
          <span class="simple-stat-label">Drains Surveyed</span>
          <span class="simple-stat-value">${formatNumber(drains, 1)}<small> km</small></span>
        </span>
        <span class="simple-stat">
          <span class="simple-stat-label">Rover Units</span>
          <span class="simple-stat-value">${formatNumber(team.rovers, 0)}<small> units</small></span>
        </span>
      </span>
    </a>`;
  }

  function initCoverageMap() {
    if (!el.coverageMap || el.landing.hidden || typeof L === 'undefined') return;
    destroyCoverageMap();
    el.coverageMap.innerHTML = '';

    const map = L.map(el.coverageMap, {
      zoomControl: true,
      scrollWheelZoom: false,
      attributionControl: true
    });
    state.coverageMap = map;

    const googleLayer = L.tileLayer('https://{s}.google.com/vt/lyrs=s&hl=en&x={x}&y={y}&z={z}', {
      subdomains: ['mt0', 'mt1', 'mt2', 'mt3'],
      maxZoom: 20,
      attribution: 'Imagery &copy;2026 Google'
    }).addTo(map);

    // If Google tiles are blocked, fall back to an OSM basemap so the
    // locator map still works.
    let googleErrors = 0;
    let fellBack = false;
    googleLayer.on('tileerror', () => {
      googleErrors += 1;
      if (fellBack || googleErrors < 4) return;
      fellBack = true;
      map.removeLayer(googleLayer);
      L.tileLayer('https://{s}.tile.openstreetmap.org/{z}/{x}/{y}.png', {
        maxZoom: 19,
        attribution: '&copy; <a href="https://www.openstreetmap.org/copyright" target="_blank" rel="noopener">OpenStreetMap</a> contributors'
      }).addTo(map);
    });

    const labelPositions = {
      firozabad: 'bottom',
      shahjahanpur: 'right',
      saharanpur: 'top',
      moradabad: 'right',
      meerut: 'right',
      ghaziabad: 'left'
    };

    const cities = allowedCities();
    cities.forEach((city) => {
      const position = labelPositions[city.id] || 'bottom';
      const marker = L.marker(city.coords, {
        keyboard: true,
        title: city.name,
        icon: L.divIcon({
          className: 'coverage-pin-wrap',
          html: `<span class="coverage-pin"></span><span class="coverage-pin-label label-${position}">${escapeHtml(city.name)}</span>`,
          iconSize: [24, 24],
          iconAnchor: [12, 12]
        })
      }).addTo(map);
      marker.on('click', () => {
        window.location.hash = '#/city/' + city.id;
      });
    });

    const bounds = L.latLngBounds(cities.map((city) => city.coords));
    map.fitBounds(bounds, { padding: [48, 48], maxZoom: 8 });
    window.setTimeout(() => {
      if (state.coverageMap === map) map.invalidateSize();
    }, 100);
  }

  function destroyCoverageMap() {
    if (state.coverageMap) {
      state.coverageMap.remove();
      state.coverageMap = null;
    }
  }

  function observeReveal(root) {
    const nodes = root.querySelectorAll('[data-reveal]');
    if (!('IntersectionObserver' in window)) {
      nodes.forEach((node) => node.classList.add('is-visible'));
      return;
    }
    const observer = new IntersectionObserver((entries) => {
      entries.forEach((entry) => {
        if (entry.isIntersecting) {
          entry.target.classList.add('is-visible');
          observer.unobserve(entry.target);
        }
      });
    }, { threshold: 0.08, rootMargin: '0px 0px -30px 0px' });
    nodes.forEach((node) => observer.observe(node));
    // Make sure content is never left hidden if the observer does not fire
    // (print, full-page capture, or a very fast scroll).
    window.setTimeout(() => {
      nodes.forEach((node) => node.classList.add('is-visible'));
      observer.disconnect();
    }, 1200);
  }

  /* ---------------------------------------------------------------------- */
  /* City: progress panel                                                   */
  /* ---------------------------------------------------------------------- */

  function renderProgressPanel(city) {
    el.progressTitle.textContent = city.name;
    if (!city.components) {
      el.progressBody.innerHTML = emptyProgressMarkup(city);
      return;
    }

    const c = city.components;
    const cards = [];

    const km = (value) => (value == null ? null : formatKm(value));
    const points = (value) => (value == null ? null : formatNumber(value, 0));
    const sqkm = (value) => (value == null ? null : formatNumber(value, 1));

    if (c.primary) {
      const primaryDone = c.primary.decimals != null
        ? formatNumber(c.primary.done, Number(c.primary.decimals))
        : km(c.primary.done);
      cards.push(metricCard('Primary Drain', primaryDone, 'km', km(c.primary.planned), 'km', c.primary.pct, '#0057ff'));
    }

    const secondaryDone = c.secondary && c.secondary.done != null ? Number(c.secondary.done) : null;
    const tertiaryDone = c.tertiary && c.tertiary.done != null ? Number(c.tertiary.done) : null;
    const combinedDone = c.secondaryTertiary && c.secondaryTertiary.done != null
      ? Number(c.secondaryTertiary.done)
      : null;

    if (secondaryDone != null || tertiaryDone != null) {
      const total = (secondaryDone || 0) + (tertiaryDone || 0);
      const decimalsOf = (value, fallback) => {
        if (value == null) return fallback;
        const text = String(value);
        return text.includes('.') ? Math.min(3, text.split('.')[1].length) : 0;
      };
      const totalDecimals = Math.max(
        c.secondary && c.secondary.decimals != null ? Number(c.secondary.decimals) : decimalsOf(secondaryDone, 1),
        c.tertiary && c.tertiary.decimals != null ? Number(c.tertiary.decimals) : decimalsOf(tertiaryDone, 1)
      );
      cards.push(metricCard('Secondary &amp; Tertiary', formatNumber(total, totalDecimals), 'km', null, '', null, '#ff7a00'));
    } else if (combinedDone != null) {
      const decimals = c.secondaryTertiary.decimals != null ? Number(c.secondaryTertiary.decimals) : null;
      const combinedLabel = decimals != null ? formatNumber(combinedDone, decimals) : km(combinedDone);
      const combinedPct = c.secondaryTertiary.pct != null ? Number(c.secondaryTertiary.pct) : null;
      cards.push(metricCard('Secondary &amp; Tertiary', combinedLabel, 'km', null, '', combinedPct, '#ff7a00'));
    }

    if (c.gcp) {
      cards.push(metricCard('GCP Points', points(c.gcp.done), 'points', points(c.gcp.planned), 'points', c.gcp.pct, '#d94f70'));
    }
    if (c.static) {
      cards.push(metricCard('Static Points', points(c.static.done), 'points', points(c.static.planned), 'points', c.static.pct, '#6d5aa8'));
    }
    if (c.tbm) {
      cards.push(metricCard('TBM Marked', points(c.tbm.done), 'benchmarks', points(c.tbm.planned), 'benchmarks', c.tbm.pct, '#6d5aa8'));
    }

    if (city.lidarCard !== false) {
      if (c.lidar && c.lidar.unit === 'sq km') {
        cards.push(metricCard('LiDAR Survey', sqkm(c.lidar.done), 'sq km', sqkm(c.lidar.planned), 'sq km', c.lidar.pct, '#0e7490'));
      } else if (c.lidar) {
        cards.push(metricCard('LiDAR Survey', 'Not started', '', null, '', 0, '#0e7490', 'Status'));
      }
    }

    if (city.aerialSurvey) {
      cards.push(statusCard(city.aerialSurvey.label || 'Aerial Survey', city.aerialSurvey.status, '#0e7490'));
    }

    if (city.surveyTeam) {
      cards.push(surveyTeamCard(city.surveyTeam));
    }

    el.progressBody.innerHTML = `
      <div class="progress-wpr"><span>Latest WPR</span><b>${escapeHtml(city.reportPeriod || '')}</b></div>
      <div class="metric-card-list">${cards.join('')}</div>`;
  }

  function metricCard(label, done, doneUnit, target, targetUnit, pct, color, doneLabel) {
    const hasTarget = target != null;
    return `<div class="metric-card" style="--accent:${color}">
      <div class="metric-card-head">
        <span class="metric-card-title"><i></i>${label}</span>
        ${pct != null ? `<b class="metric-card-pct">${pctLabel(pct)}</b>` : ''}
      </div>
      <div class="metric-card-values ${hasTarget ? '' : 'single'}">
        <div class="metric-card-value">
          <span>${doneLabel || 'Done'}</span>
          <b>${escapeHtml(done)}${doneUnit ? `<small>${escapeHtml(doneUnit)}</small>` : ''}</b>
        </div>
        ${hasTarget ? `<div class="metric-card-value">
          <span>Estimated</span>
          <b>${escapeHtml(target)}${targetUnit ? `<small>${escapeHtml(targetUnit)}</small>` : ''}</b>
        </div>` : ''}
      </div>
    </div>`;
  }

  function statusCard(label, value, color) {
    return `<div class="metric-card" style="--accent:${color}">
      <div class="metric-card-head">
        <span class="metric-card-title"><i></i>${label}</span>
      </div>
      <div class="metric-card-status">${escapeHtml(value)}</div>
    </div>`;
  }

  function surveyTeamCard(team) {
    const value = (number) => (number == null ? '—' : formatNumber(number, 0));
    return `<div class="metric-card metric-card-team" style="--accent:#0e7490">
      <div class="metric-card-head">
        <span class="metric-card-title"><i></i>Survey Team</span>
      </div>
      <div class="metric-team">
        <div><span>Rovers</span><b>${value(team.rovers)}</b></div>
        <div><span>Base</span><b>${value(team.base)}</b></div>
        <div><span>Members</span><b>${value(team.members)}</b></div>
      </div>
    </div>`;
  }

  function secondaryTertiaryMarkup(c) {
    if (c.secondary && c.secondary.done != null && c.tertiary && c.tertiary.done != null) {
      const total = c.secondary.done + c.tertiary.done;
      const secondaryShare = total ? (c.secondary.done / total) * 100 : 0;
      const tertiaryShare = total ? (c.tertiary.done / total) * 100 : 0;
      return `<div class="metric-block">
        <div class="metric-head">
          <span><i class="key key-slate"></i>Secondary &amp; tertiary</span>
          <b>${formatKm(total)} km</b>
        </div>
        <div class="stack-bar" role="img" aria-label="Secondary ${formatKm(c.secondary.done)} km and tertiary ${formatKm(c.tertiary.done)} km mapped">
          <span class="seg-amber" style="width:${secondaryShare}%"></span>
          <span class="seg-slate" style="width:${tertiaryShare}%"></span>
        </div>
        <div class="legend-row">
          <span><i class="key key-amber"></i>Secondary ${formatKm(c.secondary.done)} km</span>
          <span><i class="key key-slate"></i>Tertiary ${formatKm(c.tertiary.done)} km</span>
        </div>
        <div class="metric-meta"><span>Length mapped</span><span>Target not notified</span></div>
      </div>`;
    }
    if (c.secondaryTertiary && c.secondaryTertiary.done != null) {
      return `<div class="metric-block">
        <div class="metric-head">
          <span><i class="key key-slate"></i>Secondary &amp; tertiary</span>
          <b>${formatKm(c.secondaryTertiary.done)} km</b>
        </div>
        <div class="length-row"><span class="length-pill">${formatKm(c.secondaryTertiary.done)} km mapped</span><span class="muted">target not notified</span></div>
        ${c.secondaryTertiary.note ? `<p class="metric-note">${escapeHtml(c.secondaryTertiary.note)}</p>` : ''}
      </div>`;
    }
    return `<div class="metric-block">
      <div class="metric-head"><span><i class="key key-slate"></i>Secondary &amp; tertiary</span><b>—</b></div>
      <p class="metric-note">Length not reported in the latest WPR.</p>
    </div>`;
  }

  function timelineMarkup(city) {
    if (!city.milestones || !city.milestones.length) {
      return emptyTimelineMarkup();
    }
    return `<div class="timeline-intro">
      <p>Reported milestones and correspondence from the latest weekly progress report. Pending items stay visible until closed.</p>
    </div>
    <ol class="timeline">
      ${city.milestones.map((item) => `<li class="timeline-item ${escapeHtml(item.status || 'done')}">
        <span class="timeline-dot" aria-hidden="true"></span>
        <div class="timeline-copy">
          <span class="timeline-date">${escapeHtml(item.date)}</span>
          <p>${escapeHtml(item.label)}</p>
        </div>
      </li>`).join('')}
    </ol>`;
  }

  function emptyProgressMarkup(city) {
    return `<div class="empty-panel">
      <span class="empty-icon">${icon('chart')}</span>
      <p class="eyebrow">Data awaited</p>
      <h3>No weekly progress report yet</h3>
      <p>No WPR or survey figures for ${escapeHtml(city.name)} were found in the supplied workspace.</p>
      <ul class="check-list">
        <li>Primary, secondary and tertiary drain lengths</li>
        <li>GCP, static point and LiDAR coverage</li>
        <li>Drone survey blocks</li>
      </ul>
      <p class="empty-note">The dashboard will populate when the city's WPR and GIS layers are added.</p>
    </div>`;
  }

  function emptyTimelineMarkup() {
    return `<div class="empty-panel compact">
      <span class="empty-icon">${icon('grid')}</span>
      <h3>No milestones reported</h3>
      <p>The timeline will populate from the first weekly progress report.</p>
    </div>`;
  }

  /* ---------------------------------------------------------------------- */
  /* City: layers panel                                                     */
  /* ---------------------------------------------------------------------- */

  function renderLayersPanel(city) {
    const data = city.layerKey ? CITY_LAYERS[city.layerKey] : null;
    const available = data && data.layers;

    if (!available) {
      el.layersBody.innerHTML = `
        ${basicInfoMarkup(city, null, false)}
        <div class="layer-empty">
          <span class="empty-icon">${icon('layers')}</span>
          <h3>Layers awaited</h3>
          <p>No boundary or survey GIS files were supplied for ${escapeHtml(city.name)}.</p>
        </div>
        <div class="layer-group">
          <p class="layer-group-title">Boundaries</p>
          ${layerRow('wards', 'Ward Boundary', 'No data received', 'poly', '#a16207', '', false)}
          ${layerRow('outer', city.outerLabel || 'Outer Boundary', 'No data received', 'poly', '#0b1f2a', '', false)}
          ${layerRow('buffer', 'Buffer Area', 'No data received', 'poly', '#c77d2a', '', false)}
        </div>
        <div class="layer-group">
          <p class="layer-group-title">Survey layers</p>
          ${layerRow('drains', 'Drains Surveyed', 'No data received', 'line', '#0057ff', '', false)}
          ${city.gcpAvailable !== false ? layerRow('gcp', 'GCP Marked', 'No data received', 'dot', '#d94f70', '', false) : ''}
          ${layerRow('tbm', 'TBM', 'No data received', 'diamond', '#6d5aa8', '', false)}
          ${city.blocksAvailable !== false ? layerRow('blocks', 'Drone Survey Blocks', 'No data received', 'poly', '#00c2ff', '', false) : ''}
        </div>`;
      el.layersFoot.innerHTML = basemapMarkup();
      wireBasemapButtons();
      return;
    }

    const layers = data.layers;
    const stats = data.stats || {};
    const counts = {
      drains: (layers.drains.features || []).length,
      namedDrains: layers.namedDrains && layers.namedDrains.features ? layers.namedDrains.features.length : 0,
      floodHotspots: layers.floodHotspots && layers.floodHotspots.features ? layers.floodHotspots.features.length : 0,
      cad: layers.cad && layers.cad.features ? layers.cad.features.length : 0,
      cadLevels: layers.cadLevels && layers.cadLevels.features ? layers.cadLevels.features.length : 0,
      gcp: (layers.gcp.features || []).length,
      tbm: (layers.tbm.features || []).length,
      static: (layers.static && layers.static.features ? layers.static.features : []).length,
      surveyPoints: data.surveyPoints && data.surveyPoints.count ? data.surveyPoints.count : 0,
      resurveyPoints: (layers.resurveyPoints && layers.resurveyPoints.features ? layers.resurveyPoints.features : []).length,
      photos: (layers.photos && layers.photos.features ? layers.photos.features : []).length,
      resurveyPhotos: (layers.resurveyPhotos && layers.resurveyPhotos.features ? layers.resurveyPhotos.features : []).length,
      blocks: (layers.blocks.features || []).length,
      wards: (layers.wards.features || []).length,
      outer: (layers.outer.features || []).length,
      buffer: (layers.buffer.features || []).length,
      catchment: (layers.catchment && layers.catchment.features ? layers.catchment.features : []).length,
      subcatchments: (layers.subcatchments && layers.subcatchments.features ? layers.subcatchments.features : []).length,
      microCatchments: (layers.microCatchments && layers.microCatchments.features ? layers.microCatchments.features : []).length,
      wdtChannels: (layers.wdtChannels && layers.wdtChannels.features ? layers.wdtChannels.features : []).length
    };
    const outerArea = layers.outer.features[0] && layers.outer.features[0].properties.area_sqkm;
    const bufferArea = layers.buffer.features[0] && layers.buffer.features[0].properties.area_sqkm;
    const catchmentArea = layers.catchment && layers.catchment.features[0] && layers.catchment.features[0].properties.area_sqkm;
    const wardSample = layers.wards.features.length > 0 && layers.wards.features.every((feature) => feature.properties.sample);
    const drainClasses = new Set((layers.drains.features || []).map((feature) => feature.properties.hierarchy));
    const floodCategories = new Map();
    for (const feature of (layers.floodHotspots && layers.floodHotspots.features ? layers.floodHotspots.features : [])) {
      const category = feature.properties.category;
      if (category && feature.properties.color && !floodCategories.has(category)) {
        floodCategories.set(category, feature.properties.color);
      }
    }
    const cadCategories = new Map();
    for (const feature of (layers.cad && layers.cad.features ? layers.cad.features : [])) {
      const category = feature.properties.category;
      if (category && feature.properties.color && !cadCategories.has(category)) {
        cadCategories.set(category, feature.properties.color);
      }
    }
    const subcatchmentTags = new Set((layers.subcatchments && layers.subcatchments.features ? layers.subcatchments.features : [])
      .map((feature) => feature.properties.tag)
      .filter(Boolean));
    const subcatchmentTagColors = new Map();
    for (const feature of (layers.subcatchments && layers.subcatchments.features ? layers.subcatchments.features : [])) {
      const tag = feature.properties.tag;
      if (tag && feature.properties.color && !subcatchmentTagColors.has(tag)) {
        subcatchmentTagColors.set(tag, feature.properties.color);
      }
    }
    const wardFormat = data.wardSource === 'SHP' ? 'SHP' : 'KML';
    const gcpProgress = city.components && city.components.gcp ? city.components.gcp.done : null;
    const gcpCount = gcpProgress != null ? gcpProgress : counts.gcp;
    const floodStats = data.floodHotspotStats;
    const floodCopy = counts.floodHotspots > 0 && floodStats && floodStats.surveyed
      ? `${formatNumber(counts.floodHotspots, 0)} locations · ${formatNumber(floodStats.surveyed, 0)} surveyed`
      : `${formatNumber(counts.floodHotspots, 0)} locations`;

    el.layersBody.innerHTML = `
      ${basicInfoMarkup(city, counts.wards, wardSample)}
      <div class="layer-group">
        <p class="layer-group-title">Boundaries</p>
        ${layerRow('wards', 'Ward Boundary', `${formatNumber(counts.wards, 0)} wards · ${wardFormat}`, 'poly', '#a16207', '', counts.wards > 0)}
        ${layerRow('outer', city.outerLabel || 'Outer Boundary', `${formatNumber(outerArea, 2)} sq km`, 'poly', '#0b1f2a', '', counts.outer > 0)}
        ${counts.buffer > 0 ? layerRow('buffer', 'Buffer Area', `${formatNumber(bufferArea, 2)} sq km`, 'poly', '#c77d2a', '', true) : ''}
        ${counts.catchment > 0 ? layerRow('catchment', 'Catchment Boundary', `${formatNumber(catchmentArea, 2)} sq km`, 'poly', '#7c3aed', '', true) : ''}
        ${counts.subcatchments > 0 ? layerRow('subcatchments', 'Subcatchments', `${formatNumber(counts.subcatchments, 0)} polygons · ${formatNumber(data.subcatchmentStats && data.subcatchmentStats.area_sqkm, 2)} sq km`, 'poly', '#facc15', '', true) : ''}
        ${counts.subcatchments > 0 && subcatchmentTags.size > 1 ? `<div class="layer-sublegend" aria-label="Subcatchment tags">
          ${Array.from(subcatchmentTags).sort((a, b) => a.localeCompare(b, undefined, { numeric: true })).map((tag) => `<span><i class="line-key" style="border-top-color:${subcatchmentTagColors.get(tag) || subcatchmentTagColor(tag)}"></i>${escapeHtml(prettySubcatchmentTag(tag))}</span>`).join('')}
        </div>` : ''}
        ${counts.microCatchments > 0 ? layerRow('microCatchments', 'Micro Catchment', `${formatNumber(counts.microCatchments, 0)} polygons · ${formatNumber(data.microCatchmentStats && data.microCatchmentStats.area_sqkm, 2)} sq km`, 'poly', '#0d9488', '', true) : ''}
      </div>
      <div class="layer-group">
        <p class="layer-group-title">Survey layers</p>
        ${data.ortho
          ? layerRow('ortho', 'Ortho Image', `${formatNumber(data.ortho.resolution_m, 2)} m/px · ortho`, 'raster', '#8b5cf6', 'ORTHO', true)
          : ''}
        ${data.dsm
          ? layerRow('dsm', 'DSM Surface', `${formatNumber(data.dsm.resolution_m, 2)} m/px · ${formatNumber(data.dsm.stretch[0], 0)}–${formatNumber(data.dsm.stretch[1], 0)} m`, 'raster', '#7a9a62', 'DSM', true)
          : ''}
        ${layerRow('drains', 'Drains Surveyed', `${formatNumber(counts.drains, 0)} segments`, 'line', '#0057ff', '', counts.drains > 0)}
        ${counts.drains && data.drainClassification !== false ? `<div class="layer-sublegend" aria-label="Drain hierarchy colours">
          ${drainClasses.has('Primary') ? '<span><i class="line-key line-primary"></i>Primary</span>' : ''}
          ${drainClasses.has('Secondary') ? '<span><i class="line-key line-secondary"></i>Secondary</span>' : ''}
          ${drainClasses.has('Tertiary') ? '<span><i class="line-key line-tertiary"></i>Tertiary</span>' : ''}
          ${drainClasses.has('Natural Stream') ? '<span><i class="line-key line-natural"></i>Natural Stream</span>' : ''}
          ${drainClasses.has('Unclassified') ? '<span><i class="line-key line-unclassified"></i>Unclassified</span>' : ''}
        </div>` : ''}
        ${counts.floodHotspots > 0 ? layerRow('floodHotspots', 'Flood Hotspots', floodCopy, 'dot', '#dc2626', '', true) : ''}
        ${counts.floodHotspots > 0 && floodCategories.size > 1 ? `<div class="layer-sublegend" aria-label="Flood hotspot categories">
          ${Array.from(floodCategories.entries()).map(([category, color]) => `<span><i class="line-key" style="border-top-color:${color}"></i>${escapeHtml(category)}</span>`).join('')}
        </div>` : ''}
        ${counts.cad > 0 ? layerRow('cad', 'CAD Drawing', `${formatNumber(counts.cad, 0)} features`, 'line', '#64748b', '', true) : ''}
        ${counts.cad > 0 && cadCategories.size > 1 ? `<div class="layer-sublegend" aria-label="CAD drawing categories">
          ${Array.from(cadCategories.entries()).map(([category, color]) => `<span><i class="line-key" style="border-top-color:${color}"></i>${escapeHtml(category)}</span>`).join('')}
        </div>` : ''}
        ${counts.cadLevels > 0 ? layerRow('cadLevels', 'CAD Levels', `${formatNumber(counts.cadLevels, 0)} levels`, 'dot', '#0f766e', '', true) : ''}
        ${counts.wdtChannels > 0 ? layerRow('wdtChannels', 'WDT Channels', `${formatNumber(counts.wdtChannels, 0)} channels · ${formatNumber(data.wdtStats && data.wdtStats.length_km, 1)} km`, 'line', '#1d4ed8', '', true) : ''}
        ${counts.namedDrains > 0 ? layerRow('namedDrains', 'Primary Drains & Outfalls', `${formatNumber(data.namedDrainsStats.segments, 0)} segments · ${formatNumber(data.namedDrainsStats.points, 0)} points`, 'line', '#0f766e', '', true) : ''}
        ${counts.gcp > 0 ? layerRow('gcp', 'GCP Marked', `${formatNumber(gcpCount, 0)} points`, 'dot', '#d94f70', '', true) : ''}
        ${counts.tbm > 0 ? layerRow('tbm', 'TBM', `${formatNumber(counts.tbm, 0)} benchmark${counts.tbm === 1 ? '' : 's'}`, 'diamond', '#6d5aa8', '', true) : ''}
        ${counts.static > 0 ? layerRow('static', 'Static Points', `${formatNumber(counts.static, 0)} points`, 'dot', '#14b8a6', '', true) : ''}
        ${counts.surveyPoints > 0 ? layerRow('surveyPoints', 'Survey Points', `${formatNumber(counts.surveyPoints, 0)} DGPS points`, 'dot', '#0284c7', '', true) : ''}
        ${counts.resurveyPoints > 0 ? layerRow('resurveyPoints', 'Resurvey Points', `${formatNumber(counts.resurveyPoints, 0)} points`, 'dot', '#f97316', 'RESURVEY', true) : ''}
        ${counts.photos > 0 ? layerRow('photos', 'Survey Photos', `${formatNumber(counts.photos, 0)} photos`, 'dot', '#e11d48', '', true) : ''}
        ${counts.resurveyPhotos > 0 ? layerRow('resurveyPhotos', 'Resurvey Photos', `${formatNumber(counts.resurveyPhotos, 0)} photos`, 'dot', '#a855f7', 'RESURVEY', true) : ''}
        ${counts.blocks > 0 ? layerRow('blocks', 'Drone Survey Blocks', `${formatNumber(counts.blocks, 0)} blocks`, 'poly', '#00c2ff', '', true) : ''}
      </div>`;

    el.layersFoot.innerHTML = basemapMarkup();
    wireBasemapButtons();
  }

  function basicInfoMarkup(city, wardCount, wardSample) {
    const area = city.area ? (city.area.kml != null ? city.area.kml : city.area.rfp) : null;
    return `<div class="basic-info">
      <p class="panel-label">Basic information</p>
      <div class="basic-info-grid">
        <div class="basic-info-tile">
          <span>No. of Wards</span>
          <b>${wardCount != null ? formatNumber(wardCount, 0) : '—'}</b>
          ${wardSample ? '<small>sample</small>' : ''}
        </div>
        <div class="basic-info-tile">
          <span>Area (Sq. km)</span>
          <b>${area != null ? formatNumber(area, 2) : '—'}</b>
        </div>
      </div>
    </div>`;
  }

  function layerRow(key, label, copy, type, color, tag, available) {
    return `<label class="layer-row ${available ? '' : 'is-disabled'}" data-layer-row="${escapeHtml(key)}">
      <span class="layer-swatch swatch-${escapeHtml(type)}" style="--swatch:${escapeHtml(color)}" aria-hidden="true"></span>
      <span class="layer-copy">
        <b>${escapeHtml(label)}${tag ? `<em class="tag">${escapeHtml(tag)}</em>` : ''}</b>
        <small>${escapeHtml(copy)}</small>
      </span>
      <span class="switch">
        <input type="checkbox" data-layer-input="${escapeHtml(key)}" ${available ? '' : 'disabled'} aria-label="Toggle ${escapeHtml(label)}">
        <span class="switch-ui" aria-hidden="true"></span>
      </span>
    </label>`;
  }

  function basemapMarkup() {
    return `<div class="basemap-block">
      <span class="panel-label">Basemap</span>
      <div class="segmented" role="group" aria-label="Basemap">
        <button type="button" data-basemap="streets" class="${state.basemap === 'streets' ? 'is-active' : ''}">${icon('grid')} Streets</button>
        <button type="button" data-basemap="satellite" class="${state.basemap === 'satellite' ? 'is-active' : ''}">${icon('satellite')} Satellite</button>
      </div>
    </div>`;
  }

  function wireBasemapButtons() {
    document.querySelectorAll('[data-basemap]').forEach((button) => {
      button.addEventListener('click', () => setBasemap(button.dataset.basemap));
    });
  }

  /* ---------------------------------------------------------------------- */
  /* Map                                                                    */
  /* ---------------------------------------------------------------------- */

  function destroyMap() {
    if (state.map) {
      state.map.remove();
      state.map = null;
    }
    state.layers = null;
    state.layerGroups = {};
    state.tileLayers = [];
    if (el.map) el.map.innerHTML = '';
  }

  function initMap(city) {
    destroyMap();
    const map = L.map(el.map, {
      zoomControl: false,
      attributionControl: true,
      minZoom: 9,
      maxZoom: 19,
      zoomSnap: 0.5,
      preferCanvas: false
    });
    state.map = map;
    createPanes(map);
    setBasemap(state.basemap || 'streets');

    const cityLayers = city.layerKey ? CITY_LAYERS[city.layerKey] : null;
    state.layers = cityLayers || null;

    if (cityLayers && cityLayers.layers) {
      el.mapEmpty.hidden = true;
      buildOverlays(map, cityLayers);
      wireLayerInputs();
      map.invalidateSize();
      fitMap();
    } else {
      el.mapEmpty.hidden = false;
      renderMapEmpty(city);
      map.setView(city.coords, 12);
      addCityMarker(map, city);
    }

    L.control.scale({ position: 'bottomleft', imperial: false, maxWidth: 110 }).addTo(map);
    map.whenReady(() => {
      window.setTimeout(() => {
        if (state.map !== map) return;
        map.invalidateSize();
        if (cityLayers && cityLayers.layers) fitMap();
        else map.setView(city.coords, 12);
      }, 80);
    });
  }

  function createPanes(map) {
    const panes = {
      dsmPane: 305,
      orthoPane: 300,
      bufferPane: 350,
      catchmentPane: 345,
      cadPane: 384,
      subcatchmentsPane: 335,
      microCatchmentPane: 336,
      outerPane: 360,
      blocksPane: 388,
      wardsPane: 385,
      wdtPane: 386,
      drainsPane: 390,
      namedDrainsPane: 392,
      floodHotspotsPane: 401,
      cadLevelsPane: 402,
      surveyPane: 395,
      resurveyPointsPane: 396,
      pointsPane: 400,
      resurveyPhotosPane: 405
    };
    Object.keys(panes).forEach((name) => {
      const pane = map.createPane(name);
      pane.style.zIndex = String(panes[name]);
    });
  }

  function setBasemap(name) {
    state.basemap = name;
    document.querySelectorAll('[data-basemap]').forEach((button) => {
      button.classList.toggle('is-active', button.dataset.basemap === name);
    });
    if (!state.map) return;

    state.tileLayers.forEach((layer) => state.map.removeLayer(layer));
    state.tileLayers = [];

    const add = (definition) => {
      const layer = L.tileLayer(definition.url, definition.options).addTo(state.map);
      state.tileLayers.push(layer);
    };
    add(BASEMAPS[name] || BASEMAPS.streets);
    if (name === 'satellite') add(BASEMAPS.satelliteLabels);
  }

  /* ---------------------------------------------------------------------- */
  /* Survey point cloud                                                     */
  /* ---------------------------------------------------------------------- */

  const SURVEY_POINT_MAX_ZOOM = 19;
  const SURVEY_POINT_WORLD = 256 * Math.pow(2, SURVEY_POINT_MAX_ZOOM);

  function surveyDotSize(zoom) {
    if (zoom >= 16) return 3;
    if (zoom >= 14) return 2.6;
    if (zoom >= 12) return 2.1;
    return 1.6;
  }

  const SurveyPointLayer = L.Layer.extend({
    initialize: function (dataset, options) {
      L.setOptions(this, options || {});
      this._dataset = dataset;
      this._count = dataset.count;
      this._worldX = null;
      this._worldY = null;
    },

    onAdd: function (map) {
      this._map = map;
      this._canvas = L.DomUtil.create('canvas', 'survey-points-canvas');
      this._canvas.setAttribute('aria-hidden', 'true');
      const pane = map.getPane(this.options.pane) || map.getPanes().overlayPane;
      pane.appendChild(this._canvas);
      this._containerClick = (event) => this._handleContainerClick(event);
      map.getContainer().addEventListener('click', this._containerClick, true);
      map.on('moveend zoomend resize', this._reset, this);
      this._reset();
    },

    onRemove: function (map) {
      map.off('moveend zoomend resize', this._reset, this);
      if (this._containerClick) map.getContainer().removeEventListener('click', this._containerClick, true);
      this._containerClick = null;
      if (this._popup) {
        map.closePopup(this._popup);
        this._popup = null;
      }
      if (this._canvas && this._canvas.parentNode) this._canvas.parentNode.removeChild(this._canvas);
      this._canvas = null;
      this._map = null;
    },

    _project: function () {
      if (this._worldX) return;
      const dataset = this._dataset;
      const units = dataset.units || 1000000;
      const originLon = dataset.origin[0];
      const originLat = dataset.origin[1];
      const xs = new Float64Array(this._count);
      const ys = new Float64Array(this._count);
      for (let i = 0; i < this._count; i += 1) {
        const lon = originLon + dataset.lon[i] / units;
        const lat = originLat + dataset.lat[i] / units;
        const sin = Math.sin(lat * Math.PI / 180);
        xs[i] = (lon + 180) / 360 * SURVEY_POINT_WORLD;
        ys[i] = (0.5 - Math.log((1 + sin) / (1 - sin)) / (4 * Math.PI)) * SURVEY_POINT_WORLD;
      }
      this._worldX = xs;
      this._worldY = ys;
    },

    _offsets: function () {
      const map = this._map;
      const shift = map.containerPointToLayerPoint([0, 0]);
      const origin = map.getPixelOrigin();
      return { x: origin.x + shift.x, y: origin.y + shift.y };
    },

    _reset: function () {
      if (!this._map || !this._canvas) return;
      this._project();
      const map = this._map;
      const size = map.getSize();
      const dpr = Math.min(window.devicePixelRatio || 1, 2);
      L.DomUtil.setPosition(this._canvas, map.containerPointToLayerPoint([0, 0]));
      this._canvas.width = Math.max(1, Math.round(size.x * dpr));
      this._canvas.height = Math.max(1, Math.round(size.y * dpr));
      this._canvas.style.width = size.x + 'px';
      this._canvas.style.height = size.y + 'px';
      this._dpr = dpr;
      this._draw();
    },

    _draw: function () {
      const map = this._map;
      const canvas = this._canvas;
      if (!map || !canvas) return;
      const ctx = canvas.getContext('2d');
      const size = map.getSize();
      const dpr = this._dpr || 1;
      ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
      ctx.clearRect(0, 0, size.x, size.y);

      const zoom = map.getZoom();
      const scale = Math.pow(2, SURVEY_POINT_MAX_ZOOM - zoom);
      const offset = this._offsets();
      const dot = surveyDotSize(zoom);
      const half = dot / 2;
      const maxX = size.x + 4;
      const maxY = size.y + 4;
      const xs = this._worldX;
      const ys = this._worldY;

      ctx.fillStyle = 'rgba(2, 132, 199, 0.55)';
      for (let i = 0; i < this._count; i += 1) {
        const x = xs[i] / scale - offset.x;
        const y = ys[i] / scale - offset.y;
        if (x < -4 || y < -4 || x > maxX || y > maxY) continue;
        ctx.fillRect(x - half, y - half, dot, dot);
      }
    },

    _nearest: function (point) {
      const map = this._map;
      const zoom = map.getZoom();
      const scale = Math.pow(2, SURVEY_POINT_MAX_ZOOM - zoom);
      const offset = this._offsets();
      let best = -1;
      let bestDist = 100;
      for (let i = 0; i < this._count; i += 1) {
        const dx = this._worldX[i] / scale - offset.x - point.x;
        const dy = this._worldY[i] / scale - offset.y - point.y;
        const dist = dx * dx + dy * dy;
        if (dist < bestDist) {
          bestDist = dist;
          best = i;
        }
      }
      return best;
    },

    _handleContainerClick: function (event) {
      if (!this._map || !this._canvas || event.button !== 0) return;
      if (event.target && event.target.closest && event.target.closest('.leaflet-popup, .leaflet-control')) return;
      const best = this._nearest(this._map.mouseEventToContainerPoint(event));
      if (best < 0) return;

      event.stopPropagation();
      event.preventDefault();

      const dataset = this._dataset;
      const elev = dataset.elev[best];
      const popup = L.popup({ maxWidth: 300 })
        .setLatLng([
          dataset.origin[1] + dataset.lat[best] / (dataset.units || 1000000),
          dataset.origin[0] + dataset.lon[best] / (dataset.units || 1000000)
        ])
        .setContent(popupCard('Survey point', dataset.names[dataset.name[best]], [
          ['Team', dataset.teams[dataset.team[best]]],
          ['Date', dataset.dates[dataset.date[best]]],
          ['Elevation', elev === -32768 ? '—' : formatNumber(elev / 100, 2) + ' m'],
          ['Source', dataset.source || 'DGPS survey']
        ]));
      this._popup = popup;
      popup.openOn(this._map);
    }
  });

  const CadLevelLayer = L.Layer.extend({
    initialize: function (dataset, options) {
      L.setOptions(this, options || {});
      this._dataset = dataset;
      this._count = dataset.features.length;
      this._points = dataset.features.map((feature) => ({
        lon: feature.geometry.coordinates[0],
        lat: feature.geometry.coordinates[1],
        props: feature.properties
      }));
      this._worldX = null;
      this._worldY = null;
    },

    onAdd: function (map) {
      this._map = map;
      this._canvas = L.DomUtil.create('canvas', 'cad-levels-canvas');
      this._canvas.setAttribute('aria-hidden', 'true');
      const pane = map.getPane(this.options.pane) || map.getPanes().overlayPane;
      pane.appendChild(this._canvas);
      this._containerClick = (event) => this._handleContainerClick(event);
      map.getContainer().addEventListener('click', this._containerClick, true);
      map.on('moveend zoomend resize', this._reset, this);
      this._reset();
    },

    onRemove: function (map) {
      map.off('moveend zoomend resize', this._reset, this);
      if (this._containerClick) map.getContainer().removeEventListener('click', this._containerClick, true);
      this._containerClick = null;
      if (this._popup) {
        map.closePopup(this._popup);
        this._popup = null;
      }
      if (this._canvas && this._canvas.parentNode) this._canvas.parentNode.removeChild(this._canvas);
      this._canvas = null;
      this._map = null;
    },

    _project: function () {
      if (this._worldX) return;
      const xs = new Float64Array(this._count);
      const ys = new Float64Array(this._count);
      for (let i = 0; i < this._count; i += 1) {
        const point = this._points[i];
        const sin = Math.sin(point.lat * Math.PI / 180);
        xs[i] = (point.lon + 180) / 360 * SURVEY_POINT_WORLD;
        ys[i] = (0.5 - Math.log((1 + sin) / (1 - sin)) / (4 * Math.PI)) * SURVEY_POINT_WORLD;
      }
      this._worldX = xs;
      this._worldY = ys;
    },

    _offsets: function () {
      const map = this._map;
      const shift = map.containerPointToLayerPoint([0, 0]);
      const origin = map.getPixelOrigin();
      return { x: origin.x + shift.x, y: origin.y + shift.y };
    },

    _reset: function () {
      if (!this._map || !this._canvas) return;
      this._project();
      const map = this._map;
      const size = map.getSize();
      const dpr = Math.min(window.devicePixelRatio || 1, 2);
      L.DomUtil.setPosition(this._canvas, map.containerPointToLayerPoint([0, 0]));
      this._canvas.width = Math.max(1, Math.round(size.x * dpr));
      this._canvas.height = Math.max(1, Math.round(size.y * dpr));
      this._canvas.style.width = size.x + 'px';
      this._canvas.style.height = size.y + 'px';
      this._dpr = dpr;
      this._draw();
    },

    _draw: function () {
      const map = this._map;
      const canvas = this._canvas;
      if (!map || !canvas) return;
      const ctx = canvas.getContext('2d');
      const size = map.getSize();
      const dpr = this._dpr || 1;
      ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
      ctx.clearRect(0, 0, size.x, size.y);

      const zoom = map.getZoom();
      const scale = Math.pow(2, SURVEY_POINT_MAX_ZOOM - zoom);
      const offset = this._offsets();
      const showLabels = zoom >= 15;
      const maxX = size.x + 8;
      const maxY = size.y + 8;
      const xs = this._worldX;
      const ys = this._worldY;

      ctx.font = '10px "IBM Plex Mono", monospace';
      ctx.textBaseline = 'middle';
      ctx.lineWidth = 2.6;
      ctx.strokeStyle = 'rgba(255, 255, 255, 0.96)';
      ctx.fillStyle = '#0f172a';
      const occupied = [];

      for (let i = 0; i < this._count; i += 1) {
        const x = xs[i] / scale - offset.x;
        const y = ys[i] / scale - offset.y;
        if (x < -8 || y < -8 || x > maxX || y > maxY) continue;
        ctx.fillStyle = 'rgba(15, 118, 110, 0.75)';
        ctx.beginPath();
        ctx.arc(x, y, 1.7, 0, Math.PI * 2);
        ctx.fill();
        if (!showLabels) continue;
        const label = this._points[i].props.elevation_label;
        if (!label) continue;
        const labelWidth = ctx.measureText(label).width;
        const left = x + 3;
        const top = y - 9;
        const right = left + labelWidth;
        const bottom = top + 12;
        let overlaps = false;
        for (const rect of occupied) {
          if (left < rect[2] && right > rect[0] && top < rect[3] && bottom > rect[1]) {
            overlaps = true;
            break;
          }
        }
        if (overlaps) continue;
        occupied.push([left - 1, top - 1, right + 1, bottom + 1]);
        ctx.strokeText(label, left, y - 3);
        ctx.fillText(label, left, y - 3);
      }
    },

    _nearest: function (point) {
      const map = this._map;
      const zoom = map.getZoom();
      const scale = Math.pow(2, SURVEY_POINT_MAX_ZOOM - zoom);
      const offset = this._offsets();
      let best = -1;
      let bestDist = 160;
      for (let i = 0; i < this._count; i += 1) {
        const dx = this._worldX[i] / scale - offset.x - point.x;
        const dy = this._worldY[i] / scale - offset.y - point.y;
        const dist = dx * dx + dy * dy;
        if (dist < bestDist) {
          bestDist = dist;
          best = i;
        }
      }
      return best;
    },

    _handleContainerClick: function (event) {
      if (!this._map || !this._canvas || event.button !== 0) return;
      if (event.target && event.target.closest && event.target.closest('.leaflet-popup, .leaflet-control')) return;
      const best = this._nearest(this._map.mouseEventToContainerPoint(event));
      if (best < 0) return;
      event.stopPropagation();
      event.preventDefault();
      const point = this._points[best];
      const props = point.props;
      const rows = [
        props.point_no ? ['Point no.', props.point_no] : null,
        props.description ? ['Description', props.description] : null,
        props.elevation_label ? ['Elevation', props.elevation_label + ' m'] : null,
        ['Source', props.source]
      ].filter(Boolean);
      this._popup = L.popup({ maxWidth: 280 })
        .setLatLng([point.lat, point.lon])
        .setContent(popupCard('CAD level', props.name, rows))
        .openOn(this._map);
    }
  });

  function buildOverlays(map, data) {
    const layers = data.layers;
    const outerLabel = data.outerLabel || 'Nagar Nigam outer boundary';

    const buffer = L.geoJSON(layers.buffer, {
      pane: 'bufferPane',
      style: {
        color: '#c77d2a',
        weight: 2.2,
        opacity: 0.95,
        dashArray: '9 6',
        fill: false,
        className: 'boundary-line buffer-line'
      },
      onEachFeature: (feature, layer) => {
        layer.bindTooltip('Survey buffer', { sticky: true, direction: 'top', className: 'map-tip' });
        layer.bindPopup(popupCard('Boundary', 'Survey buffer', [
          ['Area', formatNumber(feature.properties.area_sqkm, 2) + ' sq km'],
          ['Source', feature.properties.source]
        ], feature.properties.source));
      }
    });

    const outer = L.geoJSON(layers.outer, {
      pane: 'outerPane',
      style: {
        color: '#0b1f2a',
        weight: 2.6,
        opacity: 0.95,
        fillColor: '#0b1f2a',
        fillOpacity: 0.025,
        className: 'boundary-line outer-line'
      },
      onEachFeature: (feature, layer) => {
        layer.bindTooltip(outerLabel, { sticky: true, direction: 'top', className: 'map-tip' });
        layer.bindPopup(popupCard('Boundary', outerLabel, [
          ['Area', formatNumber(feature.properties.area_sqkm, 2) + ' sq km'],
          ['Source', feature.properties.source]
        ], feature.properties.source));
      }
    });

    let catchment = null;
    if (layers.catchment && layers.catchment.features.length) {
      catchment = L.geoJSON(layers.catchment, {
        pane: 'catchmentPane',
        style: {
          color: '#7c3aed',
          weight: 2.4,
          opacity: 0.95,
          dashArray: '14 5 3 5',
          fill: false,
          className: 'boundary-line catchment-line'
        },
        onEachFeature: (feature, layer) => {
          layer.bindTooltip('Catchment boundary', { sticky: true, direction: 'top', className: 'map-tip' });
          layer.bindPopup(popupCard('Boundary', 'Catchment boundary', [
            ['Area', formatNumber(feature.properties.area_sqkm, 2) + ' sq km'],
            ['Source', feature.properties.source]
          ], feature.properties.source));
        }
      });
    }

    let subcatchments = null;
    if (layers.subcatchments && layers.subcatchments.features.length) {
      subcatchments = L.geoJSON(layers.subcatchments, {
        pane: 'subcatchmentsPane',
        renderer: L.canvas({ pane: 'subcatchmentsPane', padding: 0.5 }),
        style: (feature) => {
          const color = feature.properties.color || subcatchmentTagColor(feature.properties.tag);
          return {
            color,
            weight: 1.6,
            opacity: 0.95,
            fillColor: color,
            fillOpacity: 0.06,
            lineJoin: 'round'
          };
        },
        onEachFeature: (feature, layer) => {
          const props = feature.properties;
          layer.bindPopup(popupCard('Subcatchment', props.name, [
            ['Catchment', props.tag || '—'],
            ['Area', formatNumber(props.area_sqkm != null ? props.area_sqkm * 100 : null, 1) + ' ha'],
            ['Outlet', props.outlet || '—'],
            ['Slope', props.slope_pct != null ? formatNumber(props.slope_pct, 2) + '%' : '—'],
            ['Impervious', props.imperv_pct != null ? formatNumber(props.imperv_pct, 1) + '%' : '—'],
            ['Source', props.source]
          ], 'WDT model'));
        }
      });
    }

    let microCatchments = null;
    if (layers.microCatchments && layers.microCatchments.features.length) {
      microCatchments = L.geoJSON(layers.microCatchments, {
        pane: 'microCatchmentPane',
        renderer: L.canvas({ pane: 'microCatchmentPane', padding: 0.5 }),
        style: {
          color: '#0f766e',
          weight: 0.8,
          opacity: 0.9,
          fillColor: '#14b8a6',
          fillOpacity: 0.12,
          lineJoin: 'round'
        },
        onEachFeature: (feature, layer) => {
          const props = feature.properties;
          layer.bindPopup(popupCard('Micro Catchment', props.name, [
            ['Area', props.area_sqkm != null ? formatNumber(props.area_sqkm * 100, 2) + ' ha' : '—'],
            ['Slope', props.slope_pct != null ? formatNumber(props.slope_pct, 2) + '%' : '—'],
            ['Impervious', props.imperv_pct != null ? formatNumber(props.imperv_pct, 1) + '%' : '—'],
            ['Source', props.source]
          ], props.source));
        }
      });
    }

    const wardLabels = L.layerGroup();
    const wards = L.geoJSON(layers.wards, {
      pane: 'wardsPane',
      style: {
        color: '#8a5a1f',
        weight: 1.2,
        opacity: 0.9,
        dashArray: '3 3',
        fillColor: '#e8b878',
        fillOpacity: 0.015,
        className: 'ward-line'
      },
      onEachFeature: (feature, layer) => {
        const props = feature.properties;
        layer.bindTooltip(props.name, { sticky: true, direction: 'center', className: 'map-tip map-tip-center' });
        layer.bindPopup(popupCard('Ward boundary', props.name, [
          ['Ward no.', props.ward_no != null ? String(props.ward_no) : '—'],
          ['Area', formatNumber(props.area_sqkm, 2) + ' sq km'],
          ['Source', props.source]
        ], ''));
        if (data.wardLabels && props.label_point) {
          wardLabels.addLayer(L.marker(props.label_point, {
            interactive: false,
            keyboard: false,
            icon: L.divIcon({
              className: 'ward-label-wrap',
              html: `<span>${escapeHtml(props.label)}</span>`,
              iconSize: [26, 16],
              iconAnchor: [13, 8]
            })
          }));
        }
      }
    });
    const wardsGroup = data.wardLabels ? L.layerGroup([wards, wardLabels]) : wards;

    const blocks = L.geoJSON(layers.blocks, {
      pane: 'blocksPane',
      style: {
        color: '#00c2ff',
        weight: 1.8,
        opacity: 0.95,
        dashArray: '7 4',
        fillColor: '#00c2ff',
        fillOpacity: 0.04,
        className: 'block-line'
      },
      onEachFeature: (feature, layer) => {
        const props = feature.properties;
        layer.bindTooltip(props.name, { sticky: true, direction: 'center', className: 'map-tip map-tip-center' });
        layer.bindPopup(popupCard('Drone survey block', props.name, [
          ['Area', formatNumber(props.area_sqkm, 2) + ' sq km'],
          ['Status', props.status],
          ['Source', props.source]
        ], ''));
      }
    });

    const drains = L.geoJSON(layers.drains, {
      pane: 'drainsPane',
      renderer: L.canvas({ pane: 'drainsPane', padding: 0.5 }),
      style: (feature) => {
        const hierarchy = feature.properties.hierarchy;
        if (data.drainClassification === false) {
          return {
            color: '#0057ff',
            weight: 2.2,
            opacity: 0.9,
            lineCap: 'round',
            lineJoin: 'round'
          };
        }
        if (hierarchy === 'Primary') {
          return { color: '#0057ff', weight: 2.6, opacity: 0.98, lineCap: 'round', lineJoin: 'round' };
        }
        if (hierarchy === 'Secondary') {
          return { color: '#ff7a00', weight: 2.2, opacity: 0.95, lineCap: 'round', lineJoin: 'round' };
        }
        if (hierarchy === 'Natural Stream') {
          return { color: '#0e9f6e', weight: 1.7, opacity: 0.9, lineCap: 'round', lineJoin: 'round' };
        }
        if (hierarchy === 'Unclassified') {
          return { color: '#dc2626', weight: 1.8, opacity: 0.9, lineCap: 'round', lineJoin: 'round' };
        }
        return { color: '#ff2d95', weight: 1.4, opacity: 0.8, lineCap: 'round', lineJoin: 'round' };
      },
      onEachFeature: (feature, layer) => {
        const props = feature.properties;
        layer.bindTooltip(props.name + ' · ' + formatKm(props.length_km) + ' km', { sticky: true, direction: 'top', className: 'map-tip' });
        const rows = [
          ['Length', formatKm(props.length_km) + ' km'],
          ['Status', props.status],
          ['Source', props.source]
        ];
        if (props.ward_no) rows.splice(1, 0, ['Ward', String(props.ward_no)]);
        const title = props.hierarchy === 'Drain'
          ? 'Drain'
          : props.hierarchy === 'Unclassified'
            ? 'Unclassified drain'
            : props.hierarchy === 'Natural Stream'
              ? 'Natural stream'
              : props.hierarchy + ' drain';
        layer.bindPopup(popupCard(title, props.name, rows, ''));
      }
    });

    let wdtChannels = null;
    if (layers.wdtChannels && layers.wdtChannels.features.length) {
      wdtChannels = L.geoJSON(layers.wdtChannels, {
        pane: 'wdtPane',
        renderer: L.canvas({ pane: 'wdtPane', padding: 0.5 }),
        style: {
          color: '#1d4ed8',
          weight: 4,
          opacity: 1,
          dashArray: '0.5 7',
          lineCap: 'round',
          lineJoin: 'round'
        },
        onEachFeature: (feature, layer) => {
          const props = feature.properties;
          layer.bindPopup(popupCard('WDT channel', props.name, [
            ['Length', props.length_m != null ? formatNumber(props.length_m, 0) + ' m' : '—'],
            ['Width', props.width_m != null ? formatNumber(props.width_m, 1) + ' m' : '—'],
            ['Slope', props.slope_pct != null ? formatNumber(props.slope_pct, 2) + '%' : '—'],
            ['Type', props.tag || '—'],
            ['Source', props.source]
          ], 'WDT model'));
        }
      });
    }

    let namedDrains = null;
    if (layers.namedDrains && layers.namedDrains.features.length) {
      const outfallIcon = L.divIcon({
        className: 'outfall-icon-wrap',
        html: '<span class="outfall-icon"></span>',
        iconSize: [14, 14],
        iconAnchor: [7, 7]
      });
      namedDrains = L.geoJSON(layers.namedDrains, {
        pane: 'namedDrainsPane',
        style: (feature) => {
          if (feature.geometry.type !== 'LineString') return { stroke: false };
          const type = feature.properties.type;
          if (type === 'Lined RCC') {
            return { color: '#0057ff', weight: 2.4, opacity: 0.95, lineCap: 'round', lineJoin: 'round' };
          }
          if (type === 'Lined Brick') {
            return { color: '#0f766e', weight: 2.2, opacity: 0.95, lineCap: 'round', lineJoin: 'round' };
          }
          if (type === 'Unlined Drain') {
            return { color: '#ff7a00', weight: 2, opacity: 0.9, dashArray: '7 4', lineCap: 'round', lineJoin: 'round' };
          }
          return { color: '#8b5cf6', weight: 1.6, opacity: 0.8, dashArray: '2 4' };
        },
        pointToLayer: (feature, latlng) => {
          if (feature.properties.kind === 'outfall') {
            return L.marker(latlng, { icon: outfallIcon, pane: 'namedDrainsPane', keyboard: true });
          }
          return L.circleMarker(latlng, {
            radius: 4,
            color: '#6d5aa8',
            weight: 1.4,
            fillColor: '#c4b5fd',
            fillOpacity: 0.95,
            pane: 'namedDrainsPane'
          });
        },
        onEachFeature: (feature, layer) => {
          const props = feature.properties;
          if (props.kind === 'segment') {
            layer.bindTooltip(`${props.name} · ${props.type}`, { sticky: true, direction: 'top', className: 'map-tip' });
            layer.bindPopup(popupCard('Primary drain segment', props.name, [
              ['Type', props.type],
              ['Length', formatKm(props.length_km) + ' km']
            ], 'Primary drains & outfalls KMZ'));
          } else {
            const title = props.kind === 'outfall' ? 'Outfall' : 'Drain point';
            const coords = feature.geometry.coordinates;
            layer.bindTooltip(props.name, { direction: 'top', offset: [0, -8], className: 'map-tip' });
            layer.bindPopup(popupCard(title, props.name, [
              ['Drain name', props.drainName || '—'],
              ['Coordinates', `${coords[1].toFixed(5)}, ${coords[0].toFixed(5)}`]
            ], 'Primary drains & outfalls KMZ'));
          }
        }
      });
    }

    const gcp = L.geoJSON(layers.gcp, {
      pane: 'pointsPane',
      pointToLayer: (feature, latlng) => L.circleMarker(latlng, {
        radius: 4.6,
        color: '#8f2340',
        weight: 1.4,
        fillColor: '#d94f70',
        fillOpacity: 0.95,
        pane: 'pointsPane'
      }),
      onEachFeature: (feature, layer) => {
        const props = feature.properties;
        layer.bindTooltip(props.name, { direction: 'top', offset: [0, -7], className: 'map-tip' });
        layer.bindPopup(popupCard('Ground control point', props.name, [
          ['Elevation', props.elevation_m != null ? formatNumber(props.elevation_m, 2) + ' m' : '—'],
          ['Source', props.source]
        ], ''));
      }
    });

    const tbmIcon = L.divIcon({
      className: 'tbm-icon-wrap',
      html: '<span class="tbm-icon"></span>',
      iconSize: [16, 16],
      iconAnchor: [8, 8]
    });
    const tbm = L.geoJSON(layers.tbm, {
      pane: 'pointsPane',
      pointToLayer: (feature, latlng) => L.marker(latlng, { icon: tbmIcon, pane: 'pointsPane', keyboard: true }),
      onEachFeature: (feature, layer) => {
        const props = feature.properties;
        layer.bindTooltip(props.name, { direction: 'top', offset: [0, -9], className: 'map-tip' });
        layer.bindPopup(popupCard('Temporary benchmark', props.name, [
          ['Elevation', props.elevation_m != null ? formatNumber(props.elevation_m, 2) + ' m' : '—'],
          ['Source', props.source]
        ], ''));
      }
    });

    let staticPoints = null;
    if (layers.static && layers.static.features.length) {
      staticPoints = L.geoJSON(layers.static, {
        pane: 'pointsPane',
        pointToLayer: (feature, latlng) => L.circleMarker(latlng, {
          radius: 4.4,
          color: '#0f766e',
          weight: 1.4,
          fillColor: '#14b8a6',
          fillOpacity: 0.95,
          pane: 'pointsPane'
        }),
        onEachFeature: (feature, layer) => {
          const props = feature.properties;
          layer.bindTooltip(props.name, { direction: 'top', offset: [0, -7], className: 'map-tip' });
          layer.bindPopup(popupCard('Static point', props.name, [
            ['Elevation', props.elevation_m != null ? formatNumber(props.elevation_m, 2) + ' m' : '—'],
            ['Source', props.source]
          ], ''));
        }
      });
    }

    let surveyPoints = null;
    if (data.surveyPoints && data.surveyPoints.count) {
      surveyPoints = new SurveyPointLayer(data.surveyPoints, { pane: 'surveyPane' });
    }

    let resurveyPoints = null;
    if (layers.resurveyPoints && layers.resurveyPoints.features.length) {
      resurveyPoints = L.geoJSON(layers.resurveyPoints, {
        pane: 'resurveyPointsPane',
        renderer: L.canvas({ pane: 'resurveyPointsPane', padding: 0.5 }),
        pointToLayer: (feature, latlng) => L.circleMarker(latlng, {
          pane: 'resurveyPointsPane',
          radius: 4.2,
          color: '#9a3412',
          weight: 1.2,
          fillColor: '#f97316',
          fillOpacity: 0.95,
          className: 'resurvey-point'
        }),
        onEachFeature: (feature, layer) => {
          const props = feature.properties;
          layer.bindTooltip(`${props.description || 'Resurvey point'} · ${formatNumber(props.elevation_m, 2)} m`, { sticky: true, direction: 'top', className: 'map-tip' });
          layer.bindPopup(popupCard('Resurvey point', props.name, [
            ['Description', props.description || '—'],
            ['Elevation', formatNumber(props.elevation_m, 2) + ' m'],
            ['Northing (UTM 44N)', formatNumber(props.northing, 3)],
            ['Easting (UTM 44N)', formatNumber(props.easting, 3)],
            ['Source', props.source]
          ], ''));
        }
      });
    }

    let floodHotspots = null;
    if (layers.floodHotspots && layers.floodHotspots.features.length) {
      floodHotspots = L.geoJSON(layers.floodHotspots, {
        pane: 'floodHotspotsPane',
        style: (feature) => {
          const category = feature.properties.category;
          if (feature.geometry.type !== 'Polygon' && feature.geometry.type !== 'MultiPolygon') return {};
          return {
            pane: 'floodHotspotsPane',
            color: feature.properties.color || '#dc2626',
            weight: 2.2,
            opacity: 0.95,
            dashArray: category === 'Approximate ward area' ? '8 5' : null,
            fillColor: feature.properties.color || '#dc2626',
            fillOpacity: 0.12,
            className: 'flood-hotspot-area'
          };
        },
        pointToLayer: (feature, latlng) => L.circleMarker(latlng, {
          pane: 'floodHotspotsPane',
          radius: 6.2,
          color: '#fff',
          weight: 2,
          fillColor: feature.properties.color || '#dc2626',
          fillOpacity: 0.95
        }),
        onEachFeature: (feature, layer) => {
          const props = feature.properties;
          const isArea = feature.geometry.type === 'Polygon' || feature.geometry.type === 'MultiPolygon';
          layer.bindTooltip(`${props.name} · ${props.category}`, { sticky: true, direction: 'top', className: 'map-tip' });
          const rows = [
            ['Category', props.category],
            ['Status', props.status],
            props.observation ? ['Observation', props.observation] : null,
            props.solution ? ['Proposed solution', props.solution] : null,
            props.ward ? ['Ward', props.ward] : null,
            props.hotspot_no ? ['Hotspot no.', props.hotspot_no] : null,
            props.accuracy ? ['Accuracy', props.accuracy] : null,
            props.reference ? ['Reference', props.reference] : null
          ].filter(Boolean);
          layer.bindPopup(popupCard(isArea ? 'Flood area' : 'Flood hotspot', props.name, rows, props.source), {
            maxWidth: 320,
            keepInView: true
          });
        }
      });
    }

    let cad = null;
    if (layers.cad && layers.cad.features.length) {
      cad = L.geoJSON(layers.cad, {
        pane: 'cadPane',
        style: (feature) => {
          const category = feature.properties.category;
          const isArea = feature.geometry.type === 'Polygon' || feature.geometry.type === 'MultiPolygon';
          return {
            pane: 'cadPane',
            color: feature.properties.color || '#64748b',
            weight: category === 'Road' ? 2.2 : 1.35,
            opacity: 0.9,
            dashArray: category === 'Road centreline' || category === 'Drain centreline' ? '7 4' : null,
            fillColor: feature.properties.color || '#64748b',
            fillOpacity: isArea ? (category === 'Building' ? 0.16 : 0.12) : 0,
            lineJoin: 'round',
            lineCap: 'round'
          };
        },
        pointToLayer: (feature, latlng) => L.circleMarker(latlng, {
          pane: 'cadPane',
          radius: 3.4,
          color: '#fff',
          weight: 1,
          fillColor: feature.properties.color || '#64748b',
          fillOpacity: 0.95
        }),
        onEachFeature: (feature, layer) => {
          const props = feature.properties;
          layer.bindTooltip(`${props.name} · ${props.category}`, { sticky: true, direction: 'top', className: 'map-tip' });
          const rows = [
            ['Category', props.category],
            ['CAD layer', props.layer],
            props.block ? ['Block', props.block] : null,
            ['Source', props.source]
          ].filter(Boolean);
          layer.bindPopup(popupCard('CAD entity', props.name, rows, props.source), { maxWidth: 300, keepInView: true });
        }
      });
    }

    let cadLevels = null;
    if (layers.cadLevels && layers.cadLevels.features.length) {
      cadLevels = new CadLevelLayer(layers.cadLevels, { pane: 'cadLevelsPane' });
    }

    const compactPhotoLayout = window.matchMedia('(max-width: 1200px)').matches;
    function makePhotoLayer(collection, { pane, color, fillColor, kicker, className }) {
      return L.geoJSON(collection, {
        pane,
        pointToLayer: (feature, latlng) => L.circleMarker(latlng, {
          radius: 4.6,
          color,
          weight: 1.2,
          fillColor,
          fillOpacity: 0.9,
          className,
          pane
        }),
        onEachFeature: (feature, layer) => {
          const props = feature.properties;
          layer.bindTooltip(`${props.name} · ${props.date}`, {
            direction: 'top',
            offset: [0, -7],
            className: 'map-tip'
          });
          const rows = [
            ['Date', props.date],
            ['Source', props.source]
          ];
          if (props.flag) rows.push(['Check', props.flag]);
          const rowHtml = rows.map(([term, value]) => `<div><dt>${escapeHtml(term)}</dt><dd>${escapeHtml(value)}</dd></div>`).join('');
          layer.bindPopup(`<div class="map-popup photo-popup">
            <span class="popup-kicker">${escapeHtml(kicker)}</span>
            <h4>${escapeHtml(props.name)}</h4>
            <img src="${escapeHtml(props.photo)}" alt="${escapeHtml(props.name)}" loading="lazy">
            <dl>${rowHtml}</dl>
          </div>`, {
            maxWidth: 260,
            keepInView: true,
            autoPan: !compactPhotoLayout,
            autoPanPaddingTopLeft: compactPhotoLayout ? [12, 80] : [380, 110],
            autoPanPaddingBottomRight: compactPhotoLayout ? [12, 120] : [430, 110]
          });
          layer.on('popupopen', () => {
            const popup = layer.getPopup();
            const popupEl = popup && popup.getElement();
            const img = popupEl && popupEl.querySelector('img');
            if (img) img.addEventListener('load', () => popup.update(), { once: true });
            if (compactPhotoLayout && state.map) {
              state.map.panTo(layer.getLatLng(), { animate: true, duration: 0.25 });
            }
          });
        }
      });
    }

    let photos = null;
    if (layers.photos && layers.photos.features.length) {
      photos = makePhotoLayer(layers.photos, {
        pane: 'pointsPane',
        color: '#9f1239',
        fillColor: '#fb7185',
        kicker: 'Survey photo',
        className: 'photo-point'
      });
    }

    let resurveyPhotos = null;
    if (layers.resurveyPhotos && layers.resurveyPhotos.features.length) {
      resurveyPhotos = makePhotoLayer(layers.resurveyPhotos, {
        pane: 'resurveyPhotosPane',
        color: '#6b21a8',
        fillColor: '#c084fc',
        kicker: 'Resurvey photo',
        className: 'resurvey-photo-point'
      });
    }

    state.layerGroups = { buffer, outer, wards: wardsGroup, blocks, drains, gcp, tbm };
    if (namedDrains) state.layerGroups.namedDrains = namedDrains;
    if (catchment) state.layerGroups.catchment = catchment;
    if (subcatchments) state.layerGroups.subcatchments = subcatchments;
    if (microCatchments) state.layerGroups.microCatchments = microCatchments;
    if (wdtChannels) state.layerGroups.wdtChannels = wdtChannels;
    if (staticPoints) state.layerGroups.static = staticPoints;
    if (surveyPoints) state.layerGroups.surveyPoints = L.layerGroup([surveyPoints]);
    if (resurveyPoints) state.layerGroups.resurveyPoints = resurveyPoints;
    if (floodHotspots) state.layerGroups.floodHotspots = floodHotspots;
    if (cad) state.layerGroups.cad = cad;
    if (cadLevels) state.layerGroups.cadLevels = L.layerGroup([cadLevels]);
    if (photos) state.layerGroups.photos = photos;
    if (resurveyPhotos) state.layerGroups.resurveyPhotos = resurveyPhotos;
    if (data.ortho) {
      const ortho = L.imageOverlay(data.ortho.url, data.ortho.bounds, {
        pane: 'orthoPane',
        opacity: 1,
        interactive: false,
        attribution: 'Ortho: drone survey'
      });
      state.layerGroups.ortho = L.layerGroup([ortho]);
    }
    if (data.dsm) {
      const dsm = L.imageOverlay(data.dsm.url, data.dsm.bounds, {
        pane: 'dsmPane',
        opacity: 1,
        interactive: false,
        attribution: 'DSM: drone survey'
      });
      state.layerGroups.dsm = L.layerGroup([dsm]);
    }
    Object.keys(state.layerGroups).forEach((key) => {
      const group = state.layerGroups[key];
      if (group.getLayers().length && LAYER_DEFAULTS[key]) group.addTo(map);
    });
  }

  function wireLayerInputs() {
    document.querySelectorAll('[data-layer-input]').forEach((input) => {
      const key = input.dataset.layerInput;
      const group = state.layerGroups[key];
      if (!group || !group.getLayers().length) {
        input.checked = false;
        input.disabled = true;
        return;
      }
      input.checked = state.map.hasLayer(group);
      input.addEventListener('change', () => {
        if (input.checked) {
          group.addTo(state.map);
          if (key === 'drains' && state.layers && state.layers.fitFullExtent) fitMap(true);
        } else {
          state.map.removeLayer(group);
          if (key === 'drains' && state.layers && state.layers.fitFullExtent) fitMap(false);
        }
      });
    });
  }

  function popupCard(kicker, title, rows, source, note) {
    return `<div class="map-popup">
      <span class="popup-kicker">${escapeHtml(kicker)}</span>
      <h4>${escapeHtml(title)}</h4>
      <dl>${rows.map(([term, value]) => `<div><dt>${escapeHtml(term)}</dt><dd>${escapeHtml(value)}</dd></div>`).join('')}</dl>
      ${note ? `<p class="popup-note">${escapeHtml(note)}</p>` : ''}
      ${source ? `<p class="popup-source">${escapeHtml(source)}</p>` : ''}
    </div>`;
  }

  function renderMapEmpty(city) {
    const reporting = city.status === 'reporting';
    el.mapEmpty.innerHTML = `<div class="map-empty-card">
      <span class="empty-icon">${icon(reporting ? 'layers' : 'pin')}</span>
      <p class="eyebrow">${reporting ? 'GIS layers awaited' : 'No GIS data yet'}</p>
      <h3>${reporting ? 'Survey layers pending' : 'Base map only'}</h3>
      <p>${reporting
        ? `${escapeHtml(city.name)} has current progress figures, but no boundary or survey layers were supplied.`
        : `No boundary, drain, GCP, TBM or LiDAR layers have been received for ${escapeHtml(city.name)}.`}</p>
      <ul class="map-empty-list">
        <li>Boundary and buffer</li>
        <li>Drains surveyed</li>
        <li>${city.gcpAvailable === false ? 'TBM and LiDAR layers' : 'GCP, TBM and LiDAR layers'}</li>
      </ul>
    </div>`;
  }

  function addCityMarker(map, city) {
    const marker = L.marker(city.coords, {
      icon: L.divIcon({
        className: 'city-pin-wrap',
        html: `<span class="city-pin-pulse"></span><span class="city-pin-dot"></span><span class="city-pin-label">${escapeHtml(city.name)}</span>`,
        iconSize: [14, 14],
        iconAnchor: [7, 7]
      }),
      keyboard: true
    }).addTo(map);
    marker.bindPopup(`<div class="map-popup"><span class="popup-kicker">City</span><h4>${escapeHtml(city.name)}</h4><p class="popup-note">Boundary and survey GIS layers are awaited.</p></div>`);
  }

  function fitMap(fullExtent = false) {
    if (!state.map || !state.currentCity) return;
    const desktop = window.matchMedia('(min-width: 1201px)').matches;
    let bounds = state.layers && state.layers.bounds;

    // Open boundary-first; when the full drain extent is requested, fit it.
    const outer = state.layers && state.layers.layers && state.layers.layers.outer;
    if (!fullExtent && outer && outer.features && outer.features.length) {
      bounds = L.geoJSON(outer).getBounds();
    }

    if (bounds) {
      state.map.fitBounds(bounds, {
        paddingTopLeft: desktop ? [340, 44] : [22, 28],
        paddingBottomRight: desktop ? [400, 44] : [22, 88],
        maxZoom: 14,
        animate: true
      });
    } else {
      state.map.setView(state.currentCity.coords, 12, { animate: true });
    }
  }

  /* ---------------------------------------------------------------------- */
  /* Notes dialog                                                           */
  /* ---------------------------------------------------------------------- */

  /* ---------------------------------------------------------------------- */
  /* Mobile drawers                                                         */
  /* ---------------------------------------------------------------------- */

  function openDrawer(name) {
    closeDrawers();
    const panel = document.getElementById(name === 'layers' ? 'layers-panel' : 'progress-panel');
    panel.classList.add('is-open');
    el.mobileBackdrop.classList.add('is-visible');
    document.body.classList.add('drawer-open');
    const closeButton = panel.querySelector('.panel-close');
    if (closeButton) closeButton.focus({ preventScroll: true });
  }

  function closeDrawers() {
    document.querySelectorAll('.panel.is-open').forEach((panel) => panel.classList.remove('is-open'));
    if (el.mobileBackdrop) el.mobileBackdrop.classList.remove('is-visible');
    document.body.classList.remove('drawer-open');
  }

  document.addEventListener('DOMContentLoaded', init);
})();
