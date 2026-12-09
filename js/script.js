document.addEventListener('DOMContentLoaded', () => {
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
    const openingTime = new Date('2027-01-27T09:00:00+02:00').getTime();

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
