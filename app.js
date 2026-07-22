/* ==========================================================================
   BDN INVESTMENTS CC - APPLICATION JS
   Features: Synthesizer, 3D Globe, 3D Gemstone, Vault GSAP, Lenis, Gallery
   ========================================================================== */

document.addEventListener("DOMContentLoaded", () => {
    initApp();
});

function initApp() {
    // 1. Initialize Canvas Background Particle Starfield
    initStarfield();

    // 2. Initialize Custom Cursor
    initCustomCursor();

    // 3. Setup Vault Intro & Synthesizer Trigger
    initVaultIntro();

    // 4. Setup Product Gallery Filter
    initGalleryFilter();

    // 5. Setup Testimonial Carousel
    initTestimonials();

    // 6. Setup Interactive 3D World Globe (Three.js)
    initTradeGlobe();

    // 7. Setup Interactive 3D Gemstone (Three.js)
    initGemstone3D();

    // 8. Setup Smooth Scroll (Lenis) and Scroll animations (GSAP)
    initScrollAnimations();

    // 9. Setup Web3Forms Inquiry Form Handler
    initInquiryForm();
}

/* ==========================================================================
   WEB AUDIO SYNTHESIZER
   ========================================================================== */
class VaultAudioSynth {
    constructor() {
        this.ctx = new (window.AudioContext || window.webkitAudioContext)();
    }

    playBassRumble() {
        if (this.ctx.state === 'suspended') this.ctx.resume();
        
        // Deep bass swell
        const osc = this.ctx.createOscillator();
        const gainNode = this.ctx.createGain();
        const filter = this.ctx.createBiquadFilter();

        osc.type = 'triangle';
        osc.frequency.setValueAtTime(55, this.ctx.currentTime); // A1 note
        osc.frequency.exponentialRampToValueAtTime(25, this.ctx.currentTime + 3);

        filter.type = 'lowpass';
        filter.frequency.setValueAtTime(100, this.ctx.currentTime);
        filter.frequency.exponentialRampToValueAtTime(30, this.ctx.currentTime + 3);

        gainNode.gain.setValueAtTime(0.01, this.ctx.currentTime);
        gainNode.gain.linearRampToValueAtTime(0.8, this.ctx.currentTime + 1);
        gainNode.gain.exponentialRampToValueAtTime(0.01, this.ctx.currentTime + 4.5);

        osc.connect(filter);
        filter.connect(gainNode);
        gainNode.connect(this.ctx.destination);

        osc.start();
        osc.stop(this.ctx.currentTime + 5);
    }

    playClick(timeOffset = 0) {
        setTimeout(() => {
            if (this.ctx.state === 'suspended') this.ctx.resume();

            // High frequency click metallic impulse
            const osc = this.ctx.createOscillator();
            const gainNode = this.ctx.createGain();
            
            osc.type = 'sine';
            osc.frequency.setValueAtTime(4500, this.ctx.currentTime);
            osc.frequency.exponentialRampToValueAtTime(800, this.ctx.currentTime + 0.08);

            gainNode.gain.setValueAtTime(0.12, this.ctx.currentTime);
            gainNode.gain.exponentialRampToValueAtTime(0.001, this.ctx.currentTime + 0.08);

            osc.connect(gainNode);
            gainNode.connect(this.ctx.destination);

            osc.start();
            osc.stop(this.ctx.currentTime + 0.1);
        }, timeOffset);
    }

    playHydraulic() {
        if (this.ctx.state === 'suspended') this.ctx.resume();

        // White noise synthesized hiss for hydraulics
        const bufferSize = this.ctx.sampleRate * 2.5; // 2.5 seconds
        const buffer = this.ctx.createBuffer(1, bufferSize, this.ctx.sampleRate);
        const data = buffer.getChannelData(0);
        
        for (let i = 0; i < bufferSize; i++) {
            data[i] = Math.random() * 2 - 1;
        }

        const noiseNode = this.ctx.createBufferSource();
        noiseNode.buffer = buffer;

        const filter = this.ctx.createBiquadFilter();
        filter.type = 'bandpass';
        filter.frequency.setValueAtTime(800, this.ctx.currentTime);
        filter.frequency.exponentialRampToValueAtTime(150, this.ctx.currentTime + 2);

        const gainNode = this.ctx.createGain();
        gainNode.gain.setValueAtTime(0.01, this.ctx.currentTime);
        gainNode.gain.linearRampToValueAtTime(0.25, this.ctx.currentTime + 0.3);
        gainNode.gain.exponentialRampToValueAtTime(0.001, this.ctx.currentTime + 2.3);

        noiseNode.connect(filter);
        filter.connect(gainNode);
        gainNode.connect(this.ctx.destination);

        noiseNode.start();
        noiseNode.stop(this.ctx.currentTime + 2.5);
    }

