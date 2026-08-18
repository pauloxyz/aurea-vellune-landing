const easings = {
  out: 'cubic-bezier(0.23, 1, 0.32, 1)',
};

document.addEventListener('DOMContentLoaded', () => {
  initHeroAnimations();
  initSplitReveals();
  initCursorAndMagnetic();
  initServicesInteractions();
  initScrollScrubbing();
});

// 1. Hero Animations
function initHeroAnimations() {
  const heroImg = document.querySelector('.hero-bg');
  if (heroImg) {
    heroImg.animate([
      { clipPath: 'inset(10% 10% 10% 10% round 20px)', filter: 'blur(10px)', transform: 'scale(1.1)' },
      { clipPath: 'inset(0 0 0 0 round 0px)', filter: 'blur(0px)', transform: 'scale(1)' }
    ], { duration: 1800, easing: easings.out, fill: 'forwards' });
  }
}

// 2. Split Text / General Reveals (WAAPI)
function initSplitReveals() {
  const observer = new IntersectionObserver((entries, obs) => {
    entries.forEach(entry => {
      if (entry.isIntersecting) {
        const el = entry.target;
        const delay = el.style.getPropertyValue('--stagger-delay') || (el.className.includes('delay-1') ? '150ms' : el.className.includes('delay-2') ? '300ms' : '0ms');
        
        el.animate([
          { opacity: 0, transform: 'translateY(40px)', filter: 'blur(4px)' },
          { opacity: 1, transform: 'translateY(0)', filter: 'blur(0px)' }
        ], {
          duration: 1000,
          delay: parseInt(delay) || 0,
          easing: easings.out,
          fill: 'forwards'
        });
        
        obs.unobserve(el);
      }
    });
  }, { threshold: 0.1, rootMargin: '0px 0px -10% 0px' });

  document.querySelectorAll('.split-reveal').forEach(el => observer.observe(el));
}

// 3. Cursor Magnético e Física (Lerp) - Somente Desktop
function initCursorAndMagnetic() {
  if (!window.matchMedia("(pointer: fine)").matches) return;

  const dot = document.querySelector('.cursor-dot');
  const lens = document.querySelector('.cursor-lens');
  if (!dot || !lens) return;

  let mouse = { x: window.innerWidth / 2, y: window.innerHeight / 2 };
  let dotPos = { x: mouse.x, y: mouse.y };
  let lensPos = { x: mouse.x, y: mouse.y };
  let activeElement = null;

  // Lerp function for smooth trailing
  const lerp = (start, end, amt) => (1 - amt) * start + amt * end;

  window.addEventListener('mousemove', e => {
    mouse.x = e.clientX;
    mouse.y = e.clientY;
  });

  // Expand Cursor on specific elements
  document.querySelectorAll('[data-cursor-expand="true"]').forEach(el => {
    el.addEventListener('mouseenter', () => lens.classList.add('active'));
    el.addEventListener('mouseleave', () => lens.classList.remove('active'));
  });

  // Magnetic Elements
  document.querySelectorAll('.magnetic').forEach(el => {
    el.addEventListener('mousemove', (e) => {
      const rect = el.getBoundingClientRect();
      const x = e.clientX - rect.left - rect.width / 2;
      const y = e.clientY - rect.top - rect.height / 2;
      
      const strength = el.getAttribute('data-strength') || 20;
      
      el.animate({
        transform: `translate(${x / rect.width * strength}px, ${y / rect.height * strength}px)`
      }, { duration: 400, easing: easings.out, fill: 'forwards' });
      
      // Magnetize cursor to center of button slightly
      activeElement = el;
    });

    el.addEventListener('mouseleave', () => {
      el.animate({ transform: `translate(0px, 0px)` }, { duration: 700, easing: easings.out, fill: 'forwards' });
      activeElement = null;
    });
  });

  // Render Loop for Cursor
  function render() {
    // Dot follows fast
    dotPos.x = lerp(dotPos.x, mouse.x, 0.2);
    dotPos.y = lerp(dotPos.y, mouse.y, 0.2);
    
    // Lens follows slower (or magnetizes to active element)
    if (activeElement) {
      const rect = activeElement.getBoundingClientRect();
      const targetX = rect.left + rect.width / 2;
      const targetY = rect.top + rect.height / 2;
      lensPos.x = lerp(lensPos.x, targetX, 0.1);
      lensPos.y = lerp(lensPos.y, targetY, 0.1);
    } else {
      lensPos.x = lerp(lensPos.x, mouse.x, 0.1);
      lensPos.y = lerp(lensPos.y, mouse.y, 0.1);
    }

    dot.style.transform = `translate(calc(${dotPos.x}px - 50%), calc(${dotPos.y}px - 50%))`;
    lens.style.transform = `translate(calc(${lensPos.x}px - 50%), calc(${lensPos.y}px - 50%))`;
    
    requestAnimationFrame(render);
  }
  requestAnimationFrame(render);
}

