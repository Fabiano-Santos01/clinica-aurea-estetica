(() => {
  'use strict';

  const $ = (selector, root = document) => root.querySelector(selector);
  const $$ = (selector, root = document) => Array.from(root.querySelectorAll(selector));
  const reducedMotion = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
  const saveData = Boolean(navigator.connection && navigator.connection.saveData);

  // Reveal animations are progressively enabled only after IntersectionObserver exists.
  // If the observer fails, content remains visible by default.
  try {
    if ('IntersectionObserver' in window && !reducedMotion) {
      const revealObserver = new IntersectionObserver((entries, observer) => {
        entries.forEach(entry => {
          if (entry.isIntersecting) {
            entry.target.classList.add('is-visible');
            observer.unobserve(entry.target);
          }
        });
      }, { threshold: 0.12, rootMargin: '0px 0px -6% 0px' });
      $$('.reveal').forEach(el => revealObserver.observe(el));
      requestAnimationFrame(() => document.documentElement.classList.add('motion-ready'));
    } else {
      $$('.reveal').forEach(el => el.classList.add('is-visible'));
    }
  } catch (error) {
    document.documentElement.classList.remove('motion-ready');
    $$('.reveal').forEach(el => el.classList.add('is-visible'));
  }

  const header = $('.site-header');
  const progressBar = $('#scroll-progress-bar');
  const parallaxElements = $$('[data-parallax]');
  let scrollTicking = false;
  const updateScrollUI = () => {
    const y = window.scrollY || 0;
    if (header) header.classList.toggle('is-scrolled', y > 30);
    if (progressBar) {
      const max = Math.max(1, document.documentElement.scrollHeight - window.innerHeight);
      progressBar.style.width = `${Math.min(100, (y / max) * 100)}%`;
    }
    if (!reducedMotion) parallaxElements.forEach(el => {
      const speed = Number(el.dataset.parallax || 0);
      const rect = el.getBoundingClientRect();
      const offset = (rect.top + rect.height * 0.5 - window.innerHeight * 0.5) * speed;
      el.style.transform = `translate3d(0, ${Math.max(-42, Math.min(42, offset * -0.16))}px, 0)`;
    });
    scrollTicking = false;
  };
  window.addEventListener('scroll', () => {
    if (!scrollTicking) {
      scrollTicking = true;
      requestAnimationFrame(updateScrollUI);
    }
  }, { passive: true });
  updateScrollUI();

  // Mobile navigation: closes on route/anchor selection and on Escape.
  const menuToggle = $('#menu-toggle');
  const mobileMenu = $('#mobile-menu');
  const closeMenu = () => {
    if (!menuToggle || !mobileMenu) return;
    menuToggle.setAttribute('aria-expanded', 'false');
    menuToggle.setAttribute('aria-label', 'Abrir menu');
    mobileMenu.hidden = true;
    document.body.classList.remove('menu-open');
  };
  if (menuToggle && mobileMenu) {
    menuToggle.addEventListener('click', () => {
      const opening = menuToggle.getAttribute('aria-expanded') !== 'true';
      menuToggle.setAttribute('aria-expanded', String(opening));
      menuToggle.setAttribute('aria-label', opening ? 'Fechar menu' : 'Abrir menu');
      mobileMenu.hidden = !opening;
      document.body.classList.toggle('menu-open', opening);
    });
    $$('a', mobileMenu).forEach(link => link.addEventListener('click', closeMenu));
    document.addEventListener('keydown', event => {
      if (event.key === 'Escape') closeMenu();
    });
  }

  // Autoplay is muted by design. Respect data-saving and reduced-motion preferences.
  if (saveData || reducedMotion) {
    $$('.hero-video, .story-video').forEach(video => video.pause());
  } else {
    const heroVideo = $('.hero-video');
    if (heroVideo) heroVideo.play().catch(() => {});
  }

  $$('[data-video-toggle]').forEach(button => {
    button.addEventListener('click', () => {
      const video = document.getElementById(button.dataset.videoToggle);
      if (!video) return;
      if (video.paused) {
        video.play().then(() => {
          button.textContent = 'Ⅱ';
          button.setAttribute('aria-label', 'Pausar vídeo');
        }).catch(() => {});
      } else {
        video.pause();
        button.textContent = '▶';
        button.setAttribute('aria-label', 'Reproduzir vídeo');
      }
    });
  });

  // Pointer-based depth is intentionally limited to mouse/trackpad devices.
  if (window.matchMedia('(hover: hover) and (pointer: fine)').matches && !reducedMotion) {
    $$('[data-tilt]').forEach(card => {
      card.addEventListener('pointermove', event => {
        const rect = card.getBoundingClientRect();
        const px = (event.clientX - rect.left) / rect.width;
        const py = (event.clientY - rect.top) / rect.height;
        const rx = (0.5 - py) * 3.5;
        const ry = (px - 0.5) * 4.5;
        card.style.transform = `perspective(900px) rotateX(${rx}deg) rotateY(${ry}deg) translateY(-4px)`;
      });
      card.addEventListener('pointerleave', () => {
        card.style.transform = '';
      });
    });
  }

  // Scroll storytelling: scrubs the short ritual film and changes the narrative chapter.
  const storyTrack = $('#story-track');
  const storyVideo = $('#story-video');
  if (storyTrack && storyVideo && !reducedMotion && !saveData) {
    let storyTicking = false;
    let lastSeek = 0;
    const beats = $$('.story-beat');
    const dotItems = $$('.story-progress-dots i');
    const currentLabel = $('#story-current');
    const scrubFill = $('#story-scrub-fill');
    const labels = ['ESCUTA', 'OLHAR', 'JORNADA'];
    const drawStory = () => {
      const rect = storyTrack.getBoundingClientRect();
      const scrollable = Math.max(1, storyTrack.offsetHeight - window.innerHeight);
      const progress = Math.min(1, Math.max(0, (-rect.top) / scrollable));
      const index = Math.min(2, Math.floor(progress * 3));
      beats.forEach((beat, i) => beat.classList.toggle('is-active', i === index));
      dotItems.forEach((dot, i) => dot.classList.toggle('active', i === index));
      if (currentLabel) currentLabel.textContent = labels[index];
      if (scrubFill) scrubFill.style.width = `${progress * 100}%`;
      if (Number.isFinite(storyVideo.duration) && storyVideo.duration > 0 && storyVideo.readyState >= 2) {
        const now = performance.now();
        if (now - lastSeek > 70) {
          const time = Math.max(0, Math.min(storyVideo.duration - 0.04, progress * storyVideo.duration));
          try { storyVideo.currentTime = time; } catch (_) {}
          lastSeek = now;
        }
      }
      storyTicking = false;
    };
    const requestStoryFrame = () => {
      if (!storyTicking) {
        storyTicking = true;
        requestAnimationFrame(drawStory);
      }
    };
    storyVideo.addEventListener('loadedmetadata', requestStoryFrame, { once: true });
    window.addEventListener('scroll', requestStoryFrame, { passive: true });
    window.addEventListener('resize', requestStoryFrame, { passive: true });
    requestStoryFrame();
  }

  // FAQ plus/minus labels, while preserving native details keyboard behavior.
  $$('.faq-item').forEach(item => {
    const marker = $('summary span', item);
    const refresh = () => { if (marker) marker.textContent = item.open ? '−' : '+'; };
    item.addEventListener('toggle', refresh);
    refresh();
  });

  // Demonstration contact form. No data is transmitted or stored.
  const form = $('#contact-form');
  const feedback = $('#form-feedback');
  if (form && feedback) {
    form.addEventListener('submit', event => {
      event.preventDefault();
      feedback.classList.remove('error');
      const formData = new FormData(form);
      const name = String(formData.get('name') || '').trim();
      const contact = String(formData.get('contact') || '').trim();
      const interest = String(formData.get('interest') || '').trim();
      if (name.length < 2 || contact.length < 5 || !interest) {
        feedback.textContent = 'Preencha seu nome, contato e o assunto de interesse.';
        feedback.classList.add('error');
        return;
      }
      feedback.textContent = 'Tudo certo com os campos. Esta versão é demonstrativa e não transmite seus dados.';
      form.reset();
    });
  }

  const year = $('#year');
  if (year) year.textContent = new Date().getFullYear();

  // Autoplay only the muted treatment previews while they are visible.
  const previewVideos = $$('[data-play-when-visible]');
  if (previewVideos.length && 'IntersectionObserver' in window) {
    const previewObserver = new IntersectionObserver(entries => {
      entries.forEach(entry => {
        const video = entry.target;
        if (entry.isIntersecting && !reducedMotion && !saveData && !document.hidden) {
          video.play().catch(() => {});
        } else {
          video.pause();
        }
      });
    }, { threshold: 0.35 });
    previewVideos.forEach(video => previewObserver.observe(video));
    document.addEventListener('visibilitychange', () => {
      if (document.hidden) previewVideos.forEach(video => video.pause());
    });
  } else {
    previewVideos.forEach(video => video.pause());
  }

  // External contact and social destinations are injected only from real business data.
  // Until they are configured, all visible controls safely lead to the contact section.
  const config = window.AUREA_CONFIG || {};
  const contactFallback = document.getElementById('contato') ? '#contato' : (document.getElementById('formulario') ? '#formulario' : 'contato.html#formulario');
  const wa = String(config.whatsapp || '').replace(/\D/g, '');
  if (wa.length >= 12) {
    $$('[data-whatsapp]').forEach(link => {
      link.href = `https://wa.me/${wa}?text=${encodeURIComponent('Olá! Gostaria de conhecer a AURÉA e agendar uma avaliação.')}`;
      link.target = '_blank';
      link.rel = 'noopener noreferrer';
      link.title = 'Abrir conversa no WhatsApp';
    });
  } else {
    $$('[data-whatsapp]').forEach(link => {
      link.href = contactFallback;
      link.title = 'Configure o número oficial do WhatsApp em assets/js/config.js';
    });
  }
  ['instagram','facebook','tiktok'].forEach(network => {
    const destination = String(config[network] || '').trim();
    $$(`[data-social="${network}"]`).forEach(link => {
      if (destination) {
        link.href = destination;
        link.target = '_blank';
        link.rel = 'noopener noreferrer';
        link.removeAttribute('aria-disabled');
      } else {
        link.href = contactFallback;
        link.title = `Configure o perfil ${network} em assets/js/config.js`;
        link.setAttribute('aria-disabled', 'true');
      }
    });
  });
  const email = String(config.email || '').trim();
  $$('[data-email]').forEach(link => {
    if (email) {
      link.href = `mailto:${email}`;
      link.title = `Enviar e-mail para ${email}`;
    } else {
      link.href = contactFallback;
      link.title = 'Configure o e-mail oficial em assets/js/config.js';
    }
  });
})();
