// Exoplanet data
const exoplanetData = {
  "exoplanets": [
    {"name": "TRAPPIST-1e", "star": "TRAPPIST-1", "radius_earth": 0.92, "mass_earth": 0.77, "orbital_period_days": 6.1, "distance_au": 0.029, "temperature_k": 251, "discovery_method": "Transit", "discovery_year": 2017, "habitability_score": 8.5, "atmosphere": "Unknown", "description": "Earth-sized exoplanet in the habitable zone of its red dwarf star"},
    {"name": "Kepler-442b", "star": "Kepler-442", "radius_earth": 1.34, "mass_earth": 2.36, "orbital_period_days": 112.3, "distance_au": 0.41, "temperature_k": 233, "discovery_method": "Transit", "discovery_year": 2015, "habitability_score": 8.3, "atmosphere": "Unknown", "description": "Super-Earth in the habitable zone with potential for liquid water"},
    {"name": "Proxima Centauri b", "star": "Proxima Centauri", "radius_earth": 1.17, "mass_earth": 1.27, "orbital_period_days": 11.19, "distance_au": 0.049, "temperature_k": 234, "discovery_method": "Radial Velocity", "discovery_year": 2016, "habitability_score": 7.8, "atmosphere": "Unknown", "description": "Nearest exoplanet to Earth, potentially habitable"},
    {"name": "WASP-121b", "star": "WASP-121", "radius_earth": 18.4, "mass_earth": 376, "orbital_period_days": 1.27, "distance_au": 0.025, "temperature_k": 2500, "discovery_method": "Transit", "discovery_year": 2015, "habitability_score": 0, "atmosphere": "H2O, CO, TiO, VO detected", "description": "Ultra-hot Jupiter with extreme atmospheric conditions"},
    {"name": "K2-18b", "star": "K2-18", "radius_earth": 2.61, "mass_earth": 8.63, "orbital_period_days": 33.0, "distance_au": 0.14, "temperature_k": 265, "discovery_method": "Transit", "discovery_year": 2015, "habitability_score": 7.2, "atmosphere": "H2O, CH4, CO2 detected by JWST", "description": "Sub-Neptune in habitable zone with confirmed water vapor"},
    {"name": "TOI-715b", "star": "TOI-715", "radius_earth": 1.55, "mass_earth": 3.02, "orbital_period_days": 19.3, "distance_au": 0.083, "temperature_k": 280, "discovery_method": "Transit", "discovery_year": 2024, "habitability_score": 7.9, "atmosphere": "Unknown", "description": "Recently discovered super-Earth in the habitable zone"}
  ],
  "light_curves": {
    "Earth-like": {"time": [0.0, 0.12, 0.24], "flux": [1.0, 0.9992, 1.0001]},
    "Super-Earth": {"time": [0.0, 0.288, 0.576], "flux": [1.0, 0.9985, 1.0002]},
    "Hot Jupiter": {"time": [0.0, 0.072, 0.144], "flux": [1.0, 0.985, 1.0015]}
  },
  "recent_discoveries": [
    {"date": "2025-09-24", "title": "NASA Exoplanet Archive Reaches 6,000 Confirmed Planets", "summary": "Milestone achievement includes wide variety from sub-Earth planets to hot Jupiters", "category": "Milestone"},
    {"date": "2025-09-07", "title": "JWST Rules Out Venus-like Atmosphere for TRAPPIST-1e", "summary": "New observations suggest the habitable-zone planet may retain potential for surface water", "category": "Observation"},
    {"date": "2025-08-26", "title": "Titanate Clouds Discovered in Ultra-Hot Jupiter WASP-121b", "summary": "First detection of titanate clouds in any exoplanet atmosphere using JWST", "category": "Discovery"}
  ]
};

// Global state
let currentPlanets = exoplanetData.exoplanets;
let gameState = {
  hunterScore: 0,
  hunterDiscoveries: 0,
  guessCorrect: 0,
  guessStreak: 0,
  achievements: [],
  classifications: 0
};

// Initialize app
document.addEventListener('DOMContentLoaded', function() {
  initializeNavigation();
  initializeExploreSection();
  initializeLearnSection();
  initializePlaySection();
  initializeToolsSection();
  initializeCommunitySection();
  initializeModal();
  generateStarField();
});

// Navigation
function initializeNavigation() {
  const navLinks = document.querySelectorAll('.nav-link');
  const featureCards = document.querySelectorAll('.feature-card');
  
  navLinks.forEach(link => {
    link.addEventListener('click', (e) => {
      e.preventDefault();
      const targetId = link.getAttribute('href').substring(1);
      document.getElementById(targetId).scrollIntoView({ behavior: 'smooth' });
    });
  });
  
  featureCards.forEach(card => {
    card.addEventListener('click', () => {
      const section = card.dataset.section;
      document.getElementById(section).scrollIntoView({ behavior: 'smooth' });
    });
  });
}

