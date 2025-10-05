// Global Variables
let scene, camera, renderer, controls;
let hostStars = [];
let hostStarData = [];
let raycaster, mouse;
let tooltip;
let currentFilter = { telescope: 'all', status: 'all' };
let starTexture, galaxyCenter, galaxyBackground;
let loadingProgress = 0;




// --- Constants & assumptions ---
const SUN_DISTANCE_FROM_GALACTIC_CENTER_LY = 27000; // تقريبياً بالـ light-years
// Sagittarius A* approximate equatorial coordinates (RA, Dec) used to place galactic center
const SGR_A_RA_DEG = 266.41683; // ~17h45m -> degrees
const SGR_A_DEC_DEG = -29.00781;

// Initialize Application
document.addEventListener('DOMContentLoaded', function() {
    initTooltip();
    setupEventListeners();
    loadExoplanetData();
});

// Initialize tooltip reference
function initTooltip() {
    tooltip = document.getElementById('tooltip');
    mouse = new THREE.Vector2();
    raycaster = new THREE.Raycaster();
}

// Setup all event listeners
function setupEventListeners() {
    // Telescope filter buttons
    document.querySelectorAll('[data-filter]').forEach(btn => {
        btn.addEventListener('click', (e) => {
            setTelescopeFilter(e.target.dataset.filter);
        });
    });

    // Status filter buttons
    document.querySelectorAll('[data-status]').forEach(btn => {
        btn.addEventListener('click', (e) => {
            setStatusFilter(e.target.dataset.status);
        });
    });

    // Reset view button
    const resetBtn = document.getElementById('resetView');
    if (resetBtn) resetBtn.addEventListener('click', resetView);

    // Mouse events for tooltips
    document.addEventListener('mousemove', onMouseMove);
    document.addEventListener('mouseout', hideTooltip);
}

// Update progress bar
function updateProgress(progress) {
    loadingProgress = progress;
    const fill = document.getElementById('progressFill');
    const text = document.getElementById('progressText');
    if (fill) fill.style.width = progress + '%';
    if (text) text.textContent = Math.round(progress) + '%';
}

// Load real exoplanet data from JSON file
async function loadExoplanetData() {
    try {
        updateProgress(10);
        const response = await fetch('https://ppl-ai-code-interpreter-files.s3.amazonaws.com/web/direct-files/077031842b7d6b65e1ba7d2376d28142/d040a752-fe8c-44c8-92af-5c7620dd0f28/6f74b3ca.json');
        updateProgress(30);
        
        const data = await response.json();
        hostStarData = data.host_stars || [];
        updateProgress(50);
        
        console.log(`Loaded ${hostStarData.length} exoplanet host stars`);
        updateStarCounts();
        updateProgress(70);
        
        initThreeJS();
        updateProgress(90);
        
        setTimeout(() => {
            updateProgress(100);
            setTimeout(hideLoadingScreen, 500);
        }, 500);
    } catch (error) {
        console.error('Failed to load exoplanet data:', error);
        hideLoadingScreen();
        alert('Failed to load exoplanet data. Please refresh the page to try again.');
    }
}

// Initialize Three.js scene
function initThreeJS() {
    // Create scene
    scene = new THREE.Scene();
    scene.fog = new THREE.Fog(0x000000, 8000, 25000);

    // Create camera
    const canvas = document.getElementById('threejs-canvas');
    const aspect = canvas.clientWidth / canvas.clientHeight;
    camera = new THREE.PerspectiveCamera(60, aspect, 1, 500000);
    camera.position.set(0, 3000, 12000);

    // Create renderer
    renderer = new THREE.WebGLRenderer({
        canvas: canvas,
        antialias: true,
        alpha: false
    });
    renderer.setSize(canvas.clientWidth, canvas.clientHeight);
    renderer.setPixelRatio(Math.min(window.devicePixelRatio, 2));
    renderer.setClearColor(0x000000);

    // Create star texture
    createStarTexture();

    // Create realistic galaxy background (still kept, but will be positioned relative to Sun)
    createRealisticGalaxyBackground();

    // Create galactic center (Sagittarius A*) at correct place relative to Sun
    createGalacticCenter();

    // Create background galaxy stars (white, non-interactive)
    createBackgroundGalaxyStars();

    // Create orbit controls - centered on the Sun (observer)
    controls = new THREE.OrbitControls(camera, renderer.domElement);
    controls.target.set(0, 0, 0); // Focus on Sun / observer at origin
    controls.enableDamping = true;
    controls.dampingFactor = 0.05;
    controls.screenSpacePanning = false;
    controls.minDistance = 200;
    controls.maxDistance = 300000;
    controls.maxPolarAngle = Math.PI;
    controls.enablePan = true; // allow panning for observer-centric navigation

    // Create host stars from real data (now relative to Sun)
    createHostStarsFromData();

    // Handle window resize
    window.addEventListener('resize', onWindowResize);

    // Start animation loop
    animate();
}

