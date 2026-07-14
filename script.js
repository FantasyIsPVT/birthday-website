/* =============================================================
   BIRTHDAY WEBSITE – script.js
   ============================================================= */
'use strict';

// ── DOM REFERENCES ─────────────────────────────────────────────
const welcomeScreen  = document.getElementById('welcome-screen');
const enterBtn       = document.getElementById('enter-btn');
const mainContent    = document.getElementById('main-content');
const bgMusic        = document.getElementById('bg-music');
const musicToggle    = document.getElementById('music-toggle');
const iconPlay       = document.getElementById('icon-play');
const iconPause      = document.getElementById('icon-pause');
const wishBtn        = document.getElementById('wish-btn');
const confettiCont   = document.getElementById('confetti-container');
const particleCanvas = document.getElementById('particle-canvas');
const bdDateDisplay  = document.getElementById('birthday-date-display');

// ── FLOATING PETALS ON WELCOME SCREEN ──────────────────────────
(function spawnWelcomePetals() {
  const container = document.getElementById('welcome-petals');
  const symbols = ['🌸', '🌺', '🌷', '🌹', '✿', '❀', '❁'];
  const count = window.innerWidth < 600 ? 14 : 22;

  for (let i = 0; i < count; i++) {
    const el = document.createElement('span');
    el.className = 'petal';
    el.textContent = symbols[Math.floor(Math.random() * symbols.length)];
    el.style.cssText = `
      left: ${Math.random() * 100}%;
      animation-duration: ${6 + Math.random() * 8}s;
      animation-delay: ${Math.random() * 8}s;
      font-size: ${12 + Math.random() * 14}px;
    `;
    container.appendChild(el);
  }
})();

// ── BIRTHDAY DATE DISPLAY ───────────────────────────────────────
(function setBirthdayDate() {
  const now = new Date();
  const opts = { day: 'numeric', month: 'long', year: 'numeric' };
  bdDateDisplay.textContent = now.toLocaleDateString('en-IN', opts);
})();

// ── ENTER BUTTON → FADE OUT WELCOME → REVEAL MAIN ──────────────
enterBtn.addEventListener('click', function handleEnter() {
  // Step 1: start audio (user gesture required)
  bgMusic.volume = 0;
  bgMusic.play().catch(() => {}); // graceful fail if blocked
  fadeInAudio(bgMusic, 0.55, 3000);

  // Step 2: animate welcome screen out
  welcomeScreen.classList.add('fade-out');

  // Step 3: after fade, hide welcome & show main
  setTimeout(() => {
    welcomeScreen.style.display = 'none';
    mainContent.classList.remove('hidden');
    document.body.style.overflow = 'auto';

    // Step 4: show music toggle
    musicToggle.classList.remove('hidden');
    updateMusicIcon();

    // Step 5: kick off main-page features
    initParticles();
    initScrollReveal();

    // Trigger hero animations
    setTimeout(() => {
      document.querySelectorAll('.hero-section .hero-inner').forEach(el => {
        el.classList.add('in-view');
      });
    }, 150);

  }, 1200);

  enterBtn.removeEventListener('click', handleEnter);
});

// ── AUDIO FADE IN ───────────────────────────────────────────────
function fadeInAudio(audio, targetVol, durationMs) {
  const steps = 60;
  const interval = durationMs / steps;
  const step = targetVol / steps;
  let current = 0;
  const timer = setInterval(() => {
    current += step;
    if (current >= targetVol) {
      audio.volume = targetVol;
      clearInterval(timer);
    } else {
      audio.volume = current;
    }
  }, interval);
}

// ── MUSIC TOGGLE ────────────────────────────────────────────────
function updateMusicIcon() {
  if (bgMusic.paused) {
    iconPlay.classList.remove('hidden');
    iconPause.classList.add('hidden');
  } else {
    iconPlay.classList.add('hidden');
    iconPause.classList.remove('hidden');
  }
}

musicToggle.addEventListener('click', () => {
  if (bgMusic.paused) {
    bgMusic.play().catch(() => {});
  } else {
    bgMusic.pause();
  }
  updateMusicIcon();
});