// Explore Section
function initializeExploreSection() {
  renderPlanetGrid();
  setupFilters();
  setupSearch();
  setupSolarSystem();
}

function renderPlanetGrid() {
  const grid = document.getElementById('planet-grid');
  grid.innerHTML = '';
  
  currentPlanets.forEach(planet => {
    const card = createPlanetCard(planet);
    grid.appendChild(card);
  });
}

function createPlanetCard(planet) {
  const card = document.createElement('div');
  card.className = 'planet-card';
  card.addEventListener('click', () => openPlanetModal(planet));
  
  const habitabilityClass = planet.habitability_score >= 7.5 ? 'habitability-high' :
                           planet.habitability_score >= 5 ? 'habitability-medium' : 'habitability-low';
  
  card.innerHTML = `
    <div class="planet-header">
      <div class="planet-name">${planet.name}</div>
      <div class="habitability-score ${habitabilityClass}">${planet.habitability_score}/10</div>
    </div>
    <div class="planet-info">
      <div class="planet-info-item">
        <span>Host Star:</span>
        <span class="planet-info-value">${planet.star}</span>
      </div>
      <div class="planet-info-item">
        <span>Radius:</span>
        <span class="planet-info-value">${planet.radius_earth}× Earth</span>
      </div>
      <div class="planet-info-item">
        <span>Method:</span>
        <span class="planet-info-value">${planet.discovery_method}</span>
      </div>
      <div class="planet-info-item">
        <span>Year:</span>
        <span class="planet-info-value">${planet.discovery_year}</span>
      </div>
    </div>
  `;
  
  return card;
}

function setupFilters() {
  const habitabilityFilter = document.getElementById('habitability-filter');
  const methodFilter = document.getElementById('method-filter');
  const sizeFilter = document.getElementById('size-filter');
  const habitabilityValue = document.getElementById('habitability-value');
  
  habitabilityFilter.addEventListener('input', (e) => {
    habitabilityValue.textContent = e.target.value + '+';
    applyFilters();
  });
  
  methodFilter.addEventListener('change', applyFilters);
  sizeFilter.addEventListener('change', applyFilters);
}

function applyFilters() {
  const habitabilityMin = parseFloat(document.getElementById('habitability-filter').value);
  const method = document.getElementById('method-filter').value;
  const size = document.getElementById('size-filter').value;
  
  currentPlanets = exoplanetData.exoplanets.filter(planet => {
    if (planet.habitability_score < habitabilityMin) return false;
    if (method !== 'all' && planet.discovery_method !== method) return false;
    if (size !== 'all') {
      if (size === 'earth-like' && (planet.radius_earth < 0.8 || planet.radius_earth > 1.25)) return false;
      if (size === 'super-earth' && (planet.radius_earth < 1.25 || planet.radius_earth > 2)) return false;
      if (size === 'gas-giant' && planet.radius_earth < 4) return false;
    }
    return true;
  });
  
  renderPlanetGrid();
  updateSolarSystem();
}

function setupSearch() {
  const searchInput = document.getElementById('planet-search');
  searchInput.addEventListener('input', (e) => {
    const searchTerm = e.target.value.toLowerCase();
    currentPlanets = exoplanetData.exoplanets.filter(planet =>
      planet.name.toLowerCase().includes(searchTerm) ||
      planet.star.toLowerCase().includes(searchTerm)
    );
    renderPlanetGrid();
  });
}

function setupSolarSystem() {
  updateSolarSystem();
}

function updateSolarSystem() {
  const container = document.getElementById('planets-container');
  container.innerHTML = '';
  
  currentPlanets.forEach((planet, index) => {
    const planetElement = document.createElement('div');
    planetElement.className = 'system-planet';
    planetElement.style.cssText = `
      position: absolute;
      width: ${Math.max(8, Math.min(planet.radius_earth * 8, 30))}px;
      height: ${Math.max(8, Math.min(planet.radius_earth * 8, 30))}px;
      border-radius: 50%;
      background: ${getPlanetColor(planet)};
      cursor: pointer;
      animation: orbit-${index} ${10 + index * 5}s infinite linear;
      transform-origin: ${175 + index * 40}px 0px;
      top: 50%;
      left: 50%;
      margin-top: -${Math.max(4, Math.min(planet.radius_earth * 4, 15))}px;
      margin-left: -${Math.max(4, Math.min(planet.radius_earth * 4, 15))}px;
      box-shadow: 0 0 15px ${getPlanetColor(planet)};
    `;
    
    planetElement.addEventListener('click', () => openPlanetModal(planet));
    
    const style = document.createElement('style');
    style.textContent = `
      @keyframes orbit-${index} {
        from { transform: rotate(0deg) translateX(${175 + index * 40}px) rotate(0deg); }
        to { transform: rotate(360deg) translateX(${175 + index * 40}px) rotate(-360deg); }
      }
    `;
    document.head.appendChild(style);
    
    container.appendChild(planetElement);
  });
}