    playSuccessChord() {
        if (this.ctx.state === 'suspended') this.ctx.resume();

        const now = this.ctx.currentTime;
        const freqs = [220, 277.18, 329.63, 440, 554.37]; // A major luxury chord

        freqs.forEach((freq, index) => {
            const osc = this.ctx.createOscillator();
            const gain = this.ctx.createGain();
            
            osc.type = 'sine';
            osc.frequency.value = freq;
            
            gain.gain.setValueAtTime(0.001, now);
            gain.gain.linearRampToValueAtTime(0.08, now + 0.5 + index * 0.1);
            gain.gain.exponentialRampToValueAtTime(0.001, now + 3.5);
            
            osc.connect(gain);
            gain.connect(this.ctx.destination);
            
            osc.start(now + index * 0.05);
            osc.stop(now + 4);
        });
    }
}

/* ==========================================================================
   CINEMATIC VAULT MECHANICS & GSAP TIMELINE
   ========================================================================== */
function initVaultIntro() {
    const enterBtn = document.getElementById("btn-enter");
    const introText1 = document.getElementById("intro-text-1");
    const vaultOverlay = document.getElementById("vault-overlay");
    const vaultDoor = document.getElementById("vault-door-wrap");
    const revealContainer = document.getElementById("reveal-container");
    const montageContainer = document.getElementById("montage-wrap");
    
    // First fade in intro text and enter button
    gsap.timeline()
        .to(introText1, { opacity: 1, y: 0, duration: 1.5, ease: "power2.out" })
        .to(enterBtn, { opacity: 1, y: 0, duration: 1, ease: "power2.out" }, "-=0.5");

    enterBtn.addEventListener("click", () => {
        // Initialize synthesizer
        const synth = new VaultAudioSynth();
        synth.playBassRumble();

        // Animate elements
        const tl = gsap.timeline({
            onComplete: () => {
                // Remove overlay structure to prevent scroll-blocking or pointer overlays
                vaultOverlay.style.display = "none";
            }
        });

        // Step 1: Fade out Intro Container and reveal Vault door
        tl.to("#intro-container", { opacity: 0, y: -20, duration: 0.8, ease: "power2.in" })
          .set("#intro-container", { display: "none" })
          .to(vaultDoor, { opacity: 1, scale: 1, duration: 1.2, ease: "power3.out" })
          
          // Step 2: Rotate combination wheel + play metal clicks
          .to("#vault-wheel", { 
              rotation: 360, 
              transformOrigin: "center",
              duration: 2.2, 
              ease: "back.out(1.2)",
              onStart: () => {
                  synth.playClick(200);
                  synth.playClick(600);
                  synth.playClick(1000);
                  synth.playClick(1500);
              }
          })
          
          // Step 3: Retract locking pins & Play hydraulics
          .to("#vault-pins", { 
              duration: 0.1, 
              onStart: () => {
                  synth.playHydraulic();
                  
                  // Radial pin retract animation
                  gsap.to("#pin-1", { y: -35, duration: 1, ease: "power2.out" });
                  gsap.to("#pin-2", { x: 30, y: -15, duration: 1, ease: "power2.out" });
                  gsap.to("#pin-3", { x: 30, y: 15, duration: 1, ease: "power2.out" });
                  gsap.to("#pin-4", { y: 35, duration: 1, ease: "power2.out" });
                  gsap.to("#pin-5", { x: -30, y: 15, duration: 1, ease: "power2.out" });
                  gsap.to("#pin-6", { x: -30, y: -15, duration: 1, ease: "power2.out" });
              }
          })
          .delay(1.0)
          
          // Step 4: Vault Opens + Gold light flash
          .to("#vault-glow", { opacity: 1, scale: 1.5, duration: 1, ease: "power2.out" })
          .to(vaultDoor, { scale: 2.5, opacity: 0, duration: 1.5, ease: "power2.in" }, "-=0.8")
          .to(montageContainer, { opacity: 1, duration: 0.5 }, "-=1")
          
          // Step 5: Cinematic image montage (desert, gems, marble, shipping)
          .to("#montage-img-1", { opacity: 1, scale: 1, duration: 1.2 }, "-=0.5")
          .to("#montage-img-1", { opacity: 0, duration: 0.6 })
          .to("#montage-img-2", { opacity: 1, scale: 1, duration: 1.2 }, "-=0.3")
          .to("#montage-img-2", { opacity: 0, duration: 0.6 })
          .to("#montage-img-3", { opacity: 1, scale: 1, duration: 1.2 }, "-=0.3")
          .to("#montage-img-3", { opacity: 0, duration: 0.6 })
          .to("#montage-img-4", { opacity: 1, scale: 1, duration: 1.2 }, "-=0.3")
          
          // Step 6: Reveal logo, play success chord
          .to(revealContainer, { 
              opacity: 1, 
              duration: 1.5, 
              ease: "power2.out",
              onStart: () => synth.playSuccessChord()
          }, "-=0.3")
          .to(montageContainer, { opacity: 0.3, duration: 1.5 }, "-=1.5")
          
          // Step 7: Fade out overlay, enter homepage
          .to(vaultOverlay, { opacity: 0, duration: 1.5, ease: "power2.inOut" }, "+=2.0")
          .from(".hero-content > *", { opacity: 0, y: 30, stagger: 0.2, duration: 1.2, ease: "power3.out" }, "-=0.8")
          .from(".navbar", { y: -50, opacity: 0, duration: 1.0, ease: "power3.out" }, "-=1.0")
          .call(() => {
              // Initiate slideshow loop once inside homepage
              startHeroSlideshow();
          });
    });
}