// ── PARTICLE CANVAS ─────────────────────────────────────────────
function initParticles() {
  const ctx = particleCanvas.getContext('2d');
  let particles = [];
  let rafId;

  function resize() {
    particleCanvas.width  = window.innerWidth;
    particleCanvas.height = document.body.scrollHeight;
  }
  resize();
  window.addEventListener('resize', () => {
    resize();
    particles = createParticles();
  });

  function createParticles() {
    const count = Math.min(60, Math.floor(window.innerWidth / 20));
    return Array.from({ length: count }, () => ({
      x: Math.random() * particleCanvas.width,
      y: Math.random() * particleCanvas.height,
      r: 1 + Math.random() * 2.5,
      dx: (Math.random() - 0.5) * 0.4,
      dy: -0.3 - Math.random() * 0.5,
      opacity: 0.2 + Math.random() * 0.5,
      hue: 320 + Math.random() * 30, // pink-ish hues
    }));
  }

  particles = createParticles();

  function drawParticles() {
    ctx.clearRect(0, 0, particleCanvas.width, particleCanvas.height);
    particles.forEach(p => {
      ctx.beginPath();
      ctx.arc(p.x, p.y, p.r, 0, Math.PI * 2);
      ctx.fillStyle = `hsla(${p.hue}, 80%, 70%, ${p.opacity})`;
      ctx.fill();

      p.x += p.dx;
      p.y += p.dy;

      // Wrap around
      if (p.y < -10) p.y = particleCanvas.height + 10;
      if (p.x < -10) p.x = particleCanvas.width + 10;
      if (p.x > particleCanvas.width + 10) p.x = -10;
    });
    rafId = requestAnimationFrame(drawParticles);
  }

  drawParticles();
}

// ── SCROLL REVEAL ───────────────────────────────────────────────
function initScrollReveal() {
  const revealEls = document.querySelectorAll('.scroll-reveal');

  const observer = new IntersectionObserver((entries) => {
    entries.forEach((entry, i) => {
      if (entry.isIntersecting) {
        // Stagger child cards inside gift-grid and reasons-grid
        const el = entry.target;
        const children = el.querySelectorAll('.gift-box, .reason-card');
        if (children.length) {
          children.forEach((child, idx) => {
            child.style.transitionDelay = `${idx * 0.12}s`;
            child.style.opacity = '0';
            child.style.transform = 'translateY(30px)';
            requestAnimationFrame(() => {
              child.style.transition = 'opacity 0.7s ease, transform 0.7s ease';
              child.style.opacity = '1';
              child.style.transform = 'translateY(0)';
            });
          });
        }
        el.classList.add('in-view');
        observer.unobserve(el);
      }
    });
  }, { threshold: 0.12, rootMargin: '0px 0px -50px 0px' });

  revealEls.forEach(el => observer.observe(el));
}

// ── GIFT BOXES ──────────────────────────────────────────────────
document.querySelectorAll('.gift-box').forEach(box => {
  function openBox() {
    if (box.classList.contains('opened') || box.classList.contains('opening')) return;

    // Phase 1: lid flies off
    box.classList.add('opening');

    // Phase 2: after lid gone, show reveal
    setTimeout(() => {
      box.classList.add('opened');
      box.classList.remove('opening');
      spawnMiniConfetti(box);
    }, 500);
  }

  box.addEventListener('click', openBox);
  box.addEventListener('keydown', e => {
    if (e.key === 'Enter' || e.key === ' ') {
      e.preventDefault();
      openBox();
    }
  });
});

// ── MINI CONFETTI FOR GIFT BOX ──────────────────────────────────
function spawnMiniConfetti(anchor) {
  const rect = anchor.getBoundingClientRect();
  const colors = ['#f48fb1','#f8bbd0','#c9956c','#ff80ab','#fce4ec','#fff176','#a5d6a7'];
  const shapes = ['circle', 'square', 'triangle'];

  for (let i = 0; i < 30; i++) {
    const piece = document.createElement('div');
    piece.style.cssText = `
      position: fixed;
      left: ${rect.left + rect.width / 2 + (Math.random() - 0.5) * 40}px;
      top: ${rect.top + rect.height / 3}px;
      width: ${6 + Math.random() * 8}px;
      height: ${6 + Math.random() * 8}px;
      background: ${colors[Math.floor(Math.random() * colors.length)]};
      border-radius: ${Math.random() > 0.5 ? '50%' : '2px'};
      pointer-events: none;
      z-index: 9998;
      opacity: 1;
      transform: translate(0,0) rotate(0deg);
      transition: none;
    `;
    document.body.appendChild(piece);

    const angle = (Math.random() * 360) * Math.PI / 180;
    const speed = 80 + Math.random() * 140;
    const dx = Math.cos(angle) * speed;
    const dy = Math.sin(angle) * speed - 100;

    requestAnimationFrame(() => {
      piece.style.transition = `transform ${0.8 + Math.random() * 0.6}s cubic-bezier(0.25, 0.8, 0.25, 1), opacity ${0.8 + Math.random() * 0.4}s ease`;
      piece.style.transform = `translate(${dx}px, ${dy}px) rotate(${Math.random() * 720}deg)`;
      piece.style.opacity = '0';
    });

    setTimeout(() => piece.remove(), 1600);
  }
}