function getPlanetColor(planet) {
  if (planet.radius_earth < 1.5) return '#4facfe';
  if (planet.radius_earth < 4) return '#fa709a';
  return '#ff9a9e';
}

// Learn Section
function initializeLearnSection() {
  createTransitChart();
  createRadialVelocityChart();
  setupMethodCards();
}

function createTransitChart() {
  const ctx = document.getElementById('transit-chart').getContext('2d');
  new Chart(ctx, {
    type: 'line',
    data: {
      labels: ['0.0', '0.12', '0.24', '0.36', '0.48'],
      datasets: [{
        label: 'Brightness',
        data: [1.0, 1.0, 0.999, 1.0, 1.0],
        borderColor: '#32b8cd',
        backgroundColor: 'rgba(50, 184, 205, 0.1)',
        tension: 0.4
      }]
    },
    options: {
      responsive: true,
      maintainAspectRatio: false,
      plugins: { legend: { display: false } },
      scales: {
        x: { title: { display: true, text: 'Time (days)', color: '#fff' }, ticks: { color: '#fff' } },
        y: { title: { display: true, text: 'Relative Flux', color: '#fff' }, ticks: { color: '#fff' } }
      }
    }
  });
}

function createRadialVelocityChart() {
  const ctx = document.getElementById('rv-chart').getContext('2d');
  const data = [];
  for (let i = 0; i <= 20; i++) {
    data.push(Math.sin(i * 0.3) * 50);
  }
  
  new Chart(ctx, {
    type: 'line',
    data: {
      labels: Array.from({length: 21}, (_, i) => i.toString()),
      datasets: [{
        label: 'Radial Velocity',
        data: data,
        borderColor: '#ffd700',
        backgroundColor: 'rgba(255, 215, 0, 0.1)',
        tension: 0.4
      }]
    },
    options: {
      responsive: true,
      maintainAspectRatio: false,
      plugins: { legend: { display: false } },
      scales: {
        x: { title: { display: true, text: 'Time (days)', color: '#fff' }, ticks: { color: '#fff' } },
        y: { title: { display: true, text: 'Velocity (m/s)', color: '#fff' }, ticks: { color: '#fff' } }
      }
    }
  });
}

function setupMethodCards() {
  const methodCards = document.querySelectorAll('.method-card');
  methodCards.forEach(card => {
    card.addEventListener('click', () => {
      methodCards.forEach(c => c.classList.remove('active'));
      card.classList.add('active');
    });
  });
}

// Play Section
function initializePlaySection() {
  setupGameSelection();
  setupExoplanetHunter();
  setupGuessGame();
  initializeAchievements();
  updateGameStats();
}

function setupGameSelection() {
  const gameCards = document.querySelectorAll('.game-card');
  const gameContainers = document.querySelectorAll('.game-container');
  
  gameCards.forEach(card => {
    card.addEventListener('click', () => {
      gameCards.forEach(c => c.classList.remove('active'));
      gameContainers.forEach(c => c.classList.remove('active'));
      
      card.classList.add('active');
      const gameType = card.dataset.game;
      document.getElementById(gameType + '-game').classList.add('active');
    });
  });
}

function setupExoplanetHunter() {
  const scanButton = document.getElementById('scan-button');
  const starField = document.getElementById('star-field');
  
  scanButton.addEventListener('click', scanStarField);
  generateStarField();
}

function generateStarField() {
  const starField = document.getElementById('star-field');
  if (!starField) return;
  
  starField.innerHTML = '';
  
  for (let i = 0; i < 50; i++) {
    const star = document.createElement('div');
    star.className = 'star';
    star.style.left = Math.random() * 95 + '%';
    star.style.top = Math.random() * 95 + '%';
    star.style.animationDelay = Math.random() * 3 + 's';
    
    star.addEventListener('click', (e) => {
      e.stopPropagation();
      scanStar(star);
    });
    
    starField.appendChild(star);
  }
}

function scanStarField() {
  const status = document.getElementById('telescope-status');
  status.textContent = 'Scanning...';
  
  setTimeout(() => {
    status.textContent = 'Ready';
    const stars = document.querySelectorAll('.star:not(.scanned)');
    const randomStars = Array.from(stars).sort(() => 0.5 - Math.random()).slice(0, 5);
    
    randomStars.forEach(star => {
      star.classList.add('scanned');
      if (Math.random() < 0.3) {
        setTimeout(() => {
          star.classList.add('planet-found');
          addDiscovery(star);
        }, Math.random() * 2000);
      }
    });
  }, 2000);
}

