/**
 * CHÂTEAU DE L'ÉCLIPSE - Luxury Wine Landing Page Javascript
 */

document.addEventListener('DOMContentLoaded', () => {
  initNavbarScroll();
  initMobileMenu();
  initBackgroundMusic();
  initCountdown();
  initReviewsSlider();
  initScrollSpy();
  initScrollReveal();
  initContactForm();
  initPurchaseClicks();
});

/**
 * 1. NAVBAR SCROLL EFFECT
 */
function initNavbarScroll() {
  const header = document.getElementById('header');
  
  const handleScroll = () => {
    if (window.scrollY > 50) {
      header.classList.add('scrolled');
    } else {
      header.classList.remove('scrolled');
    }
  };

  window.addEventListener('scroll', handleScroll);
  // Trigger once in case page loads scrolled down
  handleScroll();
}

/**
 * 2. MOBILE MENU DRAWER
 */
function initMobileMenu() {
  const hamburger = document.getElementById('hamburger');
  const navLinks = document.getElementById('nav-links');
  const links = navLinks.querySelectorAll('a');

  const toggleMenu = () => {
    hamburger.classList.toggle('open');
    navLinks.classList.toggle('open');
    // Lock body scroll if menu is open
    document.body.style.overflow = navLinks.classList.contains('open') ? 'hidden' : '';
  };

  hamburger.addEventListener('click', toggleMenu);

  // Close menu when links are clicked
  links.forEach(link => {
    link.addEventListener('click', () => {
      if (navLinks.classList.contains('open')) {
        toggleMenu();
      }
    });
  });
}

/**
 * 3. BACKGROUND MUSIC PLAYER WITH SOFT FADE
 */
function initBackgroundMusic() {
  const musicBtn = document.getElementById('music-btn');
  const audio = document.getElementById('bg-audio');
  const volumeWaves = musicBtn.querySelector('.volume-waves');
  
  // Lower initial volume
  audio.volume = 0;
  let isPlaying = false;
  let fadeInterval = null;

  const fadeAudio = (targetVolume, duration = 1500) => {
    clearInterval(fadeInterval);
    const steps = 30;
    const stepVolume = (targetVolume - audio.volume) / steps;
    const stepTime = duration / steps;
    let count = 0;

    fadeInterval = setInterval(() => {
      audio.volume = Math.max(0, Math.min(1, audio.volume + stepVolume));
      count++;
      if (count >= steps) {
        audio.volume = targetVolume;
        clearInterval(fadeInterval);
        if (targetVolume === 0) {
          audio.pause();
        }
      }
    }, stepTime);
  };

  const playMusic = () => {
    audio.play().then(() => {
      isPlaying = true;
      musicBtn.classList.add('playing');
      if (volumeWaves) volumeWaves.style.display = 'block';
      fadeAudio(0.25); // Target volume 25% (subtle background)
    }).catch(err => {
      console.warn("Autoplay blocked by browser policy. Interaction required.", err);
    });
  };

  const pauseMusic = () => {
    isPlaying = false;
    musicBtn.classList.remove('playing');
    if (volumeWaves) volumeWaves.style.display = 'none';
    fadeAudio(0);
  };

  musicBtn.addEventListener('click', () => {
    if (isPlaying) {
      pauseMusic();
    } else {
      playMusic();
    }
  });

  // Optional: Auto-start audio on first user scroll or click (if allowed by browser)
  const autoPlayOnInteraction = () => {
    if (!isPlaying) {
      // Don't auto-play immediately as it can be intrusive, but allow easy starting
      // Removing listeners once interaction occurs
      document.removeEventListener('click', autoPlayOnInteraction);
      document.removeEventListener('scroll', autoPlayOnInteraction);
    }
  };

  document.addEventListener('click', autoPlayOnInteraction);
  document.addEventListener('scroll', autoPlayOnInteraction);
}

/**
 * 4. SPECIAL OFFER COUNTDOWN (PERSISTENT 7-DAY TIMER)
 */