// Create realistic star texture with glow
function createStarTexture() {
    const canvas = document.createElement('canvas');
    canvas.width = 128;
    canvas.height = 128;
    const context = canvas.getContext('2d');

    const centerX = 64;
    const centerY = 64;

    // Create radial gradient for star glow
    const gradient = context.createRadialGradient(centerX, centerY, 0, centerX, centerY, 64);
    gradient.addColorStop(0, 'rgba(255, 255, 255, 1)');
    gradient.addColorStop(0.1, 'rgba(255, 255, 255, 0.9)');
    gradient.addColorStop(0.3, 'rgba(255, 255, 255, 0.6)');
    gradient.addColorStop(0.7, 'rgba(255, 255, 255, 0.2)');
    gradient.addColorStop(1, 'rgba(255, 255, 255, 0)');

    context.fillStyle = gradient;
    context.fillRect(0, 0, 128, 128);

    // Add bright center point
    context.beginPath();
    context.arc(centerX, centerY, 8, 0, Math.PI * 2);
    context.fillStyle = 'rgba(255, 255, 255, 1)';
    context.fill();

    // Add cross-shaped diffraction spikes
    context.strokeStyle = 'rgba(255, 255, 255, 0.8)';
    context.lineWidth = 2;
    context.beginPath();
    context.moveTo(centerX, 10);
    context.lineTo(centerX, 118);
    context.moveTo(10, centerY);
    context.lineTo(118, centerY);
    context.stroke();

    starTexture = new THREE.CanvasTexture(canvas);
}