function scanStar(star) {
  if (star.classList.contains('scanned')) return;
  
  star.classList.add('scanned');
  if (Math.random() < 0.4) {
    setTimeout(() => {
      star.classList.add('planet-found');
      addDiscovery(star);
    }, 500);
  }
}

function addDiscovery(star) {
  gameState.hunterDiscoveries++;
  gameState.hunterScore += Math.floor(Math.random() * 100) + 50;
  
  const discoveriesList = document.getElementById('discoveries-list');
  const discovery = document.createElement('div');
  discovery.className = 'discovery-item';
  
  const planetTypes = ['Earth-like', 'Super-Earth', 'Hot Jupiter', 'Mini-Neptune'];
  const planetType = planetTypes[Math.floor(Math.random() * planetTypes.length)];
  
  discovery.innerHTML = `
    <strong>New ${planetType} discovered!</strong>
    <br>
    <small>Points: +${Math.floor(Math.random() * 100) + 50}</small>
  `;
  
  discoveriesList.insertBefore(discovery, discoveriesList.firstChild);
  
  if (discoveriesList.children.length > 5) {
    discoveriesList.removeChild(discoveriesList.lastChild);
  }
  
  updateGameStats();
  checkAchievements();
}

function setupGuessGame() {
  const planetOptions = document.querySelectorAll('.planet-option');
  const nextButton = document.getElementById('next-question');
  
  planetOptions.forEach(option => {
    option.addEventListener('click', () => {
      const guess = option.dataset.type;
      checkGuess(guess);
    });
  });
  
  nextButton.addEventListener('click', loadNewQuestion);
  loadNewQuestion();
}

function loadNewQuestion() {
  const canvas = document.getElementById('mystery-curve');
  const ctx = canvas.getContext('2d');
  
  const planetTypes = ['Earth-like', 'Super-Earth', 'Hot Jupiter'];
  const correctAnswer = planetTypes[Math.floor(Math.random() * planetTypes.length)];
  
  // Store correct answer
  canvas.dataset.correct = correctAnswer;
  
  // Clear previous chart
  Chart.getChart(ctx)?.destroy();
  
  // Create mystery light curve
  const lightCurve = exoplanetData.light_curves[correctAnswer];
  const extendedTime = [];
  const extendedFlux = [];
  
  for (let i = 0; i < 20; i++) {
    const baseIndex = i % lightCurve.time.length;
    extendedTime.push(i * 0.1);
    extendedFlux.push(lightCurve.flux[baseIndex] + (Math.random() - 0.5) * 0.0005);
  }
  
  new Chart(ctx, {
    type: 'line',
    data: {
      labels: extendedTime.map(t => t.toFixed(1)),
      datasets: [{
        label: 'Relative Flux',
        data: extendedFlux,
        borderColor: '#32b8cd',
        backgroundColor: 'rgba(50, 184, 205, 0.1)',
        tension: 0.1,
        pointRadius: 2
      }]
    },
    options: {
      responsive: true,
      maintainAspectRatio: false,
      plugins: { legend: { display: false } },
      scales: {
        x: { title: { display: true, text: 'Time (days)', color: '#fff' }, ticks: { color: '#fff' } },
        y: { title: { display: true, text: 'Relative Flux', color: '#fff' }, ticks: { color: '#fff' } }
      }
    }
  });
  
  // Reset UI
  document.getElementById('guess-feedback').innerHTML = '';
  document.getElementById('next-question').style.display = 'none';
  document.querySelectorAll('.planet-option').forEach(btn => {
    btn.style.backgroundColor = '';
    btn.disabled = false;
  });
}

function checkGuess(guess) {
  const canvas = document.getElementById('mystery-curve');
  const correct = canvas.dataset.correct;
  const feedback = document.getElementById('guess-feedback');
  const nextButton = document.getElementById('next-question');
  
  document.querySelectorAll('.planet-option').forEach(btn => {
    btn.disabled = true;
    if (btn.dataset.type === correct) {
      btn.style.backgroundColor = 'rgba(0, 255, 100, 0.3)';
    } else if (btn.dataset.type === guess && guess !== correct) {
      btn.style.backgroundColor = 'rgba(255, 107, 107, 0.3)';
    }
  });
  
  if (guess === correct) {
    gameState.guessCorrect++;
    gameState.guessStreak++;
    feedback.innerHTML = '<span style="color: #00ff64;">Correct! 🎉</span>';
  } else {
    gameState.guessStreak = 0;
    feedback.innerHTML = `<span style="color: #ff6b6b;">Wrong! The correct answer was ${correct}.</span>`;
  }
  
  nextButton.style.display = 'block';
  updateGameStats();
  checkAchievements();
}