// ── WISH BUTTON → BIG CONFETTI ──────────────────────────────────
let wishFired = false;

wishBtn.addEventListener('click', () => {
  if (wishFired) return;
  wishFired = true;

  // Blow out candles (hide flames)
  document.querySelectorAll('.flame').forEach(f => {
    f.style.transition = 'opacity 0.4s ease';
    f.style.opacity = '0';
  });

  wishBtn.textContent = '🌟 Wish Made! 🌟';
  wishBtn.style.background = 'linear-gradient(135deg, #c9956c, #e8c5a8, #9b3a5e)';

  launchBigConfetti();

  // Show a beautiful message
  setTimeout(() => {
    const msg = document.createElement('p');
    msg.style.cssText = `
      margin-top: 1.5rem;
      font-family: 'Playfair Display', serif;
      font-size: 1.1rem;
      font-style: italic;
      color: #9b3a5e;
      opacity: 0;
      transition: opacity 0.8s ease;
      animation: none;
    `;
    msg.textContent = '✨ May every wish your heart holds come true. Happy Birthday! ✨';
    wishBtn.insertAdjacentElement('afterend', msg);
    requestAnimationFrame(() => { msg.style.opacity = '1'; });
  }, 800);
});

function launchBigConfetti() {
  const colors = [
    '#f48fb1','#f8bbd0','#c9956c','#ff80ab','#fce4ec',
    '#fff176','#a5d6a7','#80cbc4','#ce93d8','#ffcc02',
  ];
  const count = 120;

  for (let i = 0; i < count; i++) {
    setTimeout(() => {
      const piece = document.createElement('div');
      piece.className = 'confetti-piece';
      piece.style.cssText = `
        left: ${Math.random() * 100}%;
        width: ${6 + Math.random() * 10}px;
        height: ${6 + Math.random() * 10}px;
        background: ${colors[Math.floor(Math.random() * colors.length)]};
        border-radius: ${Math.random() > 0.5 ? '50%' : '2px'};
        animation-duration: ${2 + Math.random() * 2.5}s;
        animation-delay: 0s;
        opacity: 1;
      `;
      confettiCont.appendChild(piece);
      setTimeout(() => piece.remove(), 5000);
    }, i * 18);
  }
}

// ── KEYBOARD ACCESSIBILITY ──────────────────────────────────────
document.addEventListener('keydown', e => {
  if (e.key === 'Escape' && bgMusic && !bgMusic.paused) {
    bgMusic.pause();
    updateMusicIcon();
  }
});

// ── QUOTES CAROUSEL ─────────────────────────────────────────────
(function initQuotesCarousel() {
  const slides  = document.querySelectorAll('.quote-slide');
  const dots    = document.querySelectorAll('.dot');
  const prevBtn = document.getElementById('quote-prev');
  const nextBtn = document.getElementById('quote-next');

  if (!slides.length) return;

  let current = 0;
  let autoTimer;

  function goTo(index, direction = 'next') {
    const prev = current;
    current = (index + slides.length) % slides.length;

    // Animate out
    slides[prev].classList.remove('active');
    slides[prev].classList.add(direction === 'next' ? 'exit-left' : 'exit-right');

    // Animate in
    slides[current].style.transform = direction === 'next'
      ? 'translateX(60px) scale(0.96)'
      : 'translateX(-60px) scale(0.96)';
    slides[current].classList.add('active');

    // Clean up exit class after transition
    setTimeout(() => {
      slides[prev].classList.remove('exit-left', 'exit-right');
      slides[prev].style.transform = '';
    }, 650);

    // Update dots
    dots.forEach((d, i) => {
      d.classList.toggle('dot--active', i === current);
      d.setAttribute('aria-selected', i === current ? 'true' : 'false');
    });
  }

  function next() { goTo(current + 1, 'next'); }
  function prev() { goTo(current - 1, 'prev'); }

  function startAuto() {
    clearInterval(autoTimer);
    autoTimer = setInterval(next, 5000);
  }

  // Button listeners
  if (nextBtn) nextBtn.addEventListener('click', () => { next(); startAuto(); });
  if (prevBtn) prevBtn.addEventListener('click', () => { prev(); startAuto(); });

  // Dot listeners
  dots.forEach((dot, i) => {
    dot.addEventListener('click', () => { goTo(i, i > current ? 'next' : 'prev'); startAuto(); });
  });

  // Touch/swipe support
  let touchStartX = 0;
  const carousel = document.querySelector('.quotes-carousel');
  if (carousel) {
    carousel.addEventListener('touchstart', e => { touchStartX = e.changedTouches[0].clientX; }, { passive: true });
    carousel.addEventListener('touchend', e => {
      const dx = e.changedTouches[0].clientX - touchStartX;
      if (Math.abs(dx) > 40) {
        dx < 0 ? next() : prev();
        startAuto();
      }
    }, { passive: true });
  }

  // Keyboard arrows when focused
  document.addEventListener('keydown', e => {
    if (document.activeElement && carousel && carousel.contains(document.activeElement)) {
      if (e.key === 'ArrowRight') { next(); startAuto(); }
      if (e.key === 'ArrowLeft')  { prev(); startAuto(); }
    }
  });

  startAuto();
})();

