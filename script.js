/* ========================================
   NEXUS SURGICAL — script.js
   Interactivity, Animations & Dashboard
   ======================================== */

document.addEventListener('DOMContentLoaded', () => {

  /* ============================================
     1. SIDEBAR TOGGLE
  ============================================ */
  const sidebar        = document.getElementById('sidebar');
  const sidebarOverlay = document.getElementById('sidebarOverlay');
  const hamburger      = document.getElementById('hamburger');
  const sidebarClose   = document.getElementById('sidebarClose');

  function openSidebar() {
    sidebar.classList.add('open');
    sidebarOverlay.classList.add('active');
    document.body.style.overflow = 'hidden';
    // Animate hamburger → X
    const spans = hamburger.querySelectorAll('span');
    spans[0].style.transform = 'rotate(45deg) translate(5px, 5px)';
    spans[1].style.opacity   = '0';
    spans[2].style.transform = 'rotate(-45deg) translate(5px, -5px)';
  }

  function closeSidebar() {
    sidebar.classList.remove('open');
    sidebarOverlay.classList.remove('active');
    document.body.style.overflow = '';
    // Reset hamburger
    const spans = hamburger.querySelectorAll('span');
    spans.forEach(s => { s.style.transform = ''; s.style.opacity = ''; });
  }

  hamburger.addEventListener('click', () => {
    sidebar.classList.contains('open') ? closeSidebar() : openSidebar();
  });
  sidebarClose.addEventListener('click', closeSidebar);
  sidebarOverlay.addEventListener('click', closeSidebar);

  // Close sidebar on sidebar link click
  document.querySelectorAll('.sidebar-link').forEach(link => {
    link.addEventListener('click', closeSidebar);
  });

  /* ============================================
     2. NAVBAR — SCROLL EFFECT
  ============================================ */
  const navbar = document.getElementById('navbar');

  function handleNavScroll() {
    if (window.scrollY > 60) {
      navbar.classList.add('scrolled');
    } else {
      navbar.classList.remove('scrolled');
    }
  }
  window.addEventListener('scroll', handleNavScroll, { passive: true });
  handleNavScroll(); // run on init

  /* ============================================
     3. LOGO — REFRESH PAGE ON CLICK
  ============================================ */
  const navLogo = document.getElementById('navLogo');
  navLogo.addEventListener('click', (e) => {
    e.preventDefault();
    // Smooth scroll to top first, then optionally reload
    window.scrollTo({ top: 0, behavior: 'smooth' });
    setTimeout(() => location.reload(), 600);
  });

  /* ============================================
     4. SMOOTH SCROLL FOR ALL NAV LINKS
  ============================================ */
  document.querySelectorAll('a[href^="#"]').forEach(anchor => {
    anchor.addEventListener('click', function(e) {
      const target = document.querySelector(this.getAttribute('href'));
      if (!target) return;
      // Allow logo handler to take precedence
      if (this.id === 'navLogo') return;
      e.preventDefault();
      const offset = 70; // navbar height
      const top = target.getBoundingClientRect().top + window.scrollY - offset;
      window.scrollTo({ top, behavior: 'smooth' });
    });
  });

  /* ============================================
     5. SCROLL REVEAL — INTERSECTION OBSERVER
  ============================================ */
  const revealObserver = new IntersectionObserver((entries) => {
    entries.forEach(entry => {
      if (entry.isIntersecting) {
        entry.target.classList.add('visible');
        // Stagger children if parent has class .stagger
        if (entry.target.classList.contains('stagger')) {
          Array.from(entry.target.children).forEach((child, i) => {
            child.style.transitionDelay = `${i * 0.12}s`;
            child.classList.add('visible');
          });
        }
      }
    });
  }, { threshold: 0.12, rootMargin: '0px 0px -50px 0px' });

  document.querySelectorAll('.reveal').forEach(el => revealObserver.observe(el));

  /* ============================================
     6. ACTIVE SECTION HIGHLIGHT IN SIDEBAR/NAVBAR
  ============================================ */
  const sections = document.querySelectorAll('section[id]');
  const sidebarLinks = document.querySelectorAll('.sidebar-link');

  const sectionObserver = new IntersectionObserver((entries) => {
    entries.forEach(entry => {
      if (entry.isIntersecting) {
        const id = entry.target.getAttribute('id');
        sidebarLinks.forEach(link => {
          link.classList.remove('active');
          if (link.getAttribute('data-section') === id) {
            link.classList.add('active');
          }
        });
      }
    });
  }, { threshold: 0.4 });

  sections.forEach(s => sectionObserver.observe(s));

  /* ============================================
     7. PRODUCT CATEGORY TABS
  ============================================ */
  const tabBtns   = document.querySelectorAll('.tab-btn');
  const panels    = document.querySelectorAll('.product-panel');

  tabBtns.forEach(btn => {
    btn.addEventListener('click', () => {
      const cat = btn.getAttribute('data-cat');

      // Update buttons
      tabBtns.forEach(b => b.classList.remove('active'));
      btn.classList.add('active');

      // Animate panel swap
      panels.forEach(panel => {
        if (panel.getAttribute('data-panel') === cat) {
          // Fade in new panel
          panel.style.opacity = '0';
          panel.classList.add('active');
          requestAnimationFrame(() => {
            requestAnimationFrame(() => {
              panel.style.transition = 'opacity .4s ease';
              panel.style.opacity = '1';
            });
          });

          // Re-trigger reveal on new cards
          panel.querySelectorAll('.reveal').forEach((el, i) => {
            el.classList.remove('visible');
            setTimeout(() => {
              el.style.transitionDelay = `${i * 0.08}s`;
              el.classList.add('visible');
            }, 60);
          });

        } else {
          panel.classList.remove('active');
          panel.style.opacity = '';
          panel.style.transition = '';
        }
      });
    });
  });

  /* ============================================
     8. CERTIFICATES DASHBOARD — LOCAL UPLOAD
  ============================================ */
  const certUpload  = document.getElementById('certUpload');
  const certGallery = document.getElementById('certGallery');

  certUpload.addEventListener('change', (e) => {
    const files = Array.from(e.target.files);
    if (!files.length) return;

    files.forEach(file => {
      if (!file.type.startsWith('image/')) return;

      const reader = new FileReader();
      reader.onload = (ev) => {
        const card = document.createElement('div');
        card.className = 'cert-card';
        card.innerHTML = `
          <img src="${ev.target.result}" alt="${file.name}" />
          <span class="cert-img-label">${file.name.replace(/\.[^/.]+$/, '')}</span>
          <button class="cert-remove" title="Remove">✕</button>
        `;

        // Remove button handler
        card.querySelector('.cert-remove').addEventListener('click', () => {
          card.style.transform = 'scale(0)';
          card.style.opacity   = '0';
          card.style.transition = 'transform .3s ease, opacity .3s ease';
          setTimeout(() => card.remove(), 300);
          showToast('Certificate removed.');
        });

        // Animate in
        card.style.transform = 'scale(0.8)';
        card.style.opacity   = '0';
        certGallery.appendChild(card);
        requestAnimationFrame(() => {
          requestAnimationFrame(() => {
            card.style.transition = 'transform .4s cubic-bezier(.34,1.56,.64,1), opacity .4s ease';
            card.style.transform  = 'scale(1)';
            card.style.opacity    = '1';
          });
        });
      };
      reader.readAsDataURL(file);
    });

    // Reset input so same file can be re-uploaded
    certUpload.value = '';
    showToast(`✅ ${files.length} certificate${files.length > 1 ? 's' : ''} added!`);
  });

  // Make default cert card remove buttons work
  document.querySelectorAll('.cert-remove').forEach(btn => {
    btn.addEventListener('click', () => {
      const card = btn.closest('.cert-card');
      card.style.transform = 'scale(0)';
      card.style.opacity   = '0';
      card.style.transition = 'transform .3s ease, opacity .3s ease';
      setTimeout(() => card.remove(), 300);
    });
  });

  /* ============================================
     9. CONTACT FORM SUBMIT (demo)
  ============================================ */
  const contactForm = document.getElementById('contactForm');
  contactForm.addEventListener('submit', (e) => {
    e.preventDefault();
    const btn = contactForm.querySelector('button[type="submit"]');
    btn.textContent = 'Sending…';
    btn.disabled = true;
    setTimeout(() => {
      btn.textContent = '✓ Message Sent!';
      btn.style.background = '#16A34A';
      showToast('✅ Your message was sent! We will respond within 24 hours.');
      contactForm.reset();
      setTimeout(() => {
        btn.textContent = 'Send Message →';
        btn.style.background = '';
        btn.disabled = false;
      }, 3500);
    }, 1600);
  });

  /* ============================================
     10. TOAST NOTIFICATION
  ============================================ */
  function showToast(msg, duration = 3500) {
    const toast = document.getElementById('toast');
    toast.textContent = msg;
    toast.classList.add('show');
    setTimeout(() => toast.classList.remove('show'), duration);
  }

  /* ============================================
     11. HERO TITLE — LETTER-BY-LETTER ANIMATION
  ============================================ */
  function animateHeroTitle() {
    const lines = document.querySelectorAll('.hero-title .line');
    lines.forEach((line, i) => {
      line.style.opacity = '0';
      line.style.transform = 'translateY(25px)';
      line.style.transition = 'opacity .6s ease, transform .6s ease';
      line.style.transitionDelay = `${0.3 + i * 0.15}s`;
      setTimeout(() => {
        line.style.opacity = '1';
        line.style.transform = 'translateY(0)';
      }, 100);
    });
  }
  animateHeroTitle();

  /* ============================================
     12. NAVBAR LINK ACTIVE HIGHLIGHT ON SCROLL
  ============================================ */
  const navLinksAll = document.querySelectorAll('.nav-links a');

  window.addEventListener('scroll', () => {
    let current = '';
    sections.forEach(section => {
      if (window.scrollY >= section.offsetTop - 120) {
        current = section.getAttribute('id');
      }
    });
    navLinksAll.forEach(link => {
      link.style.color = '';
      if (link.getAttribute('href') === `#${current}`) {
        link.style.color = navbar.classList.contains('scrolled')
          ? 'var(--red-600)'
          : 'white';
        link.style.fontWeight = '700';
      } else {
        link.style.fontWeight = '';
      }
    });
  }, { passive: true });

  /* ============================================
     13. PARALLAX EFFECT ON HERO BG
  ============================================ */
  const heroBg = document.querySelector('.hero-bg');
  window.addEventListener('scroll', () => {
    if (window.scrollY < window.innerHeight) {
      heroBg.style.transform = `translateY(${window.scrollY * 0.3}px)`;
    }
  }, { passive: true });

  /* ============================================
     14. STAT COUNTER ANIMATION
  ============================================ */
  function animateCounters() {
    document.querySelectorAll('.stat-item h3').forEach(counter => {
      const target = counter.textContent;
      const num    = parseInt(target);
      const suffix = target.replace(/[0-9]/g, '');
      if (isNaN(num)) return;

      let start = 0;
      const duration = 1800;
      const step     = 16;
      const increment = num / (duration / step);

      const timer = setInterval(() => {
        start += increment;
        if (start >= num) { start = num; clearInterval(timer); }
        counter.textContent = Math.floor(start) + suffix;
      }, step);
    });
  }

  // Trigger counters when hero stats are in view
  const statsObserver = new IntersectionObserver((entries) => {
    entries.forEach(entry => {
      if (entry.isIntersecting) {
        animateCounters();
        statsObserver.disconnect();
      }
    });
  }, { threshold: 0.5 });
  const heroStats = document.querySelector('.hero-stats');
  if (heroStats) statsObserver.observe(heroStats);

  /* ============================================
     15. FLOATING PARTICLES IN HERO (canvas)
  ============================================ */
  const canvas = document.createElement('canvas');
  canvas.style.cssText = `
    position: absolute; inset: 0; z-index: 1;
    pointer-events: none; opacity: 0.35;
  `;
  document.querySelector('.hero').appendChild(canvas);
  const ctx = canvas.getContext('2d');

  let particles = [];

  function resizeCanvas() {
    canvas.width  = canvas.offsetWidth;
    canvas.height = canvas.offsetHeight;
  }

  class Particle {
    constructor() {
      this.reset();
    }
    reset() {
      this.x    = Math.random() * canvas.width;
      this.y    = Math.random() * canvas.height;
      this.size = Math.random() * 2.5 + 0.5;
      this.speedX = (Math.random() - 0.5) * 0.4;
      this.speedY = -Math.random() * 0.6 - 0.2;
      this.alpha  = Math.random() * 0.5 + 0.2;
    }
    update() {
      this.x += this.speedX;
      this.y += this.speedY;
      this.alpha -= 0.0015;
      if (this.alpha <= 0 || this.y < -10) this.reset();
    }
    draw() {
      ctx.save();
      ctx.globalAlpha = this.alpha;
      ctx.fillStyle = 'rgba(255,200,200,1)';
      ctx.beginPath();
      ctx.arc(this.x, this.y, this.size, 0, Math.PI * 2);
      ctx.fill();
      ctx.restore();
    }
  }

  function initParticles() {
    resizeCanvas();
    particles = [];
    for (let i = 0; i < 80; i++) particles.push(new Particle());
  }

  function animateParticles() {
    ctx.clearRect(0, 0, canvas.width, canvas.height);
    particles.forEach(p => { p.update(); p.draw(); });
    requestAnimationFrame(animateParticles);
  }

  initParticles();
  animateParticles();
  window.addEventListener('resize', initParticles);


}); // End DOMContentLoaded