// Create realistic Milky Way galaxy background
function createRealisticGalaxyBackground() {
    // Create procedural galaxy texture (kept as visual background)
    const canvas = document.createElement('canvas');
    canvas.width = 4096;
    canvas.height = 2048;
    const context = canvas.getContext('2d');

    // Deep space background
    const spaceGradient = context.createRadialGradient(2048, 1024, 0, 2048, 1024, 2048);
    spaceGradient.addColorStop(0, 'rgba(255, 200, 100, 0.15)'); // Warm galactic center
    spaceGradient.addColorStop(0.2, 'rgba(150, 180, 255, 0.08)'); // Blue-white disk
    spaceGradient.addColorStop(0.5, 'rgba(100, 130, 200, 0.04)'); // Outer disk
    spaceGradient.addColorStop(0.8, 'rgba(50, 80, 150, 0.02)'); // Halo
    spaceGradient.addColorStop(1, 'rgba(20, 30, 60, 0.01)'); // Deep space

    context.fillStyle = spaceGradient;
    context.fillRect(0, 0, 4096, 2048);

    // Add spiral arms with realistic structure
    context.globalCompositeOperation = 'screen';
    
    // Perseus Arm
    drawSpiralArm(context, 2048, 1024, 0.3, 4, 'rgba(200, 220, 255, 0.12)');
    
    // Sagittarius Arm  
    drawSpiralArm(context, 2048, 1024, -0.8, 4, 'rgba(180, 200, 255, 0.10)');
    
    // Orion Spur (local arm)
    drawSpiralArm(context, 2048, 1024, 1.2, 2.5, 'rgba(220, 230, 255, 0.08)');
    
    // Outer arm
    drawSpiralArm(context, 2048, 1024, 2.1, 3, 'rgba(160, 180, 255, 0.06)');

    // Add dust lanes
    context.globalCompositeOperation = 'multiply';
    for (let i = 0; i < 8; i++) {
        const angle = (i / 8) * Math.PI * 2;
        const x = 2048 + Math.cos(angle) * (800 + i * 200);
        const y = 1024 + Math.sin(angle) * (200 + i * 50);
        
        const dustGradient = context.createRadialGradient(x, y, 0, x, y, 400 + i * 100);
        dustGradient.addColorStop(0, 'rgba(80, 60, 40, 0.8)');
        dustGradient.addColorStop(0.5, 'rgba(60, 50, 35, 0.4)');
        dustGradient.addColorStop(1, 'rgba(0, 0, 0, 0)');
        
        context.fillStyle = dustGradient;
        context.beginPath();
        context.arc(x, y, 400 + i * 100, 0, Math.PI * 2);
        context.fill();
    }

    // Add HII regions (star-forming nebulae)
    context.globalCompositeOperation = 'screen';
    for (let i = 0; i < 12; i++) {
        const angle = Math.random() * Math.PI * 2;
        const radius = 600 + Math.random() * 1000;
        const x = 2048 + Math.cos(angle) * radius;
        const y = 1024 + Math.sin(angle) * radius * 0.3;
        
        const nebulaGradient = context.createRadialGradient(x, y, 0, x, y, 150 + Math.random() * 100);
        nebulaGradient.addColorStop(0, 'rgba(255, 100, 150, 0.15)');
        nebulaGradient.addColorStop(0.3, 'rgba(255, 150, 100, 0.08)');
        nebulaGradient.addColorStop(1, 'rgba(255, 200, 150, 0)');
        
        context.fillStyle = nebulaGradient;
        context.beginPath();
        context.arc(x, y, 150 + Math.random() * 100, 0, Math.PI * 2);
        context.fill();
    }

    const galaxyTexture = new THREE.CanvasTexture(canvas);
    
    // Create galaxy background sphere (very large, but we'll place its center at the true galactic center in world space)
    const sphereGeometry = new THREE.SphereGeometry(450000, 64, 32); // larger for observer-centric scale
    const sphereMaterial = new THREE.MeshBasicMaterial({
        map: galaxyTexture,
        side: THREE.BackSide,
        transparent: true,
        opacity: 0.6
    });
    
    galaxyBackground = new THREE.Mesh(sphereGeometry, sphereMaterial);
    // We'll position this mesh later when we create the galactic center so it surrounds the true galactic center
    scene.add(galaxyBackground);
}

// Draw realistic spiral arm
function drawSpiralArm(context, centerX, centerY, startAngle, armTightness, color) {
    for (let r = 200; r < 1800; r += 20) {
        const angle = startAngle + (r / 300) * armTightness;
        const x = centerX + Math.cos(angle) * r;
        const y = centerY + Math.sin(angle) * r * 0.15; // Flatten for disk appearance
        
        const armGradient = context.createRadialGradient(x, y, 0, x, y, 80 + r * 0.05);
        armGradient.addColorStop(0, color);
        armGradient.addColorStop(0.3, color.replace(/0\.\d+/, '0.06'));
        armGradient.addColorStop(1, color.replace(/0\.\d+/, '0'));
        
        context.fillStyle = armGradient;
        context.beginPath();
        context.arc(x, y, 60 + r * 0.03, 0, Math.PI * 2);
        context.fill();
    }
}