// ── POLAROID CLICK-TO-ZOOM ──────────────────────────────────────
(function initPolaroidZoom() {
  document.querySelectorAll('.polaroid').forEach(card => {
    card.addEventListener('click', () => {
      // Toggle a "zoomed" class — CSS handles the overlay effect
      const isZoomed = card.classList.contains('zoomed');

      // Close any other open ones first
      document.querySelectorAll('.polaroid.zoomed').forEach(c => c.classList.remove('zoomed'));

      if (!isZoomed) {
        card.classList.add('zoomed');

        // Close on outside click
        const closeHandler = (e) => {
          if (!card.contains(e.target)) {
            card.classList.remove('zoomed');
            document.removeEventListener('click', closeHandler);
          }
        };
        setTimeout(() => document.addEventListener('click', closeHandler), 50);
      }
    });

    // Keyboard support
    card.setAttribute('tabindex', '0');
    card.setAttribute('role', 'button');
    card.addEventListener('keydown', e => {
      if (e.key === 'Enter' || e.key === ' ') {
        e.preventDefault();
        card.click();
      }
    });
  });
})();

// ── SOLO PHOTO ROWS — SLIDE IN ON SCROLL ───────────────────────
(function initSoloSlideIn() {
  const rows = document.querySelectorAll('.solo-row');
  if (!rows.length) return;

  const observer = new IntersectionObserver((entries) => {
    entries.forEach(entry => {
      if (entry.isIntersecting) {
        entry.target.classList.add('solo-visible');
        observer.unobserve(entry.target);
      }
    });
  }, { threshold: 0.18, rootMargin: '0px 0px -60px 0px' });

  rows.forEach((row, i) => {
    row.style.transitionDelay = `${i * 0.08}s`;
    observer.observe(row);
  });
})();

// ── LOVE LETTER – Envelope Open & Letter Reveal ─────────────────
(function initLoveLetter() {
  const envelope    = document.getElementById('ll-envelope');
  const letter      = document.getElementById('ll-letter');
  const burstWrap   = document.getElementById('ll-burst-hearts');
  if (!envelope || !letter || !burstWrap) return;

  let opened = false;

  const HEARTS = ['💕','❤️','💖','💗','💝','🌸','✨','🌹'];

  function burstHearts() {
    const count = window.innerWidth < 600 ? 14 : 22;
    const rect  = envelope.getBoundingClientRect();
    const sectionRect = envelope.closest('section').getBoundingClientRect();
    const cx = rect.left + rect.width / 2 - sectionRect.left;
    const cy = rect.top  + rect.height / 2 - sectionRect.top;

    for (let i = 0; i < count; i++) {
      const h = document.createElement('span');
      h.className = 'll-burst-heart';
      h.textContent = HEARTS[Math.floor(Math.random() * HEARTS.length)];
      const angle = Math.random() * Math.PI * 2;
      const dist  = 80 + Math.random() * 160;
      h.style.cssText = `
        left: ${cx}px;
        top:  ${cy}px;
        --tx: ${Math.cos(angle) * dist}px;
        --ty: ${Math.sin(angle) * dist}px;
        --rot: ${-40 + Math.random() * 80}deg;
        font-size: ${0.9 + Math.random() * 1.2}rem;
        animation-delay: ${Math.random() * 0.3}s;
      `;
      burstWrap.appendChild(h);
      // clean up after animation
      h.addEventListener('animationend', () => h.remove(), { once: true });
    }
  }

  function openLetter() {
    if (opened) return;
    opened = true;

    // 1. Animate flap open
    envelope.classList.add('ll-opened');

    // 2. Burst hearts
    setTimeout(burstHearts, 200);

    // 3. Show letter after envelope flies away
    setTimeout(() => {
      letter.classList.add('ll-letter--open');
      letter.removeAttribute('aria-hidden');
      // Force reflow so transition plays
      letter.getBoundingClientRect();
      requestAnimationFrame(() => {
        letter.classList.add('ll-letter--animate');
      });
    }, 900);
  }

  envelope.addEventListener('click', openLetter);
  envelope.addEventListener('keydown', (e) => {
    if (e.key === 'Enter' || e.key === ' ') {
      e.preventDefault();
      openLetter();
    }
  });
})();
