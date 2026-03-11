// ============================================
// MARKTHINGS — Enhanced Animations & Three.js
// ============================================

document.addEventListener('DOMContentLoaded', () => {
    initPageLoader();
});

// ============================================
// PAGE LOADER
// ============================================
function initPageLoader() {
    const loader = document.querySelector('.page-loader');
    if (!loader) {
        initAll();
        return;
    }

    const percent = loader.querySelector('.loader-percent');
    let count = 0;
    const interval = setInterval(() => {
        count += Math.floor(Math.random() * 12) + 3;
        if (count >= 100) {
            count = 100;
            clearInterval(interval);
            if (percent) percent.textContent = '100%';

            setTimeout(() => {
                loader.classList.add('exit');
                setTimeout(() => {
                    loader.style.display = 'none';
                    initAll();
                }, 900);
            }, 300);
        }
        if (percent) percent.textContent = count + '%';
    }, 60);
}

function initAll() {
    initThreeBackground();
    initCustomCursor();
    initNavbar();
    initRevealAnimations();
    initCounters();
    initMobileMenu();
    initContactForm();
    initMagneticButtons();
    initHeroParallax();
    initMarqueeHover();
}

// ============================================
// CUSTOM CURSOR
// ============================================
function initCustomCursor() {
    const cursor = document.querySelector('.cursor');
    const trail = document.querySelector('.cursor-trail');
    if (!cursor || !trail) return;

    let mouseX = 0, mouseY = 0;
    let trailX = 0, trailY = 0;

    document.addEventListener('mousemove', (e) => {
        mouseX = e.clientX;
        mouseY = e.clientY;
        cursor.style.left = mouseX + 'px';
        cursor.style.top = mouseY + 'px';
    });

    // Smooth trail
    function animateTrail() {
        trailX += (mouseX - trailX) * 0.15;
        trailY += (mouseY - trailY) * 0.15;
        trail.style.left = trailX + 'px';
        trail.style.top = trailY + 'px';
        requestAnimationFrame(animateTrail);
    }
    animateTrail();

    // Hover effects
    const hoverTargets = document.querySelectorAll('a, button, .gallery-item, .service-card, .feature-card');
    hoverTargets.forEach(el => {
        el.addEventListener('mouseenter', () => cursor.classList.add('hover'));
        el.addEventListener('mouseleave', () => cursor.classList.remove('hover'));
    });
}

// ============================================
// THREE.JS BACKGROUND
// ============================================
let scene, camera, renderer;
let particles, wireframes = [];
let mouseX = 0, mouseY = 0;
let targetX = 0, targetY = 0;

function initThreeBackground() {
    const canvas = document.getElementById('three-canvas');
    if (!canvas) return;

    scene = new THREE.Scene();

    camera = new THREE.PerspectiveCamera(60, window.innerWidth / window.innerHeight, 0.1, 1000);
    camera.position.z = 60;

    renderer = new THREE.WebGLRenderer({
        canvas,
        alpha: true,
        antialias: true
    });
    renderer.setSize(window.innerWidth, window.innerHeight);
    renderer.setPixelRatio(Math.min(window.devicePixelRatio, 2));

    createParticleField();
    createWireframeMeshes();
    createGridPlane();

    animateThree();

    window.addEventListener('resize', () => {
        camera.aspect = window.innerWidth / window.innerHeight;
        camera.updateProjectionMatrix();
        renderer.setSize(window.innerWidth, window.innerHeight);
    });

    document.addEventListener('mousemove', (e) => {
        mouseX = (e.clientX / window.innerWidth) * 2 - 1;
        mouseY = -(e.clientY / window.innerHeight) * 2 + 1;
    });
}