// Create galactic center (Sagittarius A*) and position it relative to Sun (origin)
function createGalacticCenter() {
    // Compute position vector for Sagittarius A* relative to Sun.
    // Use RA/Dec of Sgr A* and distance = SUN_DISTANCE_FROM_GALACTIC_CENTER_LY.
    const galCenterPos = raDecToXYZ(SGR_A_RA_DEG, SGR_A_DEC_DEG, SUN_DISTANCE_FROM_GALACTIC_CENTER_LY);

    // Central black hole (visual marker)
    const centerGeometry = new THREE.SphereGeometry(80, 32, 16);
    const centerMaterial = new THREE.MeshBasicMaterial({
        color: 0x000000,
        transparent: true,
        opacity: 1
    });
    
    const blackHole = new THREE.Mesh(centerGeometry, centerMaterial);
    
    // Accretion disk with realistic colors
    const diskGeometry = new THREE.RingGeometry(100, 300, 64);
    const diskMaterial = new THREE.MeshBasicMaterial({
        color: 0xFFB84D,
        transparent: true,
        opacity: 0.6,
        side: THREE.DoubleSide
    });
    
    const accretionDisk = new THREE.Mesh(diskGeometry, diskMaterial);
    accretionDisk.rotation.x = Math.PI / 2;
    
    // Subtle glow around center
    const glowGeometry = new THREE.SphereGeometry(500, 16, 8);
    const glowMaterial = new THREE.MeshBasicMaterial({
        color: 0xFFD700,
        transparent: true,
        opacity: 0.12
    });
    
    const glow = new THREE.Mesh(glowGeometry, glowMaterial);
    
    // Group galactic center components
    galaxyCenter = new THREE.Group();
    galaxyCenter.add(blackHole);
    galaxyCenter.add(accretionDisk);
    galaxyCenter.add(glow);
    
    // Position the galactic center at computed coordinates
    galaxyCenter.position.set(galCenterPos.x, galCenterPos.y, galCenterPos.z);
    scene.add(galaxyCenter);
    
    // Position galaxyBackground so it's centered on galactic center (so the disk texture aligns visually)
    if (galaxyBackground) {
        galaxyBackground.position.set(galCenterPos.x, galCenterPos.y, galCenterPos.z);
    }
    
    // Add subtle central light (for visual)
    const centerLight = new THREE.PointLight(0xFFD700, 1.5, 80000);
    centerLight.position.set(galCenterPos.x, galCenterPos.y, galCenterPos.z);
    scene.add(centerLight);
}

// Create background galaxy stars (white, non-interactive)
function createBackgroundGalaxyStars() {
    const backgroundGeometry = new THREE.BufferGeometry();
    const backgroundPositions = [];
    const backgroundColors = [];
    const backgroundSizes = [];

    // Create realistic stellar density distribution (kept local to galactic coordinates, but later drawn in world coordinates)
    for (let i = 0; i < 15000; i++) {
        // Realistic galactic distribution
        const u = Math.random();
        const v = Math.random();
        
        // Exponential disk distribution (radius in ly)
        const radius = -Math.log(1 - u) * 8000 + 1000;
        const height = (Math.random() - 0.5) * Math.exp(-radius / 5000) * 200;
        const angle = v * Math.PI * 2;
        
        const x = radius * Math.cos(angle);
        const y = height;
        const z = radius * Math.sin(angle);

        // These coordinates are roughly galactocentric coordinates where (0,0,0) is galaxy center.
        // To convert to world-space where (0,0,0) is Sun, we shift by -vector(Sun->GalCenter).
        // We'll compute that shift now:
        const sunToGalCenter = raDecToXYZ(SGR_A_RA_DEG, SGR_A_DEC_DEG, SUN_DISTANCE_FROM_GALACTIC_CENTER_LY);
        // Convert galactocentric (x,y,z) to RA/Dec style isn't trivial; for visual purposes we map disk coords into world space
        // We'll place background stars around galactic center by offsetting with galCenter position:
        backgroundPositions.push(x + sunToGalCenter.x, y + sunToGalCenter.y, z + sunToGalCenter.z);
        
        // All background stars are pure white
        const brightness = 0.3 + Math.random() * 0.4;
        backgroundColors.push(brightness, brightness, brightness);
        
        // Varied sizes for realism
        const size = 1 + Math.random() * 3;
        backgroundSizes.push(size);
    }

    backgroundGeometry.setAttribute('position', new THREE.Float32BufferAttribute(backgroundPositions, 3));
    backgroundGeometry.setAttribute('color', new THREE.Float32BufferAttribute(backgroundColors, 3));
    backgroundGeometry.setAttribute('size', new THREE.Float32BufferAttribute(backgroundSizes, 1));

    const backgroundMaterial = new THREE.PointsMaterial({
        size: 3,
        sizeAttenuation: true,
        vertexColors: true,
        transparent: true,
        opacity: 0.6
    });

    const backgroundStars = new THREE.Points(backgroundGeometry, backgroundMaterial);
    scene.add(backgroundStars);
    
    console.log(`Created 15,000 background galaxy stars`);
}