function initializeAchievements() {
  const achievements = [
    { id: 'first_discovery', name: 'First Discovery', description: 'Make your first planet discovery', icon: '🔭' },
    { id: 'planet_hunter', name: 'Planet Hunter', description: 'Discover 10 planets', icon: '🌍' },
    { id: 'sharp_eye', name: 'Sharp Eye', description: 'Get 5 correct guesses in a row', icon: '👁️' },
    { id: 'explorer', name: 'Explorer', description: 'View details of 5 different planets', icon: '🚀' },
    { id: 'scientist', name: 'Scientist', description: 'Use the light curve analysis tool', icon: '🧪' },
    { id: 'citizen', name: 'Citizen Scientist', description: 'Make 20 classifications', icon: '⭐' }
  ];
  
  const achievementsList = document.getElementById('achievement-list');
  achievementsList.innerHTML = '';
  
  achievements.forEach(achievement => {
    const item = document.createElement('div');
    item.className = 'achievement-item';
    item.innerHTML = `
      <div>${achievement.icon}</div>
      <div><strong>${achievement.name}</strong></div>
      <div><small>${achievement.description}</small></div>
    `;
    
    if (gameState.achievements.includes(achievement.id)) {
      item.classList.add('unlocked');
    }
    
    achievementsList.appendChild(item);
  });
}

function checkAchievements() {
  const newAchievements = [];
  
  if (gameState.hunterDiscoveries >= 1 && !gameState.achievements.includes('first_discovery')) {
    newAchievements.push('first_discovery');
  }
  if (gameState.hunterDiscoveries >= 10 && !gameState.achievements.includes('planet_hunter')) {
    newAchievements.push('planet_hunter');
  }
  if (gameState.guessStreak >= 5 && !gameState.achievements.includes('sharp_eye')) {
    newAchievements.push('sharp_eye');
  }
  
  newAchievements.forEach(id => {
    gameState.achievements.push(id);
  });
  
  if (newAchievements.length > 0) {
    initializeAchievements();
  }
}

function updateGameStats() {
  document.getElementById('hunter-score').textContent = gameState.hunterScore;
  document.getElementById('hunter-discoveries').textContent = gameState.hunterDiscoveries;
  document.getElementById('guess-correct').textContent = gameState.guessCorrect;
  document.getElementById('guess-streak').textContent = gameState.guessStreak;
}

// Tools Section
function initializeToolsSection() {
  setupToolModes();
  setupSimulationMode();
  setupAnalysisMode();
}

function setupToolModes() {
  const modeBtns = document.querySelectorAll('.mode-btn');
  const toolPanels = document.querySelectorAll('.tool-panel');
  
  modeBtns.forEach(btn => {
    btn.addEventListener('click', () => {
      modeBtns.forEach(b => b.classList.remove('active'));
      toolPanels.forEach(p => p.classList.remove('active'));
      
      btn.classList.add('active');
      const mode = btn.dataset.mode;
      document.getElementById(mode + '-mode').classList.add('active');
    });
  });
}

function setupSimulationMode() {
  const radiusSlider = document.getElementById('planet-radius');
  const distanceSlider = document.getElementById('orbital-distance');
  const inclinationSlider = document.getElementById('inclination');
  const generateBtn = document.getElementById('generate-curve');
  
  radiusSlider.addEventListener('input', updateSliderValue);
  distanceSlider.addEventListener('input', updateSliderValue);
  inclinationSlider.addEventListener('input', updateSliderValue);
  
  generateBtn.addEventListener('click', generateLightCurve);
  
  // Initial update
  updateSliderValue();
}

function updateSliderValue() {
  document.getElementById('radius-value').textContent = document.getElementById('planet-radius').value;
  document.getElementById('distance-value').textContent = document.getElementById('orbital-distance').value;
  document.getElementById('inclination-value').textContent = document.getElementById('inclination').value;
}

