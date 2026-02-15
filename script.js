/* ============================================
   新年快乐 — 网站脚本
   ============================================ */

// ============ 粒子背景 ============
(function initParticles() {
    const canvas = document.getElementById('particles-canvas');
    if (!canvas) return;
    const ctx = canvas.getContext('2d');
    let particles = [];
    const COUNT = 60;

    function resize() {
        canvas.width = window.innerWidth;
        canvas.height = window.innerHeight;
    }
    resize();
    window.addEventListener('resize', resize);

    class Particle {
        constructor() {
            this.reset();
        }
        reset() {
            this.x = Math.random() * canvas.width;
            this.y = Math.random() * canvas.height;
            this.size = Math.random() * 2.5 + 0.5;
            this.speedY = -(Math.random() * 0.3 + 0.1);
            this.speedX = (Math.random() - 0.5) * 0.3;
            this.opacity = Math.random() * 0.6 + 0.2;
            this.fadeSpeed = Math.random() * 0.005 + 0.002;
            this.growing = Math.random() > 0.5;
            // Gold / warm tones
            const hue = Math.random() * 40 + 30; // 30-70
            this.color = `hsla(${hue}, 80%, 65%,`;
        }
        update() {
            this.x += this.speedX;
            this.y += this.speedY;
            if (this.growing) {
                this.opacity += this.fadeSpeed;
                if (this.opacity >= 0.8) this.growing = false;
            } else {
                this.opacity -= this.fadeSpeed;
                if (this.opacity <= 0.1) this.growing = true;
            }
            if (this.y < -10 || this.x < -10 || this.x > canvas.width + 10) {
                this.reset();
                this.y = canvas.height + 10;
            }
        }
        draw() {
            ctx.beginPath();
            ctx.arc(this.x, this.y, this.size, 0, Math.PI * 2);
            ctx.fillStyle = this.color + this.opacity + ')';
            ctx.fill();
        }
    }

    for (let i = 0; i < COUNT; i++) particles.push(new Particle());

    function animate() {
        ctx.clearRect(0, 0, canvas.width, canvas.height);
        particles.forEach(p => { p.update(); p.draw(); });
        requestAnimationFrame(animate);
    }
    animate();
})();


// ============ 滚动动画 (Intersection Observer) ============
(function initScrollAnimations() {
    const revealEls = document.querySelectorAll('.reveal-left, .reveal-right');

    const observer = new IntersectionObserver((entries) => {
        entries.forEach(entry => {
            if (entry.isIntersecting) {
                entry.target.classList.add('visible');
            }
        });
    }, {
        threshold: 0.2,
        rootMargin: '0px 0px -50px 0px'
    });

    revealEls.forEach(el => observer.observe(el));
})();


// ============ 祝福语打字机效果 ============
(function initBlessing() {
    const titleEl = document.getElementById('blessing-title');
    const textEl = document.getElementById('blessing-text');
    const signatureEl = document.querySelector('.blessing-signature');

    const titleText = '新年快乐';
    const blessingLines = [
        '新的一年，我的小小小小狗，',
        '跟紧主人的步伐好吗，',
        '天天开心',
        '努力工作/学习',
        '身体健康',
        '2026，我们一起加油！'
    ];
    const fullText = blessingLines.join('\n');

    let started = false;

    const observer = new IntersectionObserver((entries) => {
        entries.forEach(entry => {
            if (entry.isIntersecting && !started) {
                started = true;
                typeTitle(0);
            }
        });
    }, { threshold: 0.4 });

    observer.observe(document.getElementById('blessing'));

    function typeTitle(i) {
        if (i <= titleText.length) {
            titleEl.textContent = titleText.substring(0, i);
            setTimeout(() => typeTitle(i + 1), 200);
        } else {
            setTimeout(() => typeBody(0), 500);
        }
    }

    function typeBody(i) {
        if (i <= fullText.length) {
            const current = fullText.substring(0, i);
            textEl.innerHTML = current.replace(/\n/g, '<br>') + '<span class="cursor"></span>';
            setTimeout(() => typeBody(i + 1), 60);
        } else {
            // Remove cursor after done
            setTimeout(() => {
                textEl.innerHTML = fullText.replace(/\n/g, '<br>');
                signatureEl.classList.add('visible');
            }, 800);
        }
    }
})();