/* ==========================================================================
   HERO BACKGROUND SLIDESHOW LOOP
   ========================================================================== */
function startHeroSlideshow() {
    const slides = document.querySelectorAll(".hero-slide");
    let currentIdx = 0;

    setInterval(() => {
        slides[currentIdx].classList.remove("active");
        currentIdx = (currentIdx + 1) % slides.length;
        slides[currentIdx].classList.add("active");
    }, 6000);
}

/* ==========================================================================
   CUSTOM CURSOR & GLOW PARTICLES
   ========================================================================== */
function initCustomCursor() {
    const cursor = document.getElementById("custom-cursor");
    const cursorDot = document.getElementById("custom-cursor-dot");
    
    if (!cursor || !cursorDot) return;

    let mouseX = 0, mouseY = 0;
    let cursorX = 0, cursorY = 0;
    let isMoving = false;

    window.addEventListener("mousemove", (e) => {
        mouseX = e.clientX;
        mouseY = e.clientY;
        
        cursorDot.style.left = mouseX + "px";
        cursorDot.style.top = mouseY + "px";
        isMoving = true;

        // Generate glowing trail particles
        if (Math.random() < 0.15) {
            createCursorParticle(mouseX, mouseY);
        }
    });

    // Inertial follow effect for outer circle
    function updateCursor() {
        const dx = mouseX - cursorX;
        const dy = mouseY - cursorY;
        
        cursorX += dx * 0.15;
        cursorY += dy * 0.15;
        
        cursor.style.left = cursorX + "px";
        cursor.style.top = cursorY + "px";
        
        requestAnimationFrame(updateCursor);
    }
    updateCursor();

    // Hover detection
    const hoverTargets = document.querySelectorAll(".hover-target, a, button, input, textarea, .filter-btn");
    hoverTargets.forEach(target => {
        target.addEventListener("mouseenter", () => cursor.classList.add("hover"));
        target.addEventListener("mouseleave", () => cursor.classList.remove("hover"));
    });
}

function createCursorParticle(x, y) {
    const p = document.createElement("div");
    p.classList.add("cursor-particle");
    p.style.left = x + "px";
    p.style.top = y + "px";
    document.body.appendChild(p);

    const angle = Math.random() * Math.PI * 2;
    const speed = Math.random() * 2 + 1;
    const vx = Math.cos(angle) * speed;
    const vy = Math.sin(angle) * speed;
    let size = Math.random() * 3 + 2;
    let opacity = 1;

    function animate() {
        x += vx;
        y += vy;
        size -= 0.05;
        opacity -= 0.02;

        p.style.left = x + "px";
        p.style.top = y + "px";
        p.style.width = size + "px";
        p.style.height = size + "px";
        p.style.opacity = opacity;

        if (opacity > 0 && size > 0) {
            requestAnimationFrame(animate);
        } else {
            p.remove();
        }
    }
    requestAnimationFrame(animate);
}

/* ==========================================================================
   PARTICLE STARFIELD CANVAS BACKGROUND
   ========================================================================== */
