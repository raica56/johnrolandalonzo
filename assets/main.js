(function () {
  'use strict';

  var reduced = window.matchMedia('(prefers-reduced-motion: reduce)').matches;

  /* ---------- menu ---------- */
  var toggle = document.querySelector('.menu-toggle');
  var panel = document.getElementById('site-menu');
  var toggleLabel = toggle && toggle.querySelector('span');

  function setMenu(open) {
    if (!toggle || !panel) return;
    toggle.classList.toggle('menu-toggle-open', open);
    panel.classList.toggle('menu-panel-open', open);
    toggle.setAttribute('aria-expanded', String(open));
    toggle.setAttribute('aria-label', open ? 'Close navigation menu' : 'Open navigation menu');
    panel.setAttribute('aria-hidden', String(!open));
    if (open) {
      panel.removeAttribute('inert');
      var first = panel.querySelector('a');
      if (first) first.focus({ preventScroll: true });
    } else {
      panel.setAttribute('inert', '');
    }
    if (toggleLabel) toggleLabel.textContent = open ? 'Close' : 'Menu';
  }

  if (toggle) {
    toggle.addEventListener('click', function () {
      setMenu(!toggle.classList.contains('menu-toggle-open'));
    });
  }

  if (panel) {
    panel.addEventListener('click', function (event) {
      if (event.target.closest('a')) setMenu(false);
    });
  }

  document.addEventListener('keydown', function (event) {
    if (event.key === 'Escape' && toggle && toggle.classList.contains('menu-toggle-open')) {
      setMenu(false);
      toggle.focus();
    }
  });

  /* ---------- scroll reveal ---------- */
  var revealItems = document.querySelectorAll('.reveal');
  if (reduced || !('IntersectionObserver' in window)) {
    revealItems.forEach(function (item) { item.classList.add('is-visible'); });
  } else {
    var revealObserver = new IntersectionObserver(function (entries) {
      entries.forEach(function (entry) {
        if (entry.isIntersecting) {
          entry.target.classList.add('is-visible');
          revealObserver.unobserve(entry.target);
        }
      });
    }, { threshold: 0.12, rootMargin: '0px 0px -35px 0px' });
    revealItems.forEach(function (item) { revealObserver.observe(item); });
  }

  /* ---------- hero bite animation ---------- */
  var heroStage = document.querySelector('.hero-scroll-stage');
  var heroArt = document.getElementById('hero-bite-animation');
  var replay = document.querySelector('.bite-replay');
  var heroAnim = null;
  var ticking = false;

  function scrubHero() {
    ticking = false;
    if (!heroAnim || !heroStage) return;
    var span = Math.max(1, heroStage.offsetHeight - window.innerHeight);
    var progress = Math.min(1, Math.max(0, -heroStage.getBoundingClientRect().top / span));
    heroAnim.goToAndStop(progress * Math.max(0, heroAnim.totalFrames - 1), true);
  }

  function requestScrub() {
    if (ticking) return;
    ticking = true;
    window.requestAnimationFrame(scrubHero);
  }

  if (heroArt && window.lottie) {
    heroAnim = window.lottie.loadAnimation({
      container: heroArt,
      renderer: 'svg',
      loop: false,
      autoplay: false,
      path: 'assets/animations/ollivere-trex-bite.json',
      rendererSettings: { preserveAspectRatio: 'xMidYMid meet' }
    });

    heroAnim.addEventListener('DOMLoaded', function () {
      if (reduced) {
        heroAnim.goToAndStop(0, true);
        return;
      }
      if (replay) replay.disabled = false;
      scrubHero();
      window.addEventListener('scroll', requestScrub, { passive: true });
      window.addEventListener('resize', requestScrub);
      window.addEventListener('load', requestScrub);
    });
  }

  if (replay && heroAnim) {
    replay.addEventListener('click', function () {
      if (reduced) return;
      heroAnim.playSegments([0, 60], true);
    });
  }

  /* ---------- footer dinosaur ---------- */
  var dinoCanvas = document.querySelector('.footer-dino-canvas');
  var dinoZone = document.querySelector('.footer-cta-zone');
  var dinoButton = document.querySelector('.footer-contact-button');
  var dinoAnim = null;
  var excited = false;

  function setSpeed(fast) {
    excited = fast;
    if (!dinoAnim) return;
    dinoAnim.setSpeed(fast ? 1.45 : 0.55);
  }

  if (dinoCanvas && window.lottie) {
    dinoAnim = window.lottie.loadAnimation({
      container: dinoCanvas,
      renderer: 'svg',
      loop: !reduced,
      autoplay: !reduced,
      path: 'assets/animations/wagging-rex-2.json',
      rendererSettings: { preserveAspectRatio: 'xMidYMid meet' }
    });

    dinoAnim.addEventListener('DOMLoaded', function () {
      if (reduced) {
        dinoAnim.goToAndStop(0, true);
      } else {
        dinoAnim.setSpeed(excited ? 1.45 : 0.55);
      }
    });
  }

  if (dinoButton) {
    var wrapper = document.querySelector('.footer-dino-wrapper');
    function excite(on) {
      setSpeed(on);
      if (wrapper) wrapper.classList.toggle('is-excited', on);
    }
    dinoButton.addEventListener('pointerenter', function () { excite(true); });
    dinoButton.addEventListener('pointerleave', function () { excite(false); });
    dinoButton.addEventListener('focus', function () { excite(true); });
    dinoButton.addEventListener('blur', function () { excite(false); });
  }

  if (dinoZone) {
    var clamp = function (value) { return Math.max(-1, Math.min(1, value)); };
    dinoZone.addEventListener('pointermove', function (event) {
      if (reduced) return;
      var rect = dinoZone.getBoundingClientRect();
      if (!rect.width || !rect.height) return;
      var x = clamp(((event.clientX - rect.left) / rect.width - 0.5) * 2) * 5;
      var y = clamp(((event.clientY - rect.top) / rect.height - 0.5) * 2) * 4;
      dinoZone.style.setProperty('--pupil-x', x.toFixed(2) + 'px');
      dinoZone.style.setProperty('--pupil-y', y.toFixed(2) + 'px');
    });
    dinoZone.addEventListener('pointerleave', function () {
      dinoZone.style.setProperty('--pupil-x', '0px');
      dinoZone.style.setProperty('--pupil-y', '0px');
    });
  }

  /* ---------- reading progress ---------- */
  var progressBar = document.querySelector('.read-progress span');
  if (progressBar) {
    var updateProgress = function () {
      var max = document.documentElement.scrollHeight - window.innerHeight;
      var ratio = max > 0 ? Math.min(1, Math.max(0, window.scrollY / max)) : 0;
      progressBar.style.transform = 'scaleX(' + ratio.toFixed(4) + ')';
    };
    updateProgress();
    window.addEventListener('scroll', updateProgress, { passive: true });
    window.addEventListener('resize', updateProgress);
  }

  /* ---------- toast ---------- */
  var toast = document.createElement('div');
  toast.className = 'toast';
  toast.setAttribute('role', 'status');
  toast.setAttribute('aria-live', 'polite');
  document.body.appendChild(toast);
  var toastTimer = null;
  function showToast(message) {
    toast.textContent = message;
    toast.classList.add('is-open');
    window.clearTimeout(toastTimer);
    toastTimer = window.setTimeout(function () { toast.classList.remove('is-open'); }, 2200);
  }

  /* ---------- copy email ---------- */
  var copyButton = document.querySelector('.copy-email');
  if (copyButton) {
    copyButton.addEventListener('click', function () {
      var email = copyButton.getAttribute('data-copy') || '';
      var done = function () {
        showToast('Email copied: ' + email);
        copyButton.textContent = 'Copied';
        window.setTimeout(function () { copyButton.textContent = 'Copy email'; }, 2200);
      };
      if (navigator.clipboard && navigator.clipboard.writeText) {
        navigator.clipboard.writeText(email).then(done, fallback);
      } else {
        fallback();
      }
      function fallback() {
        var field = document.createElement('textarea');
        field.value = email;
        field.setAttribute('readonly', '');
        field.style.position = 'fixed';
        field.style.opacity = '0';
        document.body.appendChild(field);
        field.select();
        try { document.execCommand('copy'); } catch (error) { /* ignore */ }
        document.body.removeChild(field);
        done();
      }
    });
  }

  /* ---------- image fallback ---------- */
  document.querySelectorAll('.proof-image-frame img, .credential-image img').forEach(function (img) {
    function mark() {
      var frame = img.closest('.proof-image-frame, .credential-image');
      if (frame) frame.classList.add('is-missing');
    }
    img.addEventListener('error', mark);
    if (img.complete && img.naturalWidth === 0 && img.loading !== 'lazy') mark();
  });

  /* ---------- proof lightbox ---------- */
  var proofLinks = Array.prototype.slice.call(document.querySelectorAll('.proof-full-image'));

  if (proofLinks.length) {
    var lightbox = document.createElement('div');
    lightbox.className = 'lightbox';
    lightbox.hidden = true;
    lightbox.setAttribute('role', 'dialog');
    lightbox.setAttribute('aria-modal', 'true');
    lightbox.setAttribute('aria-label', 'Proof of experience image viewer');
    lightbox.innerHTML = '<div class="lightbox-bar"><span class="lightbox-count"></span>' +
      '<button class="lightbox-close" type="button">Close</button></div>' +
      '<figure class="lightbox-figure"><img alt=""></figure>' +
      '<div><p class="lightbox-caption"></p><div class="lightbox-nav">' +
      '<button type="button" data-step="-1">Previous</button>' +
      '<button type="button" data-step="1">Next</button></div></div>';
    document.body.appendChild(lightbox);

    var lightboxImage = lightbox.querySelector('img');
    var lightboxCaption = lightbox.querySelector('.lightbox-caption');
    var lightboxCount = lightbox.querySelector('.lightbox-count');
    var prevButton = lightbox.querySelector('[data-step="-1"]');
    var nextButton = lightbox.querySelector('[data-step="1"]');
    var current = 0;
    var lastFocused = null;

    function cardTitle(index) {
      var card = proofLinks[index].closest('.proof-card');
      var heading = card && card.querySelector('h3');
      return heading ? heading.textContent : '';
    }

    lightboxImage.addEventListener('error', function () {
      lightboxCaption.textContent = 'Image not available right now';
    });

    function render() {
      var link = proofLinks[current];
      var img = link.querySelector('img');
      lightboxImage.src = link.getAttribute('href');
      lightboxImage.alt = img ? img.alt : cardTitle(current);
      lightboxCaption.textContent = cardTitle(current);
      lightboxCount.textContent = String(current + 1).padStart(2, '0') + ' / ' + String(proofLinks.length).padStart(2, '0');
      prevButton.disabled = proofLinks.length < 2;
      nextButton.disabled = proofLinks.length < 2;
    }

    function openLightbox(index) {
      current = index;
      lastFocused = document.activeElement;
      render();
      lightbox.hidden = false;
      document.body.classList.add('has-lightbox');
      window.requestAnimationFrame(function () { lightbox.classList.add('is-open'); });
      lightbox.querySelector('.lightbox-close').focus({ preventScroll: true });
    }

    function closeLightbox() {
      lightbox.classList.remove('is-open');
      document.body.classList.remove('has-lightbox');
      window.setTimeout(function () { lightbox.hidden = true; }, 200);
      if (lastFocused && lastFocused.focus) lastFocused.focus({ preventScroll: true });
    }

    function step(delta) {
      if (proofLinks.length < 2) return;
      current = (current + delta + proofLinks.length) % proofLinks.length;
      render();
    }

    proofLinks.forEach(function (link, index) {
      link.addEventListener('click', function (event) {
        event.preventDefault();
        openLightbox(index);
      });
    });

    lightbox.querySelector('.lightbox-close').addEventListener('click', closeLightbox);
    prevButton.addEventListener('click', function () { step(-1); });
    nextButton.addEventListener('click', function () { step(1); });
    lightbox.addEventListener('click', function (event) {
      if (event.target === lightbox || event.target.classList.contains('lightbox-figure')) closeLightbox();
    });

    document.addEventListener('keydown', function (event) {
      if (lightbox.hidden) return;
      if (event.key === 'Escape') closeLightbox();
      if (event.key === 'ArrowRight') step(1);
      if (event.key === 'ArrowLeft') step(-1);
    });
  }

  /* ---------- anchor focus for in-page links ---------- */
  document.addEventListener('click', function (event) {
    var link = event.target.closest('a[href^="#"]');
    if (!link) return;
    var id = link.getAttribute('href').slice(1);
    var target = document.getElementById(id);
    if (!target) return;
    if (id === 'home') target = document.querySelector('.hero-scroll-stage') || target;
    window.setTimeout(function () {
      target.focus({ preventScroll: true });
    }, 0);
  });
})();