// ============ 烟花动画 ============
(function initFireworks() {
    const canvas = document.getElementById('fireworks-canvas');
    if (!canvas) return;
    const ctx = canvas.getContext('2d');

    let fireworks = [];
    let particles = [];
    let isActive = false;
    let animFrame;

    function resize() {
        canvas.width = canvas.parentElement.clientWidth;
        canvas.height = canvas.parentElement.clientHeight;
    }
    resize();
    window.addEventListener('resize', resize);

    // Colors palette
    const colors = [
        '#ff4757', '#ff6b81', '#ffa502', '#ffd700',
        '#ff6348', '#ee5a24', '#f9ca24', '#ff9ff3',
        '#fd79a8', '#e17055', '#fab1a0', '#ffcccc',
        '#ffeaa7', '#dfe6e9', '#74b9ff', '#a29bfe'
    ];

    class Firework {
        constructor() {
            this.x = Math.random() * canvas.width * 0.8 + canvas.width * 0.1;
            this.y = canvas.height;
            this.targetY = Math.random() * canvas.height * 0.4 + canvas.height * 0.1;
            this.speed = Math.random() * 3 + 4;
            this.angle = -Math.PI / 2 + (Math.random() - 0.5) * 0.3;
            this.color = colors[Math.floor(Math.random() * colors.length)];
            this.trail = [];
            this.alive = true;
            this.size = Math.random() * 2 + 1.5;
        }

        update() {
            this.trail.push({ x: this.x, y: this.y, opacity: 1 });
            if (this.trail.length > 8) this.trail.shift();
            this.trail.forEach(t => t.opacity -= 0.12);

            this.x += Math.cos(this.angle) * this.speed;
            this.y += Math.sin(this.angle) * this.speed;

            if (this.y <= this.targetY) {
                this.alive = false;
                this.explode();
            }
        }

        explode() {
            const count = Math.floor(Math.random() * 60) + 80;
            for (let i = 0; i < count; i++) {
                particles.push(new FireworkParticle(this.x, this.y, this.color));
            }
            // Sometimes create a ring effect
            if (Math.random() > 0.5) {
                const ringCount = 30;
                for (let i = 0; i < ringCount; i++) {
                    const angle = (Math.PI * 2 / ringCount) * i;
                    const speed = Math.random() * 1 + 3;
                    particles.push(new FireworkParticle(this.x, this.y, this.color, angle, speed));
                }
            }
        }

        draw() {
            // Trail
            this.trail.forEach(t => {
                if (t.opacity > 0) {
                    ctx.beginPath();
                    ctx.arc(t.x, t.y, this.size * 0.5, 0, Math.PI * 2);
                    ctx.fillStyle = this.color.replace(')', `, ${t.opacity})`).replace('rgb', 'rgba');
                    ctx.globalAlpha = t.opacity;
                    ctx.fillStyle = this.color;
                    ctx.fill();
                }
            });
            ctx.globalAlpha = 1;
            // Head
            ctx.beginPath();
            ctx.arc(this.x, this.y, this.size, 0, Math.PI * 2);
            ctx.fillStyle = '#fff';
            ctx.fill();
            ctx.beginPath();
            ctx.arc(this.x, this.y, this.size + 2, 0, Math.PI * 2);
            ctx.fillStyle = this.color;
            ctx.globalAlpha = 0.4;
            ctx.fill();
            ctx.globalAlpha = 1;
        }
    }

    class FireworkParticle {
        constructor(x, y, color, angle, speed) {
            this.x = x;
            this.y = y;
            this.color = color;
            this.angle = angle !== undefined ? angle : Math.random() * Math.PI * 2;
            this.speed = speed !== undefined ? speed : Math.random() * 5 + 1;
            this.friction = 0.96;
            this.gravity = 0.06;
            this.opacity = 1;
            this.decay = Math.random() * 0.015 + 0.008;
            this.size = Math.random() * 2.5 + 0.8;
            this.alive = true;
        }

        update() {
            this.speed *= this.friction;
            this.x += Math.cos(this.angle) * this.speed;
            this.y += Math.sin(this.angle) * this.speed + this.gravity;
            this.gravity += 0.01;
            this.opacity -= this.decay;
            if (this.opacity <= 0) this.alive = false;
        }

        draw() {
            ctx.beginPath();
            ctx.arc(this.x, this.y, this.size, 0, Math.PI * 2);
            ctx.globalAlpha = this.opacity;
            ctx.fillStyle = this.color;
            ctx.fill();
            // glow
            ctx.beginPath();
            ctx.arc(this.x, this.y, this.size * 2, 0, Math.PI * 2);
            ctx.globalAlpha = this.opacity * 0.3;
            ctx.fillStyle = this.color;
            ctx.fill();
            ctx.globalAlpha = 1;
        }
    }

    let lastLaunch = 0;
    const launchInterval = 400;

    function animate(timestamp) {
        ctx.fillStyle = 'rgba(5, 5, 16, 0.15)';
        ctx.fillRect(0, 0, canvas.width, canvas.height);

        // Launch new fireworks
        if (timestamp - lastLaunch > launchInterval + Math.random() * 600) {
            fireworks.push(new Firework());
            if (Math.random() > 0.5) fireworks.push(new Firework());
            lastLaunch = timestamp;
        }

        // Update & draw fireworks
        fireworks = fireworks.filter(f => f.alive);
        fireworks.forEach(f => { f.update(); f.draw(); });

        // Update & draw particles  
        particles = particles.filter(p => p.alive);
        particles.forEach(p => { p.update(); p.draw(); });

        animFrame = requestAnimationFrame(animate);
    }

    // Start fireworks when section is visible
    const fwSection = document.getElementById('fireworks');
    const textEls = fwSection.querySelectorAll('.fade-in');

    const observer = new IntersectionObserver((entries) => {
        entries.forEach(entry => {
            if (entry.isIntersecting && !isActive) {
                isActive = true;
                // Clear the canvas with solid color first
                ctx.fillStyle = '#050510';
                ctx.fillRect(0, 0, canvas.width, canvas.height);
                animFrame = requestAnimationFrame(animate);
                // Show text with delay
                setTimeout(() => {
                    textEls.forEach(el => el.classList.add('visible'));
                }, 1000);
            }
        });
    }, { threshold: 0.3 });

    observer.observe(fwSection);

    // Stop animation when not visible to save resources
    const stopObserver = new IntersectionObserver((entries) => {
        entries.forEach(entry => {
            if (!entry.isIntersecting && isActive) {
                isActive = false;
                cancelAnimationFrame(animFrame);
                textEls.forEach(el => el.classList.remove('visible'));
            }
        });
    }, { threshold: 0 });

    stopObserver.observe(fwSection);
})();