// Convert RA/Dec/Distance (light-years) to Cartesian coordinates with origin = Sun (observer)
// RA, Dec expected in degrees; distance in light-years.
function raDecToXYZ(raDeg, decDeg, distanceLy) {
    const raRad = (raDeg * Math.PI) / 180;
    const decRad = (decDeg * Math.PI) / 180;

    // Standard spherical -> Cartesian
    const x = distanceLy * Math.cos(decRad) * Math.cos(raRad);
    const y = distanceLy * Math.cos(decRad) * Math.sin(raRad);
    const z = distanceLy * Math.sin(decRad);

    return { x, y, z };
}

// Create host stars from real exoplanet data (observer-centric: origin = Sun)
function createHostStarsFromData() {
    hostStars = [];

    hostStarData.forEach((star, index) => {
        // --- Determine distance from Sun (prefer explicit fields) ---
        let distanceLy = null;

        // common possible fields (try in order)
        if (star.distance_from_earth) {
            distanceLy = Number(star.distance_from_earth);
        } else if (star.distance) {
            distanceLy = Number(star.distance);
        } else if (star.parallax && Number(star.parallax) > 0) {
            // parallax in milliarcseconds? if so: distance (pc) = 1 / (parallax (arcsec))
            // many catalogs use parallax in mas; attempt best-effort:
            const p = Number(star.parallax);
            // assume parallax in mas -> convert to arcsec
            const parallaxArcsec = p > 1 ? p / 1000 : p; // if p>1 likely mas
            const distancePc = parallaxArcsec > 0 ? 1 / parallaxArcsec : null;
            if (distancePc) distanceLy = distancePc * 3.26156; // 1 parsec = 3.26156 ly
        } else if (star.distance_from_galactic_center) {
            // If only galactocentric distance is available, estimate distance to Sun by simple difference:
            // |d_galcenter - R_sun|
            const dGC = Number(star.distance_from_galactic_center);
            if (!isNaN(dGC)) {
                distanceLy = Math.abs(dGC - SUN_DISTANCE_FROM_GALACTIC_CENTER_LY);
                // if distance becomes zero (rare), fallback to small offset
                if (distanceLy < 1) distanceLy = 50 + Math.random() * 500;
            }
        } 

        // Final fallback: if no distance info, create a plausible visualization distance
        if (!distanceLy || isNaN(distanceLy) || distanceLy <= 0) {
            distanceLy = 100 + Math.random() * 30000; // visual fallback
        }

        // Convert RA/Dec to world XYZ relative to Sun
        const pos = raDecToXYZ(star.ra, star.dec, distanceLy);

        // Get star color based on telescope source and status
        const color = getHostStarColor(star.source || 'unknown', star.status || 'UNKNOWN');
        
        // Create sprite for the star
        const material = new THREE.SpriteMaterial({
            map: starTexture,
            transparent: true,
            opacity: 0.95,
            color: color,
            blending: THREE.AdditiveBlending
        });

        const sprite = new THREE.Sprite(material);
        sprite.position.set(pos.x, pos.y, pos.z);
        
        // Size based on number of planets and brightness
        const planetCount = star.total_planets || 1;
        const size = 25 + (planetCount * 8) + Math.random() * 15;
        sprite.scale.setScalar(size);

        // Compute approximate distance from Sun for tooltip (rounded)
        const distanceFromSunRounded = Math.round(distanceLy);

        // Store star data for interaction
        sprite.userData = {
            index: index,
            name: star.name || star.hostname || `Star ${index}`,
            ra: star.ra,
            dec: star.dec,
            source: star.source || 'Unknown',
            status: star.status || 'Unknown',
            total_planets: star.total_planets || 0,
            confirmed_planets: star.confirmed_planets || 0,
            candidate_planets: star.candidate_planets || 0,
            avg_planet_radius: star.avg_planet_radius || null,
            avg_planet_temp: star.avg_planet_temp || null,
            avg_planet_period: star.avg_planet_period || null,
            distance_from_sun: distanceFromSunRounded,
            distance_from_center: Math.round(star.distance_from_galactic_center || (SUN_DISTANCE_FROM_GALACTIC_CENTER_LY + distanceLy)),
            galaxy_arm: star.galaxy_arm || 'Unknown',
            planets: star.planets || [],
            originalColor: color,
            isHostStar: true // Flag to identify host stars
        };

        hostStars.push(sprite);
        scene.add(sprite);
    });

    console.log(`Created ${hostStars.length} host stars from real exoplanet data`);
    updateVisibleCount();
}