function generateLightCurve() {
  const radius = parseFloat(document.getElementById('planet-radius').value);
  const distance = parseFloat(document.getElementById('orbital-distance').value);
  const inclination = parseFloat(document.getElementById('inclination').value);
  
  const canvas = document.getElementById('simulated-curve');
  const ctx = canvas.getContext('2d');
  
  // Clear previous chart
  Chart.getChart(ctx)?.destroy();
  
  // Generate synthetic light curve data
  const timePoints = [];
  const fluxPoints = [];
  const transitDepth = Math.pow(radius / 10, 2) * 0.01; // Simplified calculation
  const transitDuration = 0.2 * Math.sqrt(distance);
  const period = Math.sqrt(Math.pow(distance, 3)) * 365; // Kepler's 3rd law approximation
  
  for (let i = 0; i <= 50; i++) {
    const time = i * 0.1;
    let flux = 1.0;
    
    // Add transit dip
    if (time >= 2.0 && time <= 2.0 + transitDuration) {
      const transitPhase = (time - 2.0) / transitDuration;
      flux = 1.0 - transitDepth * Math.sin(Math.PI * transitPhase);
    }
    
    // Add noise
    flux += (Math.random() - 0.5) * 0.0005;
    
    timePoints.push(time.toFixed(1));
    fluxPoints.push(flux);
  }
  
  new Chart(ctx, {
    type: 'line',
    data: {
      labels: timePoints,
      datasets: [{
        label: 'Relative Flux',
        data: fluxPoints,
        borderColor: '#32b8cd',
        backgroundColor: 'rgba(50, 184, 205, 0.1)',
        tension: 0.1,
        pointRadius: 1
      }]
    },
    options: {
      responsive: true,
      maintainAspectRatio: false,
      plugins: { legend: { display: false } },
      scales: {
        x: { title: { display: true, text: 'Time (days)', color: '#fff' }, ticks: { color: '#fff' } },
        y: { title: { display: true, text: 'Relative Flux', color: '#fff' }, ticks: { color: '#fff' } }
      }
    }
  });
  
  // Update calculated parameters
  document.getElementById('transit-depth').textContent = (transitDepth * 100).toFixed(3) + '%';
  document.getElementById('transit-duration').textContent = transitDuration.toFixed(2) + ' hours';
  document.getElementById('orbital-period').textContent = period.toFixed(1) + ' days';
  
  // Unlock scientist achievement
  if (!gameState.achievements.includes('scientist')) {
    gameState.achievements.push('scientist');
    initializeAchievements();
  }
}
// =============== Exoplanet ML Model Section ===============
document.getElementById('uploadBtn').addEventListener('click', async () => {
  const fileInput = document.getElementById('csvFile');
  const file = fileInput.files[0];
  if (!file) {
    alert('من فضلك اختار ملف CSV أولاً');
    return;
  }

  const formData = new FormData();
  formData.append('file', file);

  try {
    const response = await fetch('http://127.0.0.1:5000/predict', {
      method: 'POST',
      body: formData
    });

    const data = await response.json();

    if (data.error) {
      alert(data.error);
      return;
    }

    // عرض النتائج في الجدول
    const table = document.getElementById('results');
    table.innerHTML = `
      <tr><th>#</th><th>Prediction</th></tr>
      ${data.results.map((r, i) => `
        <tr><td>${i + 1}</td><td>${r.Prediction}</td></tr>
      `).join('')}
    `;

  } catch (error) {
    console.error(error);
    alert('حدث خطأ أثناء إرسال الملف للسيرفر.');
  }
});


function setupAnalysisMode() {
  const uploadArea = document.getElementById('upload-area');
  const fileInput = document.getElementById('file-input');
  
  uploadArea.addEventListener('click', () => fileInput.click());
  uploadArea.addEventListener('dragover', (e) => {
    e.preventDefault();
    uploadArea.style.borderColor = 'rgba(50, 184, 205, 0.6)';
  });
  uploadArea.addEventListener('dragleave', () => {
    uploadArea.style.borderColor = 'rgba(50, 184, 205, 0.4)';
  });
  uploadArea.addEventListener('drop', (e) => {
    e.preventDefault();
    uploadArea.style.borderColor = 'rgba(50, 184, 205, 0.4)';
    const files = e.dataTransfer.files;
    if (files.length > 0) {
      processUploadedFile(files[0]);
    }
  });
  
  fileInput.addEventListener('change', (e) => {
    if (e.target.files.length > 0) {
      processUploadedFile(e.target.files[0]);
    }
  });
}

function loadSampleData() {
  // Simulate loading sample data
  const sampleData = generateSampleLightCurveData();
  analyzeData(sampleData);
}

function processUploadedFile(file) {
  const reader = new FileReader();
  reader.onload = (e) => {
    try {
      const csvData = e.target.result;
      const parsedData = parseCSVData(csvData);
      analyzeData(parsedData);
    } catch (error) {
      alert('Error processing file. Please ensure it\'s a valid CSV with Time and Flux columns.');
    }
  };
  reader.readAsText(file);
}

function parseCSVData(csvText) {
  const lines = csvText.split('\n');
  const data = { time: [], flux: [] };
  
  for (let i = 1; i < lines.length; i++) { // Skip header
    const columns = lines[i].split(',');
    if (columns.length >= 2) {
      const time = parseFloat(columns[0]);
      const flux = parseFloat(columns[1]);
      if (!isNaN(time) && !isNaN(flux)) {
        data.time.push(time);
        data.flux.push(flux);
      }
    }
  }
  
  return data;
}