function initStarfield() {
    const canvas = document.getElementById("bg-canvas");
    if (!canvas) return;
    const ctx = canvas.getContext("2d");

    let particles = [];
    const particleCount = 70;

    function resize() {
        canvas.width = window.innerWidth;
        canvas.height = window.innerHeight;
    }
    resize();
    window.addEventListener("resize", resize);

    class Star {
        constructor() {
            this.x = Math.random() * canvas.width;
            this.y = Math.random() * canvas.height;
            this.radius = Math.random() * 1.5 + 0.5;
            this.vx = (Math.random() - 0.5) * 0.15;
            this.vy = (Math.random() - 0.5) * 0.15;
            this.alpha = Math.random() * 0.5 + 0.15;
            this.color = Math.random() < 0.25 ? `rgba(212, 175, 55, ${this.alpha})` : `rgba(255, 255, 255, ${this.alpha})`;
        }

        update() {
            this.x += this.vx;
            this.y += this.vy;

            // Bounce boundary
            if (this.x < 0 || this.x > canvas.width) this.vx *= -1;
            if (this.y < 0 || this.y > canvas.height) this.vy *= -1;
        }

        draw() {
            ctx.beginPath();
            ctx.arc(this.x, this.y, this.radius, 0, Math.PI * 2);
            ctx.fillStyle = this.color;
            ctx.fill();
        }
    }

    for (let i = 0; i < particleCount; i++) {
        particles.push(new Star());
    }

    function renderLoop() {
        ctx.clearRect(0, 0, canvas.width, canvas.height);
        particles.forEach(star => {
            star.update();
            star.draw();
        });
        requestAnimationFrame(renderLoop);
    }
    renderLoop();
}

/* ==========================================================================
   PRODUCT GALLERY FILTER WITH GSAP ANIMATIONS
   ========================================================================== */
function initGalleryFilter() {
    const filterBtns = document.querySelectorAll(".filter-btn");
    const galleryItems = document.querySelectorAll(".gallery-item");

    filterBtns.forEach(btn => {
        btn.addEventListener("click", () => {
            filterBtns.forEach(b => b.classList.remove("active"));
            btn.classList.add("active");

            const filterValue = btn.getAttribute("data-filter");

            galleryItems.forEach(item => {
                const category = item.getAttribute("data-category");
                
                if (filterValue === "all" || category === filterValue) {
                    item.classList.add("show");
                    gsap.fromTo(item, { scale: 0.8, opacity: 0 }, { scale: 1, opacity: 1, duration: 0.5 });
                } else {
                    item.classList.remove("show");
                }
            });
        });
    });

    // 3D Tilt effect logic
    const tiltCards = document.querySelectorAll("[data-tilt]");
    tiltCards.forEach(card => {
        card.addEventListener("mousemove", (e) => {
            const rect = card.getBoundingClientRect();
            const x = e.clientX - rect.left;
            const y = e.clientY - rect.top;
            
            const px = (x / rect.width - 0.5) * 20; // max 20 degrees
            const py = (y / rect.height - 0.5) * -20; 

            gsap.to(card.querySelector(".gallery-card-inner"), {
                rotationY: px,
                rotationX: py,
                transformPerspective: 800,
                ease: "power1.out",
                duration: 0.3
            });
        });

        card.addEventListener("mouseleave", () => {
            gsap.to(card.querySelector(".gallery-card-inner"), {
                rotationY: 0,
                rotationX: 0,
                ease: "power2.out",
                duration: 0.5
            });
        });
    });
}

/* ==========================================================================
   TESTIMONIALS SLIDER
   ========================================================================== */
function initTestimonials() {
    const track = document.getElementById("testimonials-track");
    const nextBtn = document.getElementById("next-test");
    const prevBtn = document.getElementById("prev-test");

    if (!track || !nextBtn || !prevBtn) return;

    let index = 0;
    const cards = track.querySelectorAll(".testimonial-card");
    const maxIndex = cards.length - 2; // Show 2 cards at a time on desktop

    function updateSlider() {
        // Calculate gap sizes dynamically (30px in css)
        const gap = 30;
        const width = cards[0].getBoundingClientRect().width + gap;
        gsap.to(track, {
            x: -index * width,
            duration: 0.6,
            ease: "power2.out"
        });
    }

    nextBtn.addEventListener("click", () => {
        const isMobile = window.innerWidth <= 768;
        const limit = isMobile ? cards.length - 1 : maxIndex;
        if (index < limit) {
            index++;
            updateSlider();
        }
    });

    prevBtn.addEventListener("click", () => {
        if (index > 0) {
            index--;
            updateSlider();
        }
    });

    window.addEventListener("resize", updateSlider);
}

/* ==========================================================================
   INTERACTIVE 3D GLOBE (THREE.JS)
   ========================================================================== */