// Get host star color based on telescope source and status
function getHostStarColor(source, status) {
    const s = (source || '').toString().toUpperCase();
    const st = (status || '').toString().toUpperCase();
    switch (s) {
        case 'KEPLER':
            return st === 'CONFIRMED' ? new THREE.Color(0x00CCFF) : new THREE.Color(0x0099CC);
        case 'TESS':
            return st === 'CONFIRMED' ? new THREE.Color(0xFF00AA) : new THREE.Color(0xCC0088);
        default:
            return st === 'CONFIRMED' ? new THREE.Color(0xFFFFFF) : new THREE.Color(0xAAAAFF);
    }
}

// Update star counts in UI
function updateStarCounts() {
    if (!hostStarData || hostStarData.length === 0) return;
    
    const keplerCount = hostStarData.filter(s => (s.source || '').toString().toUpperCase() === 'KEPLER').length;
    const tessCount = hostStarData.filter(s => (s.source || '').toString().toUpperCase() === 'TESS').length;
    const confirmedCount = hostStarData.filter(s => (s.status || '').toString().toUpperCase() === 'CONFIRMED').length;
    const candidateCount = hostStarData.filter(s => (s.status || '').toString().toUpperCase() === 'CANDIDATE').length;

    const el = id => document.getElementById(id);
    if (el('countAll')) el('countAll').textContent = hostStarData.length.toLocaleString();
    if (el('countKepler')) el('countKepler').textContent = keplerCount.toLocaleString();
    if (el('countTESS')) el('countTESS').textContent = tessCount.toLocaleString();
    if (el('countConfirmed')) el('countConfirmed').textContent = confirmedCount.toLocaleString();
    if (el('countCandidate')) el('countCandidate').textContent = candidateCount.toLocaleString();
    if (el('totalCount')) el('totalCount').textContent = hostStarData.length.toLocaleString();
}

// Update visible star count
function updateVisibleCount() {
    const visibleStars = hostStars.filter(star => star.visible !== false).length;
    const el = document.getElementById('visibleCount');
    if (el) el.textContent = visibleStars.toLocaleString();
}

// Apply filters to stars
function applyFilters() {
    hostStars.forEach(star => {
        let visible = true;

        // Apply telescope filter
        if (currentFilter.telescope !== 'all') {
            visible = visible && (star.userData.source || '').toString().toUpperCase() === currentFilter.telescope.toUpperCase();
        }

        // Apply status filter
        if (currentFilter.status !== 'all') {
            visible = visible && (star.userData.status || '').toString().toUpperCase() === currentFilter.status.toUpperCase();
        }

        star.visible = visible;
    });

    updateVisibleCount();
}

// Set telescope filter
function setTelescopeFilter(filter) {
    currentFilter.telescope = filter;

    // Update button states
    document.querySelectorAll('[data-filter]').forEach(btn => {
        btn.classList.remove('active', 'btn--primary');
        btn.classList.add('btn--outline');
    });

    const activeBtn = document.querySelector(`[data-filter="${filter}"]`);
    if (activeBtn) {
        activeBtn.classList.add('active', 'btn--primary');
        activeBtn.classList.remove('btn--outline');
    }

    applyFilters();
}

// Set status filter
function setStatusFilter(status) {
    currentFilter.status = status;

    // Update button states
    document.querySelectorAll('[data-status]').forEach(btn => {
        btn.classList.remove('active', 'btn--primary');
        btn.classList.add('btn--outline');
    });

    const activeBtn = document.querySelector(`[data-status="${status}"]`);
    if (activeBtn) {
        activeBtn.classList.add('active', 'btn--primary');
        activeBtn.classList.remove('btn--outline');
    }

    applyFilters();
}

