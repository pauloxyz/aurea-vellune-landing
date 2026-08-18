const easings = {
  out: 'cubic-bezier(0.23, 1, 0.32, 1)',
};

document.addEventListener('DOMContentLoaded', () => {
  initSplitReveals();
  initSpotlight();
  initRippleEffect();
  initBackgroundReveal();
});

// 1. Reveal Animations
function initSplitReveals() {
  const observer = new IntersectionObserver((entries, obs) => {
    entries.forEach(entry => {
      if (entry.isIntersecting) {
        const el = entry.target;
        const delay = el.style.getPropertyValue('--stagger-delay') || 
                      (el.className.match(/delay-\d+/) ? el.className.match(/delay-(\d+)/)[1] * 100 + 'ms' : '0ms');
        
        el.animate([
          { opacity: 0, transform: 'translateY(20px)' },
          { opacity: 1, transform: 'translateY(0)' }
        ], {
          duration: 800,
          delay: parseInt(delay) || 0,
          easing: easings.out,
          fill: 'forwards'
        });
        
        obs.unobserve(el);
      }
    });
  }, { threshold: 0.1 });

  document.querySelectorAll('.split-reveal').forEach(el => observer.observe(el));
}

// 2. Spotlight Tracking
function initSpotlight() {
  const spotlight = document.getElementById('spotlight');
  if (!spotlight) return;

  window.addEventListener('pointermove', (e) => {
    const x = (e.clientX / window.innerWidth) * 100;
    const y = (e.clientY / window.innerHeight) * 100;
    
    spotlight.style.setProperty('--x', `${x}%`);
    spotlight.style.setProperty('--y', `${y}%`);
  });
}

// 3. Fluid Ripple (Touch/Click)
function initRippleEffect() {
  const links = document.querySelectorAll('.bio-link');
  
  links.forEach(link => {
    link.addEventListener('pointerdown', (e) => {
      const container = link.querySelector('.ripple-container');
      if (!container) return;
      
      const rect = link.getBoundingClientRect();
      const x = e.clientX - rect.left;
      const y = e.clientY - rect.top;
      
      const ripple = document.createElement('div');
      ripple.className = 'ripple';
      
      // Calculate size to cover the entire link
      const size = Math.max(rect.width, rect.height) * 2;
      ripple.style.width = `${size}px`;
      ripple.style.height = `${size}px`;
      ripple.style.left = `${x}px`;
      ripple.style.top = `${y}px`;
      
      container.appendChild(ripple);
      
      const anim = ripple.animate([
        { transform: 'translate(-50%, -50%) scale(0)', opacity: 1 },
        { transform: 'translate(-50%, -50%) scale(1)', opacity: 0 }
      ], {
        duration: 600,
        easing: 'ease-out'
      });
      
      anim.onfinish = () => {
        ripple.remove();
      };
    });
  });
}

// 4. Background Image Reveal on Hover/Press
function initBackgroundReveal() {
  const links = document.querySelectorAll('.bio-link');
  const bgContainer = document.getElementById('bg-reveal');
  let currentImg = '';

  links.forEach(link => {
    const bgUrl = link.getAttribute('data-bg');
    if (!bgUrl) return;

    // Preload image visually for instant display
    const img = new Image();
    img.src = bgUrl;

    const showBg = () => {
      if (currentImg !== bgUrl) {
        bgContainer.style.backgroundImage = `url(${bgUrl})`;
        currentImg = bgUrl;
      }
      bgContainer.style.opacity = '1';
    };

    const hideBg = () => {
      bgContainer.style.opacity = '0';
    };

    link.addEventListener('mouseenter', showBg);
    link.addEventListener('mouseleave', hideBg);
    
    // For mobile touch and hold
    link.addEventListener('touchstart', showBg, {passive: true});
    link.addEventListener('touchend', hideBg);
    link.addEventListener('touchcancel', hideBg);
  });
}