function generateSampleLightCurveData() {
  const data = { time: [], flux: [] };
  
  for (let i = 0; i <= 100; i++) {
    const time = i * 0.05;
    let flux = 1.0;
    
    // Add a transit at time 2.0-2.3
    if (time >= 2.0 && time <= 2.3) {
      const transitPhase = (time - 2.0) / 0.3;
      flux = 1.0 - 0.008 * Math.sin(Math.PI * transitPhase);
    }
    
    // Add noise
    flux += (Math.random() - 0.5) * 0.001;
    
    data.time.push(time);
    data.flux.push(flux);
  }
  
  return data;
}

function analyzeData(data) {
  const canvas = document.getElementById('analysis-chart');
  const ctx = canvas.getContext('2d');
  
  // Clear previous chart
  Chart.getChart(ctx)?.destroy();
  
  // Create chart
  new Chart(ctx, {
    type: 'line',
    data: {
      labels: data.time.map(t => t.toFixed(2)),
      datasets: [{
        label: 'Relative Flux',
        data: data.flux,
        borderColor: '#32b8cd',
        backgroundColor: 'rgba(50, 184, 205, 0.1)',
        tension: 0.1,
        pointRadius: 1
      }]
    },
    options: {
      responsive: true,
      maintainAspectRatio: false,
      plugins: { legend: { display: false } },
      scales: {
        x: { title: { display: true, text: 'Time (days)', color: '#fff' }, ticks: { color: '#fff' } },
        y: { title: { display: true, text: 'Relative Flux', color: '#fff' }, ticks: { color: '#fff' } }
      }
    }
  });
  
  // Simulate AI analysis
  const minFlux = Math.min(...data.flux);
  const transitDepth = (1.0 - minFlux) * 100;
  const confidence = transitDepth > 0.2 ? Math.min(95, transitDepth * 10) : Math.random() * 30;
  
  document.getElementById('detection-confidence').textContent = confidence.toFixed(1) + '%';
  document.getElementById('extracted-radius').textContent = (Math.sqrt(transitDepth / 100) * 10).toFixed(2) + ' Earth radii';
  document.getElementById('extracted-period').textContent = (Math.random() * 50 + 10).toFixed(1) + ' days';
  
  document.querySelector('.analysis-results').style.display = 'block';
}

// Community Section
function initializeCommunitySection() {
  renderNewsItems();
  setupCitizenScience();
}

function renderNewsItems() {
  const newsList = document.getElementById('news-list');
  newsList.innerHTML = '';
  
  exoplanetData.recent_discoveries.forEach(news => {
    const item = document.createElement('div');
    item.className = 'news-item';
    item.innerHTML = `
      <div class="news-date">${news.date}</div>
      <div class="news-category">${news.category}</div>
      <div class="news-title">${news.title}</div>
      <div class="news-summary">${news.summary}</div>
    `;
    newsList.appendChild(item);
  });
}

function setupCitizenScience() {
  generateClassificationTask();
  setupClassificationButtons();
}

function generateClassificationTask() {
  const canvas = document.getElementById('classification-curve');
  const ctx = canvas.getContext('2d');
  
  // Clear previous chart
  Chart.getChart(ctx)?.destroy();
  
  const taskTypes = ['planet', 'binary', 'noise'];
  const taskType = taskTypes[Math.floor(Math.random() * taskTypes.length)];
  
  let data = { time: [], flux: [] };
  
  if (taskType === 'planet') {
    // Planet transit
    for (let i = 0; i <= 30; i++) {
      const time = i * 0.1;
      let flux = 1.0;
      if (time >= 1.0 && time <= 1.4) {
        const phase = (time - 1.0) / 0.4;
        flux = 1.0 - 0.005 * Math.sin(Math.PI * phase);
      }
      flux += (Math.random() - 0.5) * 0.001;
      data.time.push(time);
      data.flux.push(flux);
    }
  } else if (taskType === 'binary') {
    // Binary star eclipse
    for (let i = 0; i <= 30; i++) {
      const time = i * 0.1;
      let flux = 1.0;
      if (time >= 1.0 && time <= 1.8) {
        const phase = (time - 1.0) / 0.8;
        flux = 1.0 - 0.15 * Math.sin(Math.PI * phase);
      }
      flux += (Math.random() - 0.5) * 0.001;
      data.time.push(time);
      data.flux.push(flux);
    }
  } else {
    // Just noise
    for (let i = 0; i <= 30; i++) {
      const time = i * 0.1;
      const flux = 1.0 + (Math.random() - 0.5) * 0.01;
      data.time.push(time);
      data.flux.push(flux);
    }
  }
  
  // Store correct answer
  canvas.dataset.correct = taskType;
  
  new Chart(ctx, {
    type: 'line',
    data: {
      labels: data.time.map(t => t.toFixed(1)),
      datasets: [{
        label: 'Relative Flux',
        data: data.flux,
        borderColor: '#32b8cd',
        backgroundColor: 'rgba(50, 184, 205, 0.1)',
        tension: 0.1,
        pointRadius: 2
      }]
    },
    options: {
      responsive: true,
      maintainAspectRatio: false,
      plugins: { legend: { display: false } },
      scales: {
        x: { title: { display: true, text: 'Time (days)', color: '#fff' }, ticks: { color: '#fff' } },
        y: { title: { display: true, text: 'Relative Flux', color: '#fff' }, ticks: { color: '#fff' } }
      }
    }
  });
}