// Reset view and filters
function resetView() {
    // Reset camera
    controls.reset();
    camera.position.set(0, 3000, 12000);
    controls.target.set(0, 0, 0);
    controls.update();
    
    // Reset filters
    setTelescopeFilter('all');
    setStatusFilter('all');
}

// Handle mouse movement for tooltips
function onMouseMove(event) {
    const canvas = document.getElementById('threejs-canvas');
    if (!canvas) return;
    const rect = canvas.getBoundingClientRect();
    
    mouse.x = ((event.clientX - rect.left) / rect.width) * 2 - 1;
    mouse.y = -((event.clientY - rect.top) / rect.height) * 2 + 1;

    // Raycast to find intersections with host stars only
    raycaster.setFromCamera(mouse, camera);
    const visibleHostStars = hostStars.filter(star => star.visible !== false && star.userData.isHostStar);
    const intersects = raycaster.intersectObjects(visibleHostStars);

    if (intersects.length > 0) {
        const star = intersects[0].object;
        showTooltip(event, star.userData);
    } else {
        hideTooltip();
    }
}

// Show tooltip with detailed star information
function showTooltip(event, starData) {
    if (!tooltip) return;
    tooltip.classList.remove('hidden');
    
    const setText = (id, text) => {
        const el = document.getElementById(id);
        if (el) el.textContent = text;
    };

    setText('tooltipName', starData.name);
    setText('tooltipSource', starData.source);
    setText('tooltipStatus', starData.status);
    setText('tooltipPlanets', `${starData.total_planets} (${starData.confirmed_planets} confirmed, ${starData.candidate_planets} candidates)`);
    
    const avgRadius = starData.avg_planet_radius ? `${Number(starData.avg_planet_radius).toFixed(2)} Earth radii` : 'N/A';
    setText('tooltipRadius', avgRadius);
    
    setText('tooltipDistance', `${starData.distance_from_sun.toLocaleString()} light-years`);
    setText('tooltipArm', starData.galaxy_arm || 'Unknown');

    // Position tooltip
    tooltip.style.left = event.clientX + 12 + 'px';
    tooltip.style.top = event.clientY + 12 + 'px';

    // Apply source and status styling (guarded)
    const sourceEl = document.getElementById('tooltipSource');
    if (sourceEl) sourceEl.className = `detail-value source-${(starData.source||'').toLowerCase()}`;
    
    const statusEl = document.getElementById('tooltipStatus');
    if (statusEl) statusEl.className = `detail-value status-${(starData.status||'').toLowerCase()}`;
}

// Hide tooltip
function hideTooltip() {
    if (!tooltip) return;
    tooltip.classList.add('hidden');
}

// Handle window resize
function onWindowResize() {
    const canvas = document.getElementById('threejs-canvas');
    if (!canvas) return;
    camera.aspect = canvas.clientWidth / canvas.clientHeight;
    camera.updateProjectionMatrix();
    renderer.setSize(canvas.clientWidth, canvas.clientHeight);
}

// Animation loop
function animate() {
    requestAnimationFrame(animate);
    
    // Slowly rotate galactic center (itself, around its axis)
    if (galaxyCenter) {
        galaxyCenter.rotation.y += 0.0005;
    }
    
    // Very slowly rotate galaxy background
    if (galaxyBackground) {
        galaxyBackground.rotation.y += 0.00008;
    }
    
    controls.update();
    renderer.render(scene, camera);
}

// Hide loading screen and show app
function hideLoadingScreen() {
    const loading = document.getElementById('loadingScreen');
    if (loading) loading.style.display = 'none';
    const app = document.getElementById('app');
    if (app) app.classList.remove('hidden');
}


window.addEventListener("load", () => {
    const audio = document.getElementById("bg-music");
    const soundIcon = document.getElementById("sound-icon");
    const soundImg = document.getElementById("sound-img");


    audio.play().catch(() => {
        console.log("Autoplay blocked until user interacts.");
    });


    soundIcon.addEventListener("click", () => {
        if (audio.muted || audio.paused) {
            audio.muted = false;
            audio.play();
            soundImg.src = "assets/icons/sound-on.png";
        } else {
            audio.muted = true;
            soundImg.src = "assets/icons/sound-off.png";
        }
    });
});