function initTradeGlobe() {
    const container = document.getElementById("globe-canvas-wrap");
    if (!container) return;

    const width = container.clientWidth;
    const height = container.clientHeight;

    // 1. Create Scene, Camera, Renderer
    const scene = new THREE.Scene();
    const camera = new THREE.PerspectiveCamera(45, width / height, 0.1, 1000);
    camera.position.z = 240;

    const renderer = new THREE.WebGLRenderer({ antialias: true, alpha: true });
    renderer.setSize(width, height);
    renderer.setPixelRatio(Math.min(window.devicePixelRatio, 2));
    container.appendChild(renderer.domElement);

    // 2. Create Earth Globe
    const globeRadius = 60;
    const sphereGeo = new THREE.SphereGeometry(globeRadius, 32, 32);
    
    // Custom Wireframe Earth material
    const globeMat = new THREE.MeshBasicMaterial({
        color: 0x333333,
        wireframe: true,
        transparent: true,
        opacity: 0.35
    });
    const globeMesh = new THREE.Mesh(sphereGeo, globeMat);
    scene.add(globeMesh);

    // Draw coordinate dots or texture mesh to represent Earth contours programmatically
    const dotGeo = new THREE.BufferGeometry();
    const dotsCount = 800;
    const positions = [];
    for(let i=0; i<dotsCount; i++) {
        // Random spherical coordinates
        const u = Math.random();
        const v = Math.random();
        const theta = u * 2.0 * Math.PI;
        const phi = Math.acos(2.0 * v - 1.0);
        
        const x = globeRadius * Math.sin(phi) * Math.cos(theta);
        const y = globeRadius * Math.sin(phi) * Math.sin(theta);
        const z = globeRadius * Math.cos(phi);
        positions.push(x, y, z);
    }
    dotGeo.setAttribute('position', new THREE.Float32BufferAttribute(positions, 3));
    const dotMat = new THREE.PointsMaterial({ size: 1.5, color: 0xD4AF37, transparent: true, opacity: 0.7 });
    const dots = new THREE.Points(dotGeo, dotMat);
    globeMesh.add(dots);

    // 3. Trade Countries Coordinates (Windhoek, UAE, Europe, India, China)
    const countries = [
        { name: "Namibia (Windhoek)", lat: -22.56, lon: 17.08, desc: "Mining Headquarters & Gem Sourcing" },
        { name: "South Africa (JHB)", lat: -26.20, lon: 28.04, desc: "Regional Logistics Hub" },
        { name: "UAE (Dubai)", lat: 25.20, lon: 55.27, desc: "Gem Distribution Channel" },
        { name: "India (Mumbai)", lat: 19.07, lon: 72.87, desc: "Marble Crafting & Cutting Hub" },
        { name: "Europe (Frankfurt)", lat: 50.11, lon: 8.68, desc: "Premium Consumer Base" },
        { name: "China (Shanghai)", lat: 31.23, lon: 121.47, desc: "Stone Import Partner" }
    ];

    // Helper: lat/lon to Cartesian vector
    function convertLatLng(lat, lon, radius) {
        const phi = (90 - lat) * (Math.PI / 180);
        const theta = (lon + 180) * (Math.PI / 180);

        const x = -(radius * Math.sin(phi) * Math.sin(theta));
        const y = radius * Math.cos(phi);
        const z = radius * Math.sin(phi) * Math.cos(theta);

        return new THREE.Vector3(x, y, z);
    }

    // Add country nodes (small glowing spheres)
    const nodesGroup = new THREE.Group();
    const nodeGeometry = new THREE.SphereGeometry(1.8, 16, 16);
    const nodeMaterial = new THREE.MeshBasicMaterial({ color: 0xD4AF37 });

    countries.forEach(country => {
        const mesh = new THREE.Mesh(nodeGeometry, nodeMaterial.clone());
        const pos = convertLatLng(country.lat, country.lon, globeRadius + 0.5);
        mesh.position.copy(pos);
        mesh.userData = { country: country };
        nodesGroup.add(mesh);
    });
    globeMesh.add(nodesGroup);

    // 4. Trade Routes (curves connecting Namibia to others)
    const routesGroup = new THREE.Group();
    const namibiaPos = convertLatLng(-22.56, 17.08, globeRadius);

    countries.forEach(country => {
        if (country.name.includes("Namibia")) return;

        const endPos = convertLatLng(country.lat, country.lon, globeRadius);
        
        // Midpoint pulled outward for arching curve
        const midPoint = new THREE.Vector3().addVectors(namibiaPos, endPos).multiplyScalar(0.5);
        const dist = namibiaPos.distanceTo(endPos);
        midPoint.normalize().multiplyScalar(globeRadius + dist * 0.25); // Arch height

        // Create Bezier Curve
        const curve = new THREE.QuadraticBezierCurve3(namibiaPos, midPoint, endPos);
        const points = curve.getPoints(50);
        const lineGeo = new THREE.BufferGeometry().setFromPoints(points);
        
        // Gold glowing routes
        const lineMat = new THREE.LineBasicMaterial({
            color: 0xD4AF37,
            transparent: true,
            opacity: 0.6
        });
        const line = new THREE.Line(lineGeo, lineMat);
        routesGroup.add(line);
    });
    globeMesh.add(routesGroup);

    // 5. Interactive Raycaster for Hover details
    const raycaster = new THREE.Raycaster();
    const mouse = new THREE.Vector2();
    const tooltip = document.getElementById("globe-tooltip");
    const cName = document.getElementById("globe-country-name");
    const cDesc = document.getElementById("globe-country-desc");

    window.addEventListener("mousemove", (e) => {
        // Calculate mouse position relative to globe canvas bounding rect
        const rect = renderer.domElement.getBoundingClientRect();
        mouse.x = ((e.clientX - rect.left) / rect.width) * 2 - 1;
        mouse.y = -((e.clientY - rect.top) / rect.height) * 2 + 1;
    });

    let currentHovered = null;

    // 6. Animation loop
    function animateGlobe() {
        requestAnimationFrame(animateGlobe);

        // Auto rotation
        globeMesh.rotation.y += 0.0025;

        // Raycasting for interactive country hover
        raycaster.setFromCamera(mouse, camera);
        const intersects = raycaster.intersectObjects(nodesGroup.children);

        if (intersects.length > 0) {
            const hovered = intersects[0].object;
            if (currentHovered !== hovered) {
                currentHovered = hovered;
                hovered.material.color.setHex(0xFFFFFF); // Glow white on hover
                
                // Show custom tooltip
                const data = hovered.userData.country;
                cName.innerText = data.name;
                cDesc.innerText = data.desc;
                tooltip.style.opacity = "1";
            }
        } else {
            if (currentHovered) {
                currentHovered.material.color.setHex(0xD4AF37); // Restore gold
                currentHovered = null;
                tooltip.style.opacity = "0";
            }
        }

        renderer.render(scene, camera);
    }
    animateGlobe();

    // Handle Resize
    window.addEventListener("resize", () => {
        const w = container.clientWidth;
        const h = container.clientHeight;
        camera.aspect = w / h;
        camera.updateProjectionMatrix();
        renderer.setSize(w, h);
    });
}

