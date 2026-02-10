/* ══════════════════════════════════════════════
   LOVE LETTER BIRTHDAY REVEAL — JAVASCRIPT
   Envelope opening → Scroll reveals → Particles
   ══════════════════════════════════════════════ */

(function () {
    'use strict';

    // ─── Envelope Opening Logic ──────────────────
    const envelopeIntro = document.getElementById('envelope-intro');
    const envelope = document.getElementById('envelope');
    const mainContent = document.getElementById('main-content');
    const envelopeWrapper = document.querySelector('.envelope-wrapper');

    // ─── Background Music ──────────────────────────
    const bgMusic = document.getElementById('bg-music');
    const musicToggle = document.getElementById('music-toggle');
    const musicIcon = document.getElementById('music-icon');
    let isMuted = false;

    function startMusic() {
        if (!bgMusic) return;
        bgMusic.volume = 0.5;
        bgMusic.play().catch(() => {
            // Autoplay blocked — will retry on next user gesture
        });
    }

    if (musicToggle) {
        musicToggle.addEventListener('click', () => {
            if (!bgMusic) return;
            isMuted = !isMuted;
            bgMusic.muted = isMuted;
            musicIcon.textContent = isMuted ? '🔇' : '🔊';
        });
    }

    let envelopeOpened = false;

    function openEnvelope() {
        if (envelopeOpened) return;
        envelopeOpened = true;

        // Start music on user gesture (tap)
        startMusic();

        // Step 1: Open the flap
        envelope.classList.add('opened');

        // Step 2: After letter rises, transition away
        setTimeout(() => {
            // Fade out the envelope intro
            envelopeIntro.classList.add('hidden');

            // Show the main content
            mainContent.classList.add('visible');

            // Unlock scrolling
            document.body.classList.remove('no-scroll');

            // Remove envelope from DOM after transition
            setTimeout(() => {
                envelopeIntro.remove();
                initScrollFeatures();
            }, 900);
        }, 1800);
    }

    // Lock scroll initially
    document.body.classList.add('no-scroll');

    // Listen for tap/click on the envelope
    envelopeWrapper.addEventListener('click', openEnvelope);
    envelopeWrapper.addEventListener('touchend', (e) => {
        e.preventDefault();
        openEnvelope();
    });

    // ─── Scroll Features (initialized after envelope) ───
    function initScrollFeatures() {
        initRevealObserver();
        initColorScroll();
        initHeroParallax();
        initParticles();
    }

    // ─── Scroll-Reveal Observer ──────────────────
    function initRevealObserver() {
        const revealElements = document.querySelectorAll('.reveal');

        const revealObserver = new IntersectionObserver(
            (entries) => {
                entries.forEach((entry) => {
                    if (entry.isIntersecting) {
                        const delay = parseInt(entry.target.dataset.delay || '0', 10);
                        setTimeout(() => {
                            entry.target.classList.add('visible');
                        }, delay);
                        revealObserver.unobserve(entry.target);
                    }
                });
            },
            {
                threshold: 0.15,
                rootMargin: '0px 0px -60px 0px',
            }
        );

        revealElements.forEach((el) => revealObserver.observe(el));
    }

    // ─── Section 2: Smooth Background Color Transition ──
    function initColorScroll() {
        const colorSection = document.getElementById('color-scroll');
        if (!colorSection) return;

        const colorStops = [
            { r: 253, g: 242, b: 248 },
            { r: 254, g: 215, b: 226 },
            { r: 251, g: 191, b: 146 },
            { r: 245, g: 158, b: 120 },
            { r: 190, g: 100, b: 120 },
            { r: 124, g: 45, b: 90 },
        ];

        function lerpColor(a, b, t) {
            return {
                r: Math.round(a.r + (b.r - a.r) * t),
                g: Math.round(a.g + (b.g - a.g) * t),
                b: Math.round(a.b + (b.b - a.b) * t),
            };
        }

        function getInterpolatedColor(progress) {
            const numSegments = colorStops.length - 1;
            const segment = Math.min(Math.floor(progress * numSegments), numSegments - 1);
            const segmentProgress = progress * numSegments - segment;
            return lerpColor(colorStops[segment], colorStops[segment + 1], segmentProgress);
        }

        function getTextColor(bg) {
            const lum = (0.299 * bg.r + 0.587 * bg.g + 0.114 * bg.b) / 255;
            return lum > 0.55 ? '#4a2040' : '#fff';
        }

        function updateColorScroll() {
            const rect = colorSection.getBoundingClientRect();
            const viewH = window.innerHeight;
            const sectionH = rect.height;

            let progress = 1 - rect.bottom / (sectionH + viewH);
            progress = Math.max(0, Math.min(1, progress));

            const color = getInterpolatedColor(progress);
            colorSection.style.backgroundColor = `rgb(${color.r}, ${color.g}, ${color.b})`;

            const cards = colorSection.querySelectorAll('.color-scroll__card p');
            const textColor = getTextColor(color);
            cards.forEach((p) => {
                p.style.color = textColor;
            });
        }

        let ticking = false;
        function onScroll() {
            if (!ticking) {
                requestAnimationFrame(() => {
                    updateColorScroll();
                    updateParallax();
                    ticking = false;
                });
                ticking = true;
            }
        }

        window.addEventListener('scroll', onScroll, { passive: true });
        updateColorScroll();
    }

    // ─── Hero Parallax ──────────────────────────
    let heroPhoto;
    function initHeroParallax() {
        heroPhoto = document.querySelector('.hero__photo');
    }

    function updateParallax() {
        if (!heroPhoto) return;
        const scrollY = window.scrollY;
        heroPhoto.style.transform = `translateY(${scrollY * 0.35}px) scale(1.05)`;
    }

    // ─── Floating Particles ──────────────────────
    function initParticles() {
        const canvas = document.getElementById('particles');
        if (!canvas) return;

        const ctx = canvas.getContext('2d');
        let particles = [];
        const PARTICLE_COUNT = 35;

        function resizeCanvas() {
            canvas.width = window.innerWidth;
            canvas.height = document.documentElement.scrollHeight;
        }

        function createParticle() {
            return {
                x: Math.random() * canvas.width,
                y: Math.random() * canvas.height,
                size: Math.random() * 3 + 1,
                speedX: (Math.random() - 0.5) * 0.3,
                speedY: -Math.random() * 0.4 - 0.1,
                opacity: Math.random() * 0.4 + 0.1,
                hue: Math.random() > 0.5 ? 330 : 340,
                pulse: Math.random() * Math.PI * 2,
            };
        }

        function initParticleArray() {
            resizeCanvas();
            particles = [];
            for (let i = 0; i < PARTICLE_COUNT; i++) {
                particles.push(createParticle());
            }
        }

        function animateParticles() {
            ctx.clearRect(0, 0, canvas.width, canvas.height);

            particles.forEach((p) => {
                p.x += p.speedX;
                p.y += p.speedY;
                p.pulse += 0.02;

                const currentOpacity = p.opacity * (0.6 + 0.4 * Math.sin(p.pulse));

                ctx.beginPath();
                ctx.arc(p.x, p.y, p.size, 0, Math.PI * 2);
                ctx.fillStyle = `hsla(${p.hue}, 80%, 75%, ${currentOpacity})`;
                ctx.fill();

                if (p.y < -10 || p.x < -10 || p.x > canvas.width + 10) {
                    p.x = Math.random() * canvas.width;
                    p.y = canvas.height + 10;
                    p.opacity = Math.random() * 0.4 + 0.1;
                }
            });

            requestAnimationFrame(animateParticles);
        }

        initParticleArray();
        animateParticles();

        window.addEventListener('resize', resizeCanvas);

        let resizeTimer;
        window.addEventListener(
            'scroll',
            () => {
                clearTimeout(resizeTimer);
                resizeTimer = setTimeout(resizeCanvas, 200);
            },
            { passive: true }
        );
    }
})();