function createParticleField() {
    const count = 3000;
    const geo = new THREE.BufferGeometry();
    const positions = new Float32Array(count * 3);
    const colors = new Float32Array(count * 3);
    const sizes = new Float32Array(count);

    for (let i = 0; i < count; i++) {
        const i3 = i * 3;
        positions[i3]     = (Math.random() - 0.5) * 300;
        positions[i3 + 1] = (Math.random() - 0.5) * 300;
        positions[i3 + 2] = (Math.random() - 0.5) * 150;

        const b = 0.2 + Math.random() * 0.8;
        colors[i3] = b;
        colors[i3 + 1] = b;
        colors[i3 + 2] = b;

        sizes[i] = Math.random() * 1.5 + 0.3;
    }

    geo.setAttribute('position', new THREE.BufferAttribute(positions, 3));
    geo.setAttribute('color', new THREE.BufferAttribute(colors, 3));
    geo.setAttribute('size', new THREE.BufferAttribute(sizes, 1));

    const mat = new THREE.PointsMaterial({
        size: 0.6,
        vertexColors: true,
        transparent: true,
        opacity: 0.5,
        sizeAttenuation: true
    });

    particles = new THREE.Points(geo, mat);
    scene.add(particles);
}

function createWireframeMeshes() {
    const shapes = [
        { geo: new THREE.IcosahedronGeometry(16, 1), x: -30, y: 20, z: -30 },
        { geo: new THREE.OctahedronGeometry(12, 0), x: 35, y: -15, z: -20 },
        { geo: new THREE.TetrahedronGeometry(10, 0), x: -50, y: -20, z: -10 },
        { geo: new THREE.TorusGeometry(12, 2.5, 8, 12), x: 50, y: 25, z: -40 },
        { geo: new THREE.TorusKnotGeometry(9, 2, 60, 8), x: 0, y: -35, z: -50 },
        { geo: new THREE.IcosahedronGeometry(8, 1), x: 20, y: 40, z: -20 },
        { geo: new THREE.OctahedronGeometry(7, 0), x: -60, y: 10, z: -30 },
    ];

    shapes.forEach(({ geo, x, y, z }, i) => {
        const mat = new THREE.MeshBasicMaterial({
            color: 0xffffff,
            wireframe: true,
            transparent: true,
            opacity: 0.08 + (i % 3) * 0.03
        });

        const mesh = new THREE.Mesh(geo, mat);
        mesh.position.set(x, y, z);
        mesh.userData.rotX = (Math.random() - 0.5) * 0.008;
        mesh.userData.rotY = (Math.random() - 0.5) * 0.008;
        mesh.userData.rotZ = (Math.random() - 0.5) * 0.005;
        mesh.userData.floatOffset = Math.random() * Math.PI * 2;
        mesh.userData.floatSpeed = 0.003 + Math.random() * 0.004;
        mesh.userData.floatAmp = 1 + Math.random() * 2;

        wireframes.push(mesh);
        scene.add(mesh);
    });
}

function createGridPlane() {
    const gridHelper = new THREE.GridHelper(200, 30, 0x222222, 0x111111);
    gridHelper.position.y = -50;
    gridHelper.rotation.x = Math.PI * 0.04;
    scene.add(gridHelper);
}

let clock = { elapsed: 0, prev: performance.now() };

function animateThree() {
    requestAnimationFrame(animateThree);

    const now = performance.now();
    const delta = (now - clock.prev) / 1000;
    clock.elapsed += delta;
    clock.prev = now;

    // Smooth mouse tracking for camera
    targetX += (mouseX * 3 - targetX) * 0.04;
    targetY += (mouseY * 2 - targetY) * 0.04;

    camera.position.x += (targetX - camera.position.x) * 0.05;
    camera.position.y += (targetY - camera.position.y) * 0.05;
    camera.lookAt(scene.position);

    // Rotate particles
    if (particles) {
        particles.rotation.y += 0.00015;
        particles.rotation.x += 0.00008;
    }

    // Animate wireframes
    wireframes.forEach(mesh => {
        mesh.rotation.x += mesh.userData.rotX;
        mesh.rotation.y += mesh.userData.rotY;
        mesh.rotation.z += mesh.userData.rotZ;

        // Floating effect
        mesh.position.y += Math.sin(clock.elapsed * mesh.userData.floatSpeed + mesh.userData.floatOffset) * mesh.userData.floatAmp * 0.01;
    });

    renderer.render(scene, camera);
}