function setupClassificationButtons() {
  const classifyBtns = document.querySelectorAll('.classify-btn');
  
  classifyBtns.forEach(btn => {
    btn.addEventListener('click', () => {
      const classification = btn.dataset.classification;
      const canvas = document.getElementById('classification-curve');
      const correct = canvas.dataset.correct;
      
      gameState.classifications++;
      document.getElementById('classifications-count').textContent = gameState.classifications;
      
      // Simple feedback
      if (classification === correct) {
        btn.style.backgroundColor = 'rgba(0, 255, 100, 0.3)';
      } else {
        btn.style.backgroundColor = 'rgba(255, 107, 107, 0.3)';
      }
      
      setTimeout(() => {
        btn.style.backgroundColor = '';
        generateClassificationTask();
      }, 1500);
      
      // Check for citizen scientist achievement
      if (gameState.classifications >= 20 && !gameState.achievements.includes('citizen')) {
        gameState.achievements.push('citizen');
        initializeAchievements();
      }
    });
  });
}

// Modal functionality
function initializeModal() {
  const modal = document.getElementById('planet-modal');
  const closeBtn = document.querySelector('.modal-close');
  
  closeBtn.addEventListener('click', closePlanetModal);
  modal.addEventListener('click', (e) => {
    if (e.target === modal) {
      closePlanetModal();
    }
  });
  
  document.addEventListener('keydown', (e) => {
    if (e.key === 'Escape') {
      closePlanetModal();
    }
  });
}

function openPlanetModal(planet) {
  const modal = document.getElementById('planet-modal');
  
  // Populate modal content
  document.getElementById('modal-planet-name').textContent = planet.name;
  document.getElementById('modal-star').textContent = planet.star;
  document.getElementById('modal-radius').textContent = planet.radius_earth.toFixed(2) + '× Earth';
  document.getElementById('modal-mass').textContent = planet.mass_earth.toFixed(2) + '× Earth';
  document.getElementById('modal-period').textContent = planet.orbital_period_days.toFixed(1) + ' days';
  document.getElementById('modal-distance').textContent = planet.distance_au.toFixed(3) + ' AU';
  document.getElementById('modal-temperature').textContent = planet.temperature_k + ' K';
  document.getElementById('modal-method').textContent = planet.discovery_method;
  document.getElementById('modal-year').textContent = planet.discovery_year;
  document.getElementById('modal-habitability').textContent = planet.habitability_score + '/10';
  document.getElementById('modal-description').textContent = planet.description;
  
  // Set planet render style
  const render = document.getElementById('modal-planet-render');
  render.className = 'planet-render';
  
  if (planet.radius_earth < 1.5) {
    render.classList.add('earth-like');
  } else if (planet.radius_earth < 4) {
    render.classList.add('super-earth');
  } else {
    render.classList.add('gas-giant');
  }
  
  modal.classList.remove('hidden');
  
  // Check for explorer achievement
  if (!gameState.achievements.includes('explorer')) {
    const viewedPlanets = JSON.parse(localStorage.getItem('viewedPlanets') || '[]');
    if (!viewedPlanets.includes(planet.name)) {
      viewedPlanets.push(planet.name);
      try {
        localStorage.setItem('viewedPlanets', JSON.stringify(viewedPlanets));
      } catch (e) {
        // LocalStorage not available, just keep track in memory
      }
      
      if (viewedPlanets.length >= 5) {
        gameState.achievements.push('explorer');
        initializeAchievements();
      }
    }
  }
}

function closePlanetModal() {
  document.getElementById('planet-modal').classList.add('hidden');
}

// Initialize when DOM is ready
if (document.readyState === 'loading') {
  document.addEventListener('DOMContentLoaded', () => {
    // Already handled above
  });
}