function initCountdown() {
  const countdownEl = document.getElementById('countdown');
  const daysEl = document.getElementById('days');
  const hoursEl = document.getElementById('hours');
  const minutesEl = document.getElementById('minutes');
  const secondsEl = document.getElementById('seconds');

  if (!countdownEl) return;

  // Store target date in localStorage so the countdown is persistent and consistent for each user
  let targetDateString = localStorage.getItem('luxury_wine_countdown_target');
  let targetDate;

  if (targetDateString) {
    targetDate = new Date(targetDateString);
  } else {
    // 7 Days from now
    targetDate = new Date();
    targetDate.setDate(targetDate.getDate() + 7);
    localStorage.setItem('luxury_wine_countdown_target', targetDate.toISOString());
  }

  // If the target date has already passed, reset it to another 7 days
  if (targetDate - new Date() < 0) {
    targetDate = new Date();
    targetDate.setDate(targetDate.getDate() + 7);
    localStorage.setItem('luxury_wine_countdown_target', targetDate.toISOString());
  }

  function updateTimer() {
    const now = new Date();
    const difference = targetDate - now;

    if (difference <= 0) {
      clearInterval(timerInterval);
      daysEl.textContent = '00';
      hoursEl.textContent = '00';
      minutesEl.textContent = '00';
      secondsEl.textContent = '00';
      return;
    }

    const d = Math.floor(difference / (1000 * 60 * 60 * 24));
    const h = Math.floor((difference % (1000 * 60 * 60 * 24)) / (1000 * 60 * 60));
    const m = Math.floor((difference % (1000 * 60 * 60)) / (1000 * 60));
    const s = Math.floor((difference % (1000 * 60)) / 1000);

    daysEl.textContent = String(d).padStart(2, '0');
    hoursEl.textContent = String(h).padStart(2, '0');
    minutesEl.textContent = String(m).padStart(2, '0');
    secondsEl.textContent = String(s).padStart(2, '0');
  }

  updateTimer(); // run once immediately
  const timerInterval = setInterval(updateTimer, 1000);
}

/**
 * 5. CONNOISSEUR TESTIMONIALS SLIDER
 */
function initReviewsSlider() {
  const wrapper = document.getElementById('reviews-wrapper');
  const slides = document.querySelectorAll('.review-slide');
  const prevBtn = document.getElementById('prev-slide');
  const nextBtn = document.getElementById('next-slide');
  const dotsContainer = document.getElementById('slider-dots');

  if (!wrapper || slides.length === 0) return;

  let currentIndex = 0;
  let autoSlideTimer = null;
  const autoSlideDelay = 6000;

  // Create indicator dots dynamically
  slides.forEach((_, idx) => {
    const dot = document.createElement('div');
    dot.classList.add('slider-dot');
    if (idx === 0) dot.classList.add('active');
    dot.addEventListener('click', () => {
      goToSlide(idx);
      resetAutoSlide();
    });
    dotsContainer.appendChild(dot);
  });

  const dots = dotsContainer.querySelectorAll('.slider-dot');

  function updateSlider() {
    wrapper.style.transform = `translateX(-${currentIndex * 100}%)`;
    
    // Update active dot
    dots.forEach((dot, idx) => {
      dot.classList.toggle('active', idx === currentIndex);
    });
  }

  function goToSlide(index) {
    currentIndex = index;
    updateSlider();
  }

  function nextSlide() {
    currentIndex = (currentIndex + 1) % slides.length;
    updateSlider();
  }

  function prevSlide() {
    currentIndex = (currentIndex - 1 + slides.length) % slides.length;
    updateSlider();
  }

  nextBtn.addEventListener('click', () => {
    nextSlide();
    resetAutoSlide();
  });

  prevBtn.addEventListener('click', () => {
    prevSlide();
    resetAutoSlide();
  });

  // Auto-cycling testimonials
  function startAutoSlide() {
    autoSlideTimer = setInterval(nextSlide, autoSlideDelay);
  }

  function resetAutoSlide() {
    clearInterval(autoSlideTimer);
    startAutoSlide();
  }

  // Pause on hover
  const container = document.querySelector('.reviews-container');
  container.addEventListener('mouseenter', () => clearInterval(autoSlideTimer));
  container.addEventListener('mouseleave', startAutoSlide);

  // Initialize
  startAutoSlide();
}

/**
 * 6. SCROLL SPY (ACTIVE LINK ON SCROLL)
 */
function initScrollSpy() {
  const sections = document.querySelectorAll('section, header');
  const navItems = document.querySelectorAll('.nav-links a');

  window.addEventListener('scroll', () => {
    let current = '';

    sections.forEach(section => {
      const sectionTop = section.offsetTop;
      const sectionHeight = section.clientHeight;
      // Triggers slightly before reaching the section
      if (window.scrollY >= (sectionTop - 120)) {
        current = section.getAttribute('id');
      }
    });

    navItems.forEach(item => {
      item.classList.remove('active');
      if (item.getAttribute('href') === `#${current}`) {
        item.classList.add('active');
      }
    });
  });
}

/**
 * 7. INTERSECTION OBSERVER FOR FADE-IN SCROLL REVEALS
 */
function initScrollReveal() {
  const revealElements = document.querySelectorAll('.reveal');

  const observerOptions = {
    root: null, // viewport
    threshold: 0.1, // trigger when 10% visible
    rootMargin: '0px 0px -50px 0px' // offset bottom
  };

  const observer = new IntersectionObserver((entries, observer) => {
    entries.forEach(entry => {
      if (entry.isIntersecting) {
        entry.target.classList.add('active');
        // Once visible, no need to observe anymore
        observer.unobserve(entry.target);
      }
    });
  }, observerOptions);

  revealElements.forEach(el => observer.observe(el));
}