// ============================================
// NAVBAR
// ============================================
function initNavbar() {
    const navbar = document.getElementById('navbar');
    if (!navbar) return;

    window.addEventListener('scroll', () => {
        if (window.scrollY > 80) {
            navbar.classList.add('scrolled');
        } else {
            navbar.classList.remove('scrolled');
        }
    });

    // Active link highlight
    const links = navbar.querySelectorAll('.nav-links a[href]');
    const path = window.location.pathname.split('/').pop() || 'index.html';
    links.forEach(link => {
        if (link.getAttribute('href') === path) link.classList.add('active');
    });
}

// ============================================
// REVEAL ANIMATIONS (Intersection Observer)
// ============================================
function initRevealAnimations() {
    // Individual reveal elements
    const reveals = document.querySelectorAll('.reveal');
    const staggerContainers = document.querySelectorAll('.stagger-children');

    const io = new IntersectionObserver((entries) => {
        entries.forEach(entry => {
            if (entry.isIntersecting) {
                entry.target.classList.add('visible');
                io.unobserve(entry.target);
            }
        });
    }, { threshold: 0.12, rootMargin: '0px 0px -40px 0px' });

    reveals.forEach(el => io.observe(el));
    staggerContainers.forEach(el => io.observe(el));

    // Text split line reveals
    initSplitTextReveals();
}

function initSplitTextReveals() {
    const splitEls = document.querySelectorAll('.split-reveal');

    const io = new IntersectionObserver((entries) => {
        entries.forEach(entry => {
            if (entry.isIntersecting) {
                const lines = entry.target.querySelectorAll('.split-line-inner');
                lines.forEach((line, i) => {
                    setTimeout(() => {
                        line.style.transform = 'translateY(0)';
                        line.style.opacity = '1';
                    }, i * 80);
                });
                io.unobserve(entry.target);
            }
        });
    }, { threshold: 0.2 });

    splitEls.forEach(el => {
        // Wrap lines
        const text = el.innerHTML;
        el.innerHTML = `<div class="split-line" style="overflow:hidden"><span class="split-line-inner" style="display:block;transform:translateY(100%);opacity:0;transition:transform 0.7s cubic-bezier(0.16,1,0.3,1),opacity 0.7s ease">${text}</span></div>`;
        io.observe(el);
    });
}

// ============================================
// COUNTER ANIMATION
// ============================================
function initCounters() {
    const counters = document.querySelectorAll('.stat-number[data-count]');
    if (!counters.length) return;

    const io = new IntersectionObserver((entries) => {
        entries.forEach(entry => {
            if (!entry.isIntersecting) return;

            const el = entry.target;
            const target = parseInt(el.getAttribute('data-count'));
            const suffix = el.getAttribute('data-suffix') || '';
            const duration = 2200;
            const start = performance.now();

            function easeOutExpo(t) {
                return t === 1 ? 1 : 1 - Math.pow(2, -10 * t);
            }

            function tick(now) {
                const elapsed = now - start;
                const progress = Math.min(elapsed / duration, 1);
                const value = Math.floor(easeOutExpo(progress) * target);
                el.textContent = value.toLocaleString() + suffix;
                if (progress < 1) requestAnimationFrame(tick);
            }

            requestAnimationFrame(tick);
            io.unobserve(el);
        });
    }, { threshold: 0.5 });

    counters.forEach(el => io.observe(el));
}

