/* Amara Osei portfolio interactions — no external dependencies. */
(() => {
  'use strict';

  const reduceMotion = window.matchMedia && window.matchMedia('(prefers-reduced-motion: reduce)').matches;

  const formatTime = (seconds) => {
    if (!Number.isFinite(seconds) || seconds < 0) return '0:00';
    const minutes = Math.floor(seconds / 60);
    const remainder = Math.floor(seconds % 60).toString().padStart(2, '0');
    return `${minutes}:${remainder}`;
  };

  // Create decorative and player waveforms from lightweight DOM bars.
  const buildWaveforms = () => {
    document.querySelectorAll('.waveform').forEach((waveform, waveformIndex) => {
      if (waveform.children.length) return;
      const player = waveform.closest('[data-wave-count]');
      const count = Number(waveform.dataset.waveCount || (player && player.dataset.waveCount) || 24);
      const fragment = document.createDocumentFragment();
      for (let index = 0; index < count; index += 1) {
        const bar = document.createElement('i');
        bar.className = 'waveform__bar';
        // A deterministic sine pattern feels designed rather than random each refresh.
        const amplitude = 18 + Math.abs(Math.sin((index + 1) * 1.71 + waveformIndex * 2.3)) * 68;
        bar.style.setProperty('--bar-height', `${Math.round(amplitude)}%`);
        bar.style.setProperty('--delay', `${(index % 11) * -0.071}s`);
        fragment.appendChild(bar);
      }
      waveform.appendChild(fragment);
    });
  };

  const setupNavigation = () => {
    const header = document.querySelector('[data-header]');
    const menuButton = document.querySelector('[data-menu-toggle]');
    const navPanel = document.querySelector('[data-nav-panel]');
    const navLinks = Array.from(document.querySelectorAll('.nav-link'));

    const setHeaderState = () => {
      header.classList.toggle('is-scrolled', window.scrollY > 22);
    };

    setHeaderState();
    window.addEventListener('scroll', setHeaderState, { passive: true });

    const closeMenu = () => {
      if (!menuButton || !navPanel) return;
      menuButton.setAttribute('aria-expanded', 'false');
      menuButton.setAttribute('aria-label', 'Open navigation menu');
      navPanel.classList.remove('is-open');
      document.body.classList.remove('menu-open');
    };

    if (menuButton && navPanel) {
      menuButton.addEventListener('click', () => {
        const willOpen = menuButton.getAttribute('aria-expanded') !== 'true';
        menuButton.setAttribute('aria-expanded', String(willOpen));
        menuButton.setAttribute('aria-label', willOpen ? 'Close navigation menu' : 'Open navigation menu');
        navPanel.classList.toggle('is-open', willOpen);
        document.body.classList.toggle('menu-open', willOpen);
      });

      navLinks.forEach((link) => link.addEventListener('click', closeMenu));
      document.addEventListener('keydown', (event) => {
        if (event.key === 'Escape') closeMenu();
      });
    }

    if ('IntersectionObserver' in window) {
      const sections = navLinks
        .map((link) => document.querySelector(link.getAttribute('href')))
        .filter(Boolean);
      const activateSection = (entries) => {
        const visible = entries
          .filter((entry) => entry.isIntersecting)
          .sort((a, b) => b.intersectionRatio - a.intersectionRatio)[0];
        if (!visible) return;
        navLinks.forEach((link) => {
          link.classList.toggle('active', link.getAttribute('href') === `#${visible.target.id}`);
        });
      };
      const sectionObserver = new IntersectionObserver(activateSection, {
        rootMargin: '-28% 0px -58% 0px',
        threshold: [0.01, 0.2, 0.45]
      });
      sections.forEach((section) => sectionObserver.observe(section));
    }
  };

  const setupReveals = () => {
    const revealItems = Array.from(document.querySelectorAll('.reveal-up, .reveal-left, .reveal-right, .reveal-scale'));
    if (reduceMotion || !('IntersectionObserver' in window)) {
      revealItems.forEach((item) => item.classList.add('is-revealed'));
      return;
    }

    const observer = new IntersectionObserver((entries, currentObserver) => {
      entries.forEach((entry) => {
        if (entry.isIntersecting) {
          entry.target.classList.add('is-revealed');
          currentObserver.unobserve(entry.target);
        }
      });
    }, { threshold: 0.11, rootMargin: '0px 0px -45px 0px' });

    revealItems.forEach((item) => observer.observe(item));
  };

  const setupCounters = () => {
    const statContainer = document.querySelector('.stats');
    if (!statContainer) return;
    const counters = Array.from(statContainer.querySelectorAll('[data-count]'));
    let hasRun = false;

    const runCounters = () => {
      if (hasRun) return;
      hasRun = true;
      counters.forEach((counter) => {
        const target = Number(counter.dataset.count || 0);
        const suffix = counter.dataset.suffix || '';
        if (reduceMotion) {
          counter.textContent = `${target}${suffix}`;
          return;
        }
        const startedAt = performance.now();
        const duration = 1450;
        const tick = (now) => {
          const elapsed = Math.min((now - startedAt) / duration, 1);
          const eased = 1 - Math.pow(1 - elapsed, 4);
          const value = Math.round(target * eased);
          counter.textContent = `${value}${suffix}`;
          if (elapsed < 1) requestAnimationFrame(tick);
        };
        requestAnimationFrame(tick);
      });
    };

    if (!('IntersectionObserver' in window)) {
      runCounters();
      return;
    }
    const observer = new IntersectionObserver((entries) => {
      if (entries.some((entry) => entry.isIntersecting)) {
        runCounters();
        observer.disconnect();
      }
    }, { threshold: 0.34 });
    observer.observe(statContainer);
  };

  const setupAudioPlayers = () => {
    const playerCards = Array.from(document.querySelectorAll('[data-player]'));
    if (!playerCards.length) return;

    const pauseOtherPlayers = (currentAudio) => {
      playerCards.forEach((card) => {
        const audio = card.querySelector('[data-audio]');
        if (audio && audio !== currentAudio && !audio.paused) audio.pause();
      });
    };

    const startPlayback = (card) => {
      const audio = card.querySelector('[data-audio]');
      const status = card.querySelector('[data-audio-status]');
      if (!audio) return;
      pauseOtherPlayers(audio);
      const playAttempt = audio.play();
      if (playAttempt && typeof playAttempt.catch === 'function') {
        playAttempt.catch(() => {
          if (status) status.textContent = 'Tap play to listen';
        });
      }
    };

    playerCards.forEach((card) => {
      const audio = card.querySelector('[data-audio]');
      const button = card.querySelector('[data-audio-toggle]');
      const scrubber = card.querySelector('[data-audio-scrubber]');
      const current = card.querySelector('[data-current]');
      const duration = card.querySelector('[data-duration]');
      const status = card.querySelector('[data-audio-status]');
      const waveformBars = Array.from(card.querySelectorAll('.sample-waveform .waveform__bar'));
      if (!audio || !button || !scrubber) return;

      const updateWaveform = (progress) => {
        const playedBars = Math.round((progress / 100) * waveformBars.length);
        waveformBars.forEach((bar, index) => bar.classList.toggle('is-played', index < playedBars));
      };

      const updateUI = () => {
        const total = Number.isFinite(audio.duration) ? audio.duration : 0;
        const percentage = total ? Math.min((audio.currentTime / total) * 100, 100) : 0;
        scrubber.value = percentage;
        scrubber.style.setProperty('--progress', `${percentage}%`);
        if (current) current.textContent = formatTime(audio.currentTime);
        if (duration) duration.textContent = formatTime(total);
        updateWaveform(percentage);
      };

      const resetStatusForPause = () => {
        if (!audio.ended && status) status.textContent = audio.currentTime ? `Paused · ${formatTime(audio.currentTime)}` : 'Placeholder audition';
      };

      button.addEventListener('click', () => {
        if (audio.paused) startPlayback(card);
        else audio.pause();
      });

      scrubber.addEventListener('input', () => {
        if (!Number.isFinite(audio.duration)) return;
        audio.currentTime = (Number(scrubber.value) / 100) * audio.duration;
        updateUI();
      });

      audio.addEventListener('loadedmetadata', updateUI);
      audio.addEventListener('durationchange', updateUI);
      audio.addEventListener('timeupdate', updateUI);
      audio.addEventListener('play', () => {
        pauseOtherPlayers(audio);
        card.classList.add('is-playing');
        if (status) status.textContent = 'Now playing';
      });
      audio.addEventListener('pause', () => {
        card.classList.remove('is-playing');
        resetStatusForPause();
      });
      audio.addEventListener('ended', () => {
        card.classList.remove('is-playing');
        if (status) status.textContent = 'Replay sample';
        updateUI();
      });
      audio.addEventListener('error', () => {
        card.classList.remove('is-playing');
        if (status) status.textContent = 'Audio unavailable';
      });

      // Set the visible duration shown in markup until metadata arrives.
      updateUI();
    });

    // Portfolio cards take a visitor to the corresponding player and start it from their click.
    document.querySelectorAll('[data-play-sample]').forEach((trigger) => {
      trigger.addEventListener('click', () => {
        const index = Number(trigger.dataset.playSample);
        const targetCard = playerCards[index];
        if (!targetCard) return;
        const audio = targetCard.querySelector('[data-audio]');
        targetCard.scrollIntoView({ behavior: reduceMotion ? 'auto' : 'smooth', block: 'center' });
        if (audio) startPlayback(targetCard);
      });
    });
  };

  const setupYear = () => {
    document.querySelectorAll('[data-year]').forEach((element) => {
      element.textContent = new Date().getFullYear();
    });
  };

  document.addEventListener('DOMContentLoaded', () => {
    buildWaveforms();
    setupNavigation();
    setupReveals();
    setupCounters();
    setupAudioPlayers();
    setupYear();
  });
})();
