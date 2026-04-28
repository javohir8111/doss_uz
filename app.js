// Register ScrollTrigger
gsap.registerPlugin(ScrollTrigger);

document.addEventListener('DOMContentLoaded', () => {
    // Media Elements
    const bgMusic = document.getElementById('bg-music');
    const vid1    = document.getElementById('vid1');
    const vid2    = document.getElementById('vid2');
    
    // UI Elements
    const tapToEnter  = document.getElementById('tap-to-enter');
    const introOverlay = document.getElementById('intro-overlay');
    const mainContent  = document.getElementById('main-content');
    const muteToggle   = document.getElementById('mute-toggle');
    const muteIcon     = document.getElementById('mute-icon');
    const boglanishBtn = document.getElementById('boglanish-btn');

    let isMuted = false;

    // ━━━ 1. TAP TO ENTER ━━━
    tapToEnter.addEventListener('click', () => {
        gsap.to(tapToEnter, { opacity: 0, duration: 0.8, onComplete: () => tapToEnter.style.display = 'none' });
        bgMusic.volume = 0.45;
        bgMusic.play().catch(() => {});
        vid1.play().catch(() => {});

        gsap.to(['#intro-title', '#intro-subtitle', '#boglanish-btn'], {
            y: 0, opacity: 1,
            duration: 1.6,
            stagger: 0.35,
            ease: 'power3.out',
            delay: 0.4
        });
    });

    // ━━━ 2. VIDEO TRANSITION ━━━
    vid1.addEventListener('ended', () => {
        gsap.to(vid1, { opacity: 0, duration: 1 });
        gsap.to(vid2, { opacity: 1, duration: 1, onStart: () => vid2.play().catch(() => {}) });
    });

    // ━━━ 3. MUTE TOGGLE ━━━
    muteToggle.addEventListener('click', () => {
        isMuted = !isMuted;
        bgMusic.muted = isMuted;
        muteIcon.className = isMuted ? 'ph ph-speaker-slash text-xl' : 'ph ph-speaker-high text-xl';
    });

    // ━━━ 4. ENTER MAIN EXPERIENCE ━━━
    boglanishBtn.addEventListener('click', () => {
        // Cinematic slide-up exit of intro
        gsap.to(introOverlay, {
            yPercent: -100,
            duration: 1.4,
            ease: 'power3.inOut',
            onComplete: () => introOverlay.style.display = 'none'
        });

        // Reveal main
        mainContent.classList.remove('hidden');
        gsap.to(mainContent, { opacity: 1, duration: 0.8, delay: 0.6, onComplete: () => {
            // ── Play background video + restart CSS animation ──
            const bgVid3 = document.getElementById('bg-video3');
            if (bgVid3) {
                // Force-restart the CSS animation (bgVideoIn)
                bgVid3.style.animation = 'none';
                bgVid3.offsetHeight; // reflow
                bgVid3.style.animation = '';
                bgVid3.play().catch(() => {});
            }

            initLogoScene();
            initParticleScene();
            initScrollAnimations();
        }});
    });

    // ━━━ 5. LOGO BACKGROUND ANIMATION (GSAP — no Three.js needed here) ━━━
    function initLogoScene() {
        const logoWm = document.getElementById('logo-watermark');
        const logoBg = document.getElementById('logo-bg');

        // Breathe in
        gsap.to(logoWm, {
            opacity: 0.06,
            duration: 2.5,
            ease: 'power2.out'
        });

        // Infinite gentle scale pulse (breathing)
        gsap.to(logoBg, {
            scale: 1.06,
            duration: 6,
            repeat: -1,
            yoyo: true,
            ease: 'power1.inOut'
        });

        // Subtle vertical drift
        gsap.to(logoBg, {
            y: -18,
            duration: 9,
            repeat: -1,
            yoyo: true,
            ease: 'sine.inOut'
        });

        // Mouse parallax on logo
        document.addEventListener('mousemove', (e) => {
            const xRatio = (e.clientX / window.innerWidth  - 0.5);
            const yRatio = (e.clientY / window.innerHeight - 0.5);
            gsap.to(logoBg, {
                x: xRatio * 24,
                y: yRatio * 24,
                duration: 1.8,
                ease: 'power2.out',
                overwrite: 'auto'
            });
        });
    }

    // ━━━ 6. THREE.JS — LUXURY PARTICLE VORTEX ━━━
    let scene, camera, renderer;

    function initParticleScene() {
        const canvas = document.getElementById('webgl-canvas');

        scene = new THREE.Scene();

        camera = new THREE.PerspectiveCamera(60, window.innerWidth / window.innerHeight, 0.1, 1000);
        camera.position.z = 10;

        renderer = new THREE.WebGLRenderer({ canvas, alpha: true, antialias: true, powerPreference: 'high-performance' });
        renderer.setSize(window.innerWidth, window.innerHeight);
        renderer.setPixelRatio(Math.min(window.devicePixelRatio, 2));

        // ── Lights ──
        scene.add(new THREE.AmbientLight(0xffffff, 0.2));

        const goldPt = new THREE.PointLight(0xD4AF37, 4, 60);
        goldPt.position.set(4, 4, 4);
        scene.add(goldPt);

        const whitePt = new THREE.PointLight(0xffffff, 1.5, 40);
        whitePt.position.set(-6, -4, 2);
        scene.add(whitePt);

        // ── Luxury Vortex Particles ──
        // Two layers: gold ring + silver dust
        const vortexGeo  = new THREE.BufferGeometry();
        const dustGeo    = new THREE.BufferGeometry();

        const VORTEX_COUNT = 600;
        const DUST_COUNT   = 1200;

        const vPos = new Float32Array(VORTEX_COUNT * 3);
        const dPos = new Float32Array(DUST_COUNT  * 3);

        // Vortex: helix spiral
        for (let i = 0; i < VORTEX_COUNT; i++) {
            const t     = (i / VORTEX_COUNT) * Math.PI * 8; // 4 full turns
            const radius = 3 + Math.sin(t * 0.5) * 1.5;
            vPos[i*3  ] = Math.cos(t) * radius;
            vPos[i*3+1] = (i / VORTEX_COUNT - 0.5) * 16;   // height spread
            vPos[i*3+2] = Math.sin(t) * radius;
        }

        // Dust: scattered cloud
        for (let i = 0; i < DUST_COUNT * 3; i++) {
            dPos[i] = (Math.random() - 0.5) * 28;
        }

        vortexGeo.setAttribute('position', new THREE.BufferAttribute(vPos, 3));
        dustGeo  .setAttribute('position', new THREE.BufferAttribute(dPos, 3));

        const vortexMat = new THREE.PointsMaterial({
            color: 0xD4AF37,
            size: 0.045,
            transparent: true,
            opacity: 0.75,
            blending: THREE.AdditiveBlending,
            depthWrite: false
        });

        const dustMat = new THREE.PointsMaterial({
            color: 0xffffff,
            size: 0.018,
            transparent: true,
            opacity: 0.25,
            blending: THREE.AdditiveBlending,
            depthWrite: false
        });

        const vortexMesh = new THREE.Points(vortexGeo, vortexMat);
        const dustMesh   = new THREE.Points(dustGeo,   dustMat);

        scene.add(vortexMesh);
        scene.add(dustMesh);

        // ── Resize ──
        window.addEventListener('resize', () => {
            camera.aspect = window.innerWidth / window.innerHeight;
            camera.updateProjectionMatrix();
            renderer.setSize(window.innerWidth, window.innerHeight);
        });

        // ── Mouse Parallax (subtle camera drift) ──
        let tX = 0, tY = 0;
        document.addEventListener('mousemove', (e) => {
            tX = (e.clientX / window.innerWidth  - 0.5) * 0.8;
            tY = (e.clientY / window.innerHeight - 0.5) * 0.8;
        });

        // ── Animation Loop ──
        const clock = new THREE.Clock();

        function animate() {
            requestAnimationFrame(animate);
            const t = clock.getElapsedTime();

            // Rotate vortex
            vortexMesh.rotation.y = t * 0.18;
            vortexMesh.rotation.x = Math.sin(t * 0.1) * 0.15;

            // Drift dust
            dustMesh.rotation.y = -t * 0.06;
            dustMesh.rotation.z =  t * 0.03;

            // Camera drift
            camera.position.x += (tX * 2 - camera.position.x) * 0.04;
            camera.position.y += (-tY * 2 - camera.position.y) * 0.04;
            camera.lookAt(scene.position);

            // Pulse gold light
            goldPt.intensity = 3.5 + Math.sin(t * 1.5) * 1.0;

            renderer.render(scene, camera);
        }

        animate();
    }

    // ━━━ 7. GSAP SCROLL ANIMATIONS ━━━
    function initScrollAnimations() {

        // Staggered Bento card reveal
        gsap.utils.toArray('.bento-card').forEach((card, i) => {
            gsap.from(card, {
                scrollTrigger: { trigger: '#experience', start: 'top 75%' },
                y: 80,
                opacity: 0,
                scale: 0.96,
                duration: 1.4,
                ease: 'power4.out',
                delay: i * 0.12
            });
        });

        // Text mask reveal (clip path)
        gsap.from('.reveal-text', {
            scrollTrigger: { trigger: '.reveal-text', start: 'top 80%' },
            y: 50,
            opacity: 0,
            rotationX: 15,
            duration: 1.8,
            ease: 'expo.out',
            transformOrigin: 'top left',
        });

        // Scroll → camera Z
        ScrollTrigger.create({
            trigger: '#experience',
            start: 'top bottom',
            end: 'bottom bottom',
            scrub: 2,
            onUpdate: (self) => {
                if (!camera) return;
                gsap.to(camera.position, {
                    z: 10 - self.progress * 3,
                    duration: 0.8,
                    overwrite: 'auto'
                });
            }
        });

        // Logo watermark parallax on scroll
        ScrollTrigger.create({
            trigger: 'body',
            start: 'top top',
            end: 'bottom bottom',
            scrub: 1,
            onUpdate: (self) => {
                gsap.to('#logo-watermark', {
                    scale: 1 + self.progress * 0.15,
                    opacity: Math.max(0.02, 0.06 - self.progress * 0.04),
                    duration: 0.5,
                    overwrite: 'auto'
                });
            }
        });
    }
});