/* ==========================================================================
   INTERACTIVE 3D GEMSTONE MODEL (THREE.JS)
   ========================================================================== */
function initGemstone3D() {
    const container = document.getElementById("gemstone-3d-wrap");
    const card = document.getElementById("gemstones-card");
    const toggleBtn = document.getElementById("toggle-3d-gem");

    if (!container || !card || !toggleBtn) return;

    let scene, camera, renderer, crystal;
    let isInitialized = false;

    function build3DGem() {
        const width = container.clientWidth;
        const height = container.clientHeight;

        scene = new THREE.Scene();
        camera = new THREE.PerspectiveCamera(40, width / height, 0.1, 100);
        camera.position.z = 12;

        renderer = new THREE.WebGLRenderer({ antialias: true, alpha: true });
        renderer.setSize(width, height);
        renderer.setPixelRatio(Math.min(window.devicePixelRatio, 2));
        container.appendChild(renderer.domElement);

        // 1. Crystal Faceted Geometry
        // Icosahedron with FlatShading renders a beautiful faceted gemstone cut
        const geometry = new THREE.IcosahedronGeometry(3.5, 0);

        // 2. Mesh Physical Material for glass transmission/refraction properties
        const material = new THREE.MeshPhysicalMaterial({
            color: 0xD4AF37, // Gold gemstone
            metalness: 0.1,
            roughness: 0.05,
            transparent: true,
            opacity: 0.9,
            transmission: 0.75, // Glass transparency
            ior: 2.4, // High index of refraction (simulates diamond)
            thickness: 2.0,
            flatShading: true,
            clearcoat: 1.0,
            clearcoatRoughness: 0.05
        });

        crystal = new THREE.Mesh(geometry, material);
        scene.add(crystal);

        // 3. Lighting
        const ambientLight = new THREE.AmbientLight(0xffffff, 0.3);
        scene.add(ambientLight);

        const light1 = new THREE.PointLight(0xfff3a8, 1.5, 100);
        light1.position.set(10, 10, 10);
        scene.add(light1);

        const light2 = new THREE.PointLight(0xd4af37, 2, 100);
        light2.position.set(-10, -10, 10);
        scene.add(light2);

        // 4. Manual drag controls
        let isDragging = false;
        let prevMouseX = 0;
        let prevMouseY = 0;

        container.addEventListener("mousedown", (e) => {
            isDragging = true;
            prevMouseX = e.clientX;
            prevMouseY = e.clientY;
        });

        window.addEventListener("mouseup", () => {
            isDragging = false;
        });

        window.addEventListener("mousemove", (e) => {
            if (!isDragging) return;
            const deltaX = e.clientX - prevMouseX;
            const deltaY = e.clientY - prevMouseY;

            crystal.rotation.y += deltaX * 0.007;
            crystal.rotation.x += deltaY * 0.007;

            prevMouseX = e.clientX;
            prevMouseY = e.clientY;
        });

        function animateGem() {
            requestAnimationFrame(animateGem);
            if (!isDragging) {
                // Auto slow rotation
                crystal.rotation.y += 0.005;
                crystal.rotation.x += 0.002;
            }
            renderer.render(scene, camera);
        }
        animateGem();
        isInitialized = true;
    }

    // Toggle showing Three.js Gemstone over the card image
    toggleBtn.addEventListener("click", () => {
        if (!isInitialized) {
            build3DGem();
        }
        card.classList.toggle("show-3d");
        
        if (card.classList.contains("show-3d")) {
            toggleBtn.innerText = "Exit 3D Model";
        } else {
            toggleBtn.innerText = "View 3D Model";
        }
    });

    window.addEventListener("resize", () => {
        if (isInitialized && renderer) {
            const w = container.clientWidth;
            const h = container.clientHeight;
            camera.aspect = w / h;
            camera.updateProjectionMatrix();
            renderer.setSize(w, h);
        }
    });
}