// ============================================
// MOBILE MENU
// ============================================
function initMobileMenu() {
    const toggle = document.querySelector('.nav-toggle');
    const links = document.querySelector('.nav-links');
    if (!toggle || !links) return;

    let open = false;

    toggle.addEventListener('click', () => {
        open = !open;
        links.classList.toggle('active', open);
        const spans = toggle.querySelectorAll('span');
        if (open) {
            spans[0].style.transform = 'rotate(45deg) translate(5px, 5px)';
            spans[1].style.opacity = '0';
            spans[2].style.transform = 'rotate(-45deg) translate(5px, -5px)';
        } else {
            spans.forEach(s => { s.style.transform = ''; s.style.opacity = ''; });
        }
    });

    links.querySelectorAll('a').forEach(a => {
        a.addEventListener('click', () => {
            open = false;
            links.classList.remove('active');
            toggle.querySelectorAll('span').forEach(s => { s.style.transform = ''; s.style.opacity = ''; });
        });
    });
}

// ============================================
// CONTACT FORM
// ============================================
function initContactForm() {
    const form = document.getElementById('contactForm');
    if (!form) return;

    form.addEventListener('submit', (e) => {
        e.preventDefault();
        const btn = form.querySelector('.submit-button');
        btn.querySelector('span').textContent = 'ENVIANDO...';
        btn.disabled = true;

        setTimeout(() => {
            btn.querySelector('span').textContent = '✓ ENVIADO';
            btn.style.background = '#111';

            setTimeout(() => {
                form.reset();
                btn.querySelector('span').textContent = 'ENVIAR MENSAJE';
                btn.style.background = '';
                btn.disabled = false;
            }, 2500);
        }, 1500);
    });
}

// ============================================
// MAGNETIC BUTTONS
// ============================================
function initMagneticButtons() {
    const magnets = document.querySelectorAll('.btn-primary, .btn-secondary, .cta-button, .submit-button');

    magnets.forEach(el => {
        el.addEventListener('mousemove', (e) => {
            const rect = el.getBoundingClientRect();
            const x = e.clientX - rect.left - rect.width / 2;
            const y = e.clientY - rect.top - rect.height / 2;
            el.style.transform = `translate(${x * 0.15}px, ${y * 0.15}px)`;
        });

        el.addEventListener('mouseleave', () => {
            el.style.transform = '';
        });
    });
}

// ============================================
// HERO PARALLAX
// ============================================
function initHeroParallax() {
    const hero = document.querySelector('.hero-content');
    if (!hero) return;

    window.addEventListener('scroll', () => {
        const scrolled = window.scrollY;
        if (scrolled < window.innerHeight) {
            hero.style.transform = `translateY(${scrolled * 0.25}px)`;
            hero.style.opacity = 1 - (scrolled / (window.innerHeight * 0.8));
        }
    });
}

// ============================================
// MARQUEE HOVER PAUSE
// ============================================
function initMarqueeHover() {
    const tracks = document.querySelectorAll('.marquee-track, .brands-track');
    tracks.forEach(track => {
        track.addEventListener('mouseenter', () => {
            track.style.animationPlayState = 'paused';
        });
        track.addEventListener('mouseleave', () => {
            track.style.animationPlayState = 'running';
        });
    });
}

// ============================================
// SMOOTH ANCHOR SCROLL
// ============================================
document.querySelectorAll('a[href^="#"]').forEach(a => {
    a.addEventListener('click', (e) => {
        const href = a.getAttribute('href');
        if (href === '#') return;
        e.preventDefault();
        const target = document.querySelector(href);
        if (target) target.scrollIntoView({ behavior: 'smooth', block: 'start' });
    });
});

// ============================================
// GALLERY HOVER TILT
// ============================================
document.querySelectorAll('.gallery-item').forEach(item => {
    item.addEventListener('mousemove', (e) => {
        const rect = item.getBoundingClientRect();
        const x = (e.clientX - rect.left) / rect.width - 0.5;
        const y = (e.clientY - rect.top) / rect.height - 0.5;
        item.style.transform = `perspective(800px) rotateY(${x * 6}deg) rotateX(${-y * 6}deg) scale(1.02)`;
    });

    item.addEventListener('mouseleave', () => {
        item.style.transform = '';
        item.style.transition = 'transform 0.5s cubic-bezier(0.16,1,0.3,1)';
        setTimeout(() => { item.style.transition = ''; }, 500);
    });
});