/**
 * 8. CONTACT FORM VALIDATION & SUBMISSION
 */
function initContactForm() {
  const form = document.getElementById('contact-form');
  const messageContainer = document.getElementById('form-message-container');

  if (!form) return;

  form.addEventListener('submit', (e) => {
    e.preventDefault();

    const name = document.getElementById('form-name').value.trim();
    const email = document.getElementById('form-email').value.trim();
    const msg = document.getElementById('form-message').value.trim();

    if (!name || !email || !msg) {
      alert('Please fill out all fields.');
      return;
    }

    // Success response styling (simulated async submit)
    const submitBtn = form.querySelector('button[type="submit"]');
    const originalText = submitBtn.textContent;
    submitBtn.disabled = true;
    submitBtn.textContent = 'Sending Request...';

    setTimeout(() => {
      submitBtn.textContent = originalText;
      submitBtn.disabled = false;
      messageContainer.classList.add('success');
      form.reset();

      // Clear toast after 6 seconds
      setTimeout(() => {
        messageContainer.classList.remove('success');
      }, 6000);
    }, 1500);
  });
}

/**
 * 9. BUY NOW INTERACTIVE CLICKS
 */
function initPurchaseClicks() {
  const buttons = document.querySelectorAll('.buy-now-btn');
  
  buttons.forEach(btn => {
    btn.addEventListener('click', (e) => {
      const card = e.target.closest('.collection-card');
      let productName = 'Limited Edition Reserve';
      
      if (card) {
        productName = card.querySelector('.wine-name').textContent;
      }
      
      // Luxury Alert Dialog
      showAllocationNotice(productName);
    });
  });
}

function showAllocationNotice(wineName) {
  // Creating a premium, glassmorphic temporary alert notice
  const alertOverlay = document.createElement('div');
  alertOverlay.style.position = 'fixed';
  alertOverlay.style.top = '0';
  alertOverlay.style.left = '0';
  alertOverlay.style.width = '100vw';
  alertOverlay.style.height = '100vh';
  alertOverlay.style.background = 'rgba(0,0,0,0.85)';
  alertOverlay.style.display = 'flex';
  alertOverlay.style.justifyContent = 'center';
  alertOverlay.style.alignItems = 'center';
  alertOverlay.style.zIndex = '9999';
  alertOverlay.style.opacity = '0';
  alertOverlay.style.transition = 'opacity 0.4s ease';

  const alertBox = document.createElement('div');
  alertBox.style.background = 'rgba(15, 15, 15, 0.95)';
  alertBox.style.backdropFilter = 'blur(15px)';
  alertBox.style.border = '1px solid rgba(212, 175, 55, 0.3)';
  alertBox.style.borderRadius = '4px';
  alertBox.style.padding = '3rem 2.5rem';
  alertBox.style.maxWidth = '450px';
  alertBox.style.width = '90%';
  alertBox.style.textAlign = 'center';
  alertBox.style.boxShadow = '0 20px 50px rgba(0,0,0,0.8), 0 0 30px rgba(88,17,26,0.3)';
  alertBox.style.transform = 'scale(0.9)';
  alertBox.style.transition = 'transform 0.4s cubic-bezier(0.25, 0.8, 0.25, 1)';

  alertBox.innerHTML = `
    <span style="font-family: 'Playfair Display', serif; font-size: 1.8rem; color: #D4AF37; display: block; margin-bottom: 1.5rem;">Allocation Requested</span>
    <p style="font-family: 'Montserrat', sans-serif; font-size: 0.95rem; color: #A0A0A0; margin-bottom: 2rem; line-height: 1.6; font-weight: 300;">
      A request for one bottle of <strong style="color: #F5F5F7;">${wineName}</strong> has been registered under your current session. Our cellar master will review cellars inventory to verify stock.
    </p>
    <button id="alert-close" class="btn btn-primary" style="padding: 0.75rem 2rem; font-size: 0.8rem;">Acknowledge</button>
  `;

  alertOverlay.appendChild(alertBox);
  document.body.appendChild(alertOverlay);

  // Trigger animation next tick
  setTimeout(() => {
    alertOverlay.style.opacity = '1';
    alertBox.style.transform = 'scale(1)';
  }, 10);

  const closeAlert = () => {
    alertOverlay.style.opacity = '0';
    alertBox.style.transform = 'scale(0.9)';
    setTimeout(() => {
      alertOverlay.remove();
    }, 400);
  };

  alertBox.querySelector('#alert-close').addEventListener('click', closeAlert);
  alertOverlay.addEventListener('click', (e) => {
    if (e.target === alertOverlay) closeAlert();
  });
}