/* ==========================================================================
   LENIS SMOOTH SCROLLING & GSAP SCROLLTRIGGER ANIMATIONS
   ========================================================================== */
function initScrollAnimations() {
    // 1. Setup Lenis Smooth Scroll
    const lenis = new Lenis({
        duration: 1.4,
        easing: (t) => Math.min(1, 1.001 - Math.pow(2, -10 * t)),
        smoothWheel: true,
        touchMultiplier: 2
    });

    function scrollLoop(time) {
        lenis.raf(time);
        requestAnimationFrame(scrollLoop);
    }
    requestAnimationFrame(scrollLoop);

    // Connect Lenis to GSAP ScrollTrigger
    lenis.on('scroll', ScrollTrigger.update);

    gsap.registerPlugin(ScrollTrigger);

    // 2. Navbar shrink effect on scroll
    ScrollTrigger.create({
        start: "top -50px",
        onEnter: () => document.getElementById("navbar").classList.add("scrolled"),
        onLeaveBack: () => document.getElementById("navbar").classList.remove("scrolled")
    });

    // 3. Scroll reveal sections
    const fadeRevealElements = document.querySelectorAll(".about-text, #globe-section, .business-card, .gallery-filters, .contact-info-card, .contact-form-card");
    fadeRevealElements.forEach(el => {
        gsap.from(el, {
            scrollTrigger: {
                trigger: el,
                start: "top 85%",
                toggleActions: "play none none none"
            },
            opacity: 0,
            y: 40,
            duration: 1.0,
            ease: "power2.out"
        });
    });

    // 4. Timeline Milestones scroll trigger
    const timelineBlocks = document.querySelectorAll(".timeline-block");
    timelineBlocks.forEach(block => {
        ScrollTrigger.create({
            trigger: block,
            start: "top 80%",
            onEnter: () => block.classList.add("animate-in")
        });
    });

    // 5. Statistics Counters animation
    const stats = document.querySelectorAll(".stat-num");
    stats.forEach(stat => {
        const target = parseInt(stat.getAttribute("data-count"), 10);
        
        ScrollTrigger.create({
            trigger: stat,
            start: "top 90%",
            onEnter: () => {
                let currentVal = 0;
                const duration = 2000; // 2 seconds
                const startTime = performance.now();

                function updateCount(timestamp) {
                    const elapsed = timestamp - startTime;
                    const progress = Math.min(elapsed / duration, 1);
                    // Ease out quadratic progress
                    const easedProgress = progress * (2 - progress);
                    currentVal = Math.floor(easedProgress * target);
                    
                    stat.innerText = currentVal;

                    if (progress < 1) {
                        requestAnimationFrame(updateCount);
                    } else {
                        stat.innerText = target;
                    }
                }
                requestAnimationFrame(updateCount);
            }
        });
    });
}