// 4. Focus Mode & 3D Tilt for Services - Somente Desktop
function initServicesInteractions() {
  if (!window.matchMedia("(pointer: fine)").matches) return;

  const list = document.getElementById('services-list');
  if (!list) return;

  // Dimming
  list.addEventListener('mouseenter', () => list.classList.add('dimmed'));
  list.addEventListener('mouseleave', () => list.classList.remove('dimmed'));

  // 3D Tilt & Follow Image
  const rows = document.querySelectorAll('.service-row');
  
  rows.forEach(row => {
    const hoverImg = row.querySelector('.tilt-element');
    if (!hoverImg) return;
    
    row.addEventListener('mousemove', (e) => {
      const rect = row.getBoundingClientRect();
      
      // For position follow (fixed to viewport cursor position)
      const x = e.clientX;
      const y = e.clientY;

      // For 3D Tilt (rotateX, rotateY)
      // Normalize mouse position from -1 to 1 based on the row
      const normX = (e.clientX - rect.left) / rect.width * 2 - 1; 
      const normY = (e.clientY - rect.top) / rect.height * 2 - 1;
      
      hoverImg.animate({
        left: `${x}px`,
        top: `${y}px`,
        transform: `translate(-50%, -50%) perspective(1000px) rotateX(${-normY * 15}deg) rotateY(${normX * 15}deg) scale(1)`
      }, { duration: 800, easing: easings.out, fill: 'forwards' });
    });
    
    row.addEventListener('mouseleave', () => {
      hoverImg.animate({
        transform: `translate(-50%, -50%) perspective(1000px) rotateX(0deg) rotateY(0deg) scale(0.9)`
      }, { duration: 600, easing: easings.out, fill: 'forwards' });
    });
  });
}

// 5. Scroll Scrubbing (Philosophy Text)
function initScrollScrubbing() {
  const scrubText = document.querySelector('[data-scrub]');
  if (!scrubText) return;

  // We use scroll event, but optimized with rAF
  let ticking = false;

  function updateScrub() {
    const rect = scrubText.getBoundingClientRect();
    const viewHeight = window.innerHeight;
    
    // Calculate how far the element has scrolled through the viewport
    // When top is at bottom of screen (100%), progress = 0
    // When bottom is at top of screen (0%), progress = 100
    
    const startOffset = viewHeight * 0.8; // Starts filling when 80% down the screen
    const endOffset = viewHeight * 0.3;   // Finishes filling when 30% down the screen
    
    // Map rect.top from startOffset to endOffset into 100% to 0% for background-position
    let progress = (rect.top - endOffset) / (startOffset - endOffset);
    progress = Math.max(0, Math.min(1, progress)); // Clamp between 0 and 1
    
    // Background position 100% means hidden (our linear gradient starts at 50%)
    // Background position 0% means fully revealed
    const bgPos = progress * 100;
    
    scrubText.style.backgroundPosition = `${bgPos}% 0`;
    ticking = false;
  }

  window.addEventListener('scroll', () => {
    if (!ticking) {
      requestAnimationFrame(updateScrub);
      ticking = true;
    }
  }, { passive: true });
  
  // Initial call
  updateScrub();
}
