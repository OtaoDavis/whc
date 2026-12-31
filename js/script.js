document.addEventListener('DOMContentLoaded', () => {
  const purposeVideo = document.getElementById('purpose-video');
  if (purposeVideo) {
    const motionPreference = window.matchMedia('(prefers-reduced-motion: reduce)');
    const connection = navigator.connection;
    const conserveData = connection && (connection.saveData || /(^|-)2g$/.test(connection.effectiveType));
    let inView = false;
    let finished = false;

    const syncPurposeVideo = async () => {
      if (!inView || document.hidden || finished || motionPreference.matches || conserveData) {
        purposeVideo.pause();
        return;
      }
      if (!purposeVideo.getAttribute('src')) {
        purposeVideo.src = purposeVideo.dataset.videoSrc;
      }
      purposeVideo.muted = true;
      try {
        await purposeVideo.play();
        if (!inView || document.hidden || finished || motionPreference.matches) purposeVideo.pause();
      } catch {
        // Keep the poster visible when autoplay is unavailable.
      }
    };

    purposeVideo.addEventListener('error', () => {
      finished = true;
      purposeVideo.removeAttribute('src');
      purposeVideo.load();
    }, { once: true });
    motionPreference.addEventListener('change', () => { void syncPurposeVideo(); });
    document.addEventListener('visibilitychange', () => { void syncPurposeVideo(); });

    const observePurposeVideo = () => {
      if ('IntersectionObserver' in window) {
        const videoObserver = new IntersectionObserver((entries) => {
          inView = entries[0].isIntersecting;
          void syncPurposeVideo();
        }, { threshold: 0.15 });
        videoObserver.observe(purposeVideo);
      }
    };
    if (document.readyState === 'complete') observePurposeVideo();
    else window.addEventListener('load', observePurposeVideo, { once: true });
  }

  const calendarPicker = document.getElementById('calendar-picker');
  if (calendarPicker && typeof calendarPicker.showModal === 'function') {
    document.querySelectorAll('[data-calendar-open]').forEach((trigger) => {
      trigger.addEventListener('click', (event) => {
        event.preventDefault();
        calendarPicker.showModal();
      });
    });
    calendarPicker.addEventListener('click', (event) => {
      const bounds = calendarPicker.getBoundingClientRect();
      if (event.target === calendarPicker &&
          (event.clientX < bounds.left || event.clientX > bounds.right ||
           event.clientY < bounds.top || event.clientY > bounds.bottom)) {
        calendarPicker.close();
      }
    });
  }
  const revealItems = document.querySelectorAll('[data-reveal]');
  const reduceMotion = window.matchMedia('(prefers-reduced-motion: reduce)').matches;

  if (revealItems.length && !reduceMotion && 'IntersectionObserver' in window) {
    document.body.classList.add('reveal-ready');
    const revealObserver = new IntersectionObserver((entries, observer) => {
      entries.forEach((entry) => {
        if (entry.isIntersecting) {
          entry.target.classList.add('is-visible');
          observer.unobserve(entry.target);
        }
      });
    }, { threshold: 0.14, rootMargin: '0px 0px -8% 0px' });

    revealItems.forEach((item, index) => {
      if (item.classList.contains('experience-card')) {
        item.style.transitionDelay = `${(index % 4) * 90}ms`;
      }
      revealObserver.observe(item);
    });
  }

  const navbar = document.getElementById('navbar');
  const menuToggle = document.getElementById('menuToggle');
  const navLinks = document.getElementById('navLinks');

  const updateNavbar = () => {
    if (navbar) navbar.classList.toggle('scrolled', window.scrollY > 30);
  };

  updateNavbar();
  window.addEventListener('scroll', updateNavbar, { passive: true });

  if (menuToggle && navLinks) {
    menuToggle.addEventListener('click', () => {
      const isOpen = navLinks.classList.toggle('open');
      menuToggle.setAttribute('aria-expanded', String(isOpen));
    });

    navLinks.querySelectorAll('a').forEach((link) => {
      link.addEventListener('click', () => {
        navLinks.classList.remove('open');
        menuToggle.setAttribute('aria-expanded', 'false');
      });
    });
  }

  const countdownParts = {
    days: document.getElementById('cd-days'),
    hours: document.getElementById('cd-hours'),
    minutes: document.getElementById('cd-mins'),
    seconds: document.getElementById('cd-secs')
  };

  if (countdownParts.days) {
    const openingTime = new Date('2027-01-18T09:00:00+02:00').getTime();

    const updateCountdown = () => {
      const remaining = Math.max(0, openingTime - Date.now());
      countdownParts.days.textContent = String(Math.floor(remaining / 86400000));
      countdownParts.hours.textContent = String(Math.floor((remaining / 3600000) % 24)).padStart(2, '0');
      countdownParts.minutes.textContent = String(Math.floor((remaining / 60000) % 60)).padStart(2, '0');
      countdownParts.seconds.textContent = String(Math.floor((remaining / 1000) % 60)).padStart(2, '0');
    };

    updateCountdown();
    window.setInterval(updateCountdown, 1000);
  }

  const speakerTrack = document.getElementById('speakerTrack');
  const speakerPrev = document.getElementById('speakerPrev');
  const speakerNext = document.getElementById('speakerNext');

  if (speakerTrack && speakerPrev && speakerNext) {
    const moveSpeakers = (direction) => {
      const firstCard = speakerTrack.querySelector('.speaker-card');
      const distance = firstCard ? firstCard.getBoundingClientRect().width + 18 : 300;
      speakerTrack.scrollBy({ left: distance * direction, behavior: 'smooth' });
    };

    speakerPrev.addEventListener('click', () => moveSpeakers(-1));
    speakerNext.addEventListener('click', () => moveSpeakers(1));
  }

  if (speakerTrack) {
    const speakerNames = [...speakerTrack.querySelectorAll('.speaker-info h3')];
    let nameFitFrame;
    const fitSpeakerNames = () => {
      cancelAnimationFrame(nameFitFrame);
      nameFitFrame = requestAnimationFrame(() => {
        const baseSize = parseFloat(getComputedStyle(document.documentElement).fontSize) * 1.3;
        speakerTrack.style.setProperty('--speaker-name-size', `${baseSize}px`);
        const scale = speakerNames.reduce((smallest, heading) => {
          if (!heading.clientWidth) return smallest;
          return Math.min(smallest, (heading.clientWidth - 2) / heading.scrollWidth);
        }, 1);
        // Keep all names the same size, fitting the longest without truncation.
        speakerTrack.style.setProperty('--speaker-name-size', `${baseSize * scale}px`);
      });
    };
    fitSpeakerNames();
    if (document.fonts) document.fonts.ready.then(fitSpeakerNames);
    if ('ResizeObserver' in window) new ResizeObserver(fitSpeakerNames).observe(speakerTrack);
    else window.addEventListener('resize', fitSpeakerNames, { passive: true });
  }

  document.querySelectorAll('.speaker-photo[data-portrait]').forEach((photo) => {
    const image = new Image();
    image.addEventListener('load', () => {
      photo.style.backgroundImage = `url('${image.src}')`;
      photo.classList.add('has-portrait');
    });
    image.src = photo.dataset.portrait;
  });

  const interestForm = document.getElementById('interestForm');
  const formFeedback = document.getElementById('formFeedback');

  if (interestForm && formFeedback) {
    interestForm.addEventListener('submit', (event) => {
      event.preventDefault();
      const name = document.getElementById('regName').value.trim();
      formFeedback.textContent = `Thank you, ${name}. You're on the WHC 2027 priority list.`;
      interestForm.reset();
    });
  }
});