/* ==========================================================================
   WEB3FORMS INQUIRY FORM HANDLER & PREMIUM TOASTS
   ========================================================================== */
// function initInquiryForm() {
//     const form = document.getElementById("inquiry-form");
//     if (!form) return;

//     form.addEventListener("submit", (e) => {
//         e.preventDefault();
        
//         const submitBtn = form.querySelector('button[type="submit"]');
//         const originalBtnText = submitBtn.innerText;
        
//         // Premium loading state
//         submitBtn.disabled = true;
//         submitBtn.innerHTML = '<i class="fa-solid fa-spinner fa-spin" style="margin-right: 10px;"></i> Processing...';
//         submitBtn.style.opacity = "0.7";

//         const formData = new FormData(form);

//         fetch("https://api.web3forms.com/submit", {
//             method: "POST",
//             body: formData
//         })
//         .then(response => response.json())
//         .then(data => {
//             if (data.success) {
//                 showToast("Inquiry submitted successfully! Sourcing your request...", true);
//                 form.reset();
//             } else {
//                 showToast(data.message || "Failed to submit inquiry. Please try again.", false);
//             }
//         })
//         .catch(error => {
//             console.error("Error submitting form:", error);
//             showToast("Network error. Please check your internet connection.", false);
//         })
//         .finally(() => {
//             submitBtn.disabled = false;
//             submitBtn.innerText = originalBtnText;
//             submitBtn.style.opacity = "1";
//         });
//     });
// }


function initInquiryForm() {

    const form = document.getElementById("inquiry-form");

    if (!form) return;

    form.addEventListener("submit", async function (e) {

        e.preventDefault();

        const submitBtn = form.querySelector('button[type="submit"]');
        const originalText = submitBtn.innerHTML;

        submitBtn.disabled = true;
        submitBtn.innerHTML = '<i class="fa-solid fa-spinner fa-spin"></i> Sending...';

        const formData = new FormData(form);

        try {

            const response = await fetch("https://api.web3forms.com/submit", {
                method: "POST",
                body: formData
            });

            const result = await response.json();

            console.log(result);

            if (result.success) {

                showToast(
                    "Inquiry submitted successfully! Our team will contact you shortly.",
                    true
                );

                form.reset();

            } else {

                console.error(result);

                showToast(
                    result.message || "Unable to submit inquiry.",
                    false
                );

            }

        } catch (error) {

            console.error(error);

            showToast(
                "Network Error. Please try again.",
                false
            );

        } finally {

            submitBtn.disabled = false;
            submitBtn.innerHTML = originalText;

        }

    });

}

function showToast(message, isSuccess = true) {
    const toast = document.createElement("div");
    toast.style.position = "fixed";
    toast.style.bottom = "40px";
    toast.style.right = "40px";
    toast.style.background = "rgba(10, 10, 10, 0.95)";
    toast.style.backdropFilter = "blur(10px)";
    toast.style.border = isSuccess ? "1px solid var(--accent-gold)" : "1px solid #ff3b30";
    toast.style.padding = "20px 35px";
    toast.style.borderRadius = "4px";
    toast.style.color = "#FFFFFF";
    toast.style.zIndex = "10005";
    toast.style.fontFamily = "var(--font-sans)";
    toast.style.fontSize = "0.95rem";
    toast.style.letterSpacing = "0.1em";
    toast.style.boxShadow = "0 10px 30px rgba(0, 0, 0, 0.5), 0 0 15px rgba(212, 175, 55, 0.1)";
    toast.style.opacity = "0";
    toast.style.transform = "translateY(20px)";
    toast.style.transition = "all 0.5s cubic-bezier(0.25, 1, 0.5, 1)";
    
    // Add icon
    const icon = isSuccess ? '<i class="fa-solid fa-circle-check" style="color: var(--accent-gold); margin-right: 15px;"></i>' : '<i class="fa-solid fa-circle-exclamation" style="color: #ff3b30; margin-right: 15px;"></i>';
    toast.innerHTML = `${icon} <span>${message}</span>`;
    
    document.body.appendChild(toast);
    
    // Trigger transition
    setTimeout(() => {
        toast.style.opacity = "1";
        toast.style.transform = "translateY(0)";
    }, 100);
    
    // Fade out and remove
    setTimeout(() => {
        toast.style.opacity = "0";
        toast.style.transform = "translateY(-20px)";
        setTimeout(() => {
            toast.remove();
        }, 500);
    }, 5000);
}

