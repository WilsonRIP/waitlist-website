(function initWaitlist() {
  'use strict';

  /**
   * Config: customize submission behavior without changing the UI code
   * - mode: 'local' stores entries in localStorage
   * - mode: 'webhook' posts JSON to the configured URL
   */
  const config = {
    mode: 'local', // 'local' | 'webhook'
    webhookUrl: '', // set to your endpoint when using webhook mode
    brandName: 'Project',
    storageKey: 'waitlistWebsite:submissions',
    enableTilt: false,
    enableConfetti: false
  };

  const form = document.getElementById('waitlist-form');
  const inputName = document.getElementById('name');
  const inputEmail = document.getElementById('email');
  const honeypot = document.getElementById('company');
  const errorEl = document.getElementById('error');
  const successEl = document.getElementById('success');
  const btn = document.getElementById('submit-btn');
  const btnLabel = document.getElementById('btn-label');
  const btnSpinner = document.getElementById('btn-spinner');
  const confettiCanvas = document.getElementById('confetti-canvas');
  const card = document.querySelector('.card');

  if (!form) return;

  function setButtonLoading(loading) {
    if (loading) {
      btn.setAttribute('disabled', 'true');
      btnSpinner.classList.remove('hidden');
      btnLabel.textContent = 'Submitting';
    } else {
      btn.removeAttribute('disabled');
      btnSpinner.classList.add('hidden');
      btnLabel.textContent = 'Join waitlist';
    }
  }

  function showError(message) {
    if (!message) {
      errorEl.textContent = '';
      return;
    }
    errorEl.textContent = message;
  }

  function showSuccess() {
    successEl.classList.add('is-visible');
    if (config.enableConfetti) fireConfetti();
  }

  function isValidEmail(email) {
    const re = /[^\s@]+@[^\s@]+\.[^\s@]+/;
    return re.test(String(email).toLowerCase());
  }

  function saveLocal(payload) {
    try {
      const existingRaw = localStorage.getItem(config.storageKey);
      const existing = existingRaw ? JSON.parse(existingRaw) : [];
      existing.push({ ...payload, createdAt: new Date().toISOString() });
      localStorage.setItem(config.storageKey, JSON.stringify(existing));
      return { ok: true };
    } catch (e) {
      return { ok: false, error: 'Failed to save locally' };
    }
  }

  async function postWebhook(payload) {
    if (!config.webhookUrl) return { ok: false, error: 'No webhook configured' };
    try {
      const res = await fetch(config.webhookUrl, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(payload)
      });
      if (!res.ok) {
        const text = await res.text();
        return { ok: false, error: text || 'Request failed' };
      }
      return { ok: true };
    } catch (e) {
      return { ok: false, error: 'Network error' };
    }
  }

  async function submit(payload) {
    if (config.mode === 'webhook') return postWebhook(payload);
    return saveLocal(payload);
  }

  function track(eventName, data) {
    try {
      const key = 'waitlistWebsite:events';
      const eventsRaw = localStorage.getItem(key);
      const events = eventsRaw ? JSON.parse(eventsRaw) : [];
      events.push({ eventName, data, at: new Date().toISOString() });
      localStorage.setItem(key, JSON.stringify(events));
    } catch (_) {}
  }

  form.addEventListener('submit', async function (e) {
    e.preventDefault();
    showError('');

    const name = (inputName.value || '').trim();
    const email = (inputEmail.value || '').trim();
    const pot = (honeypot.value || '').trim();

    if (pot) {
      // Bot caught by honeypot
      return;
    }

    if (!email) {
      showError('Please enter your email.');
      inputEmail.focus();
      return;
    }
    if (!isValidEmail(email)) {
      showError('Enter a valid email address.');
      inputEmail.focus();
      return;
    }

    setButtonLoading(true);
    const payload = { name, email, brand: config.brandName, locale: navigator.language };

    const result = await submit(payload);
    setButtonLoading(false);

    if (!result.ok) {
      showError(result.error || 'Something went wrong. Please try again.');
      track('submission_failed', { reason: result.error || 'unknown' });
      return;
    }

    form.reset();
    showSuccess();
    track('submission_success', { email });
  });

  // 3D tilt on card (lightweight, no external deps)
  (function enableTilt() {
    if (!card || !config.enableTilt) return;
    let rect = null;
    function updateRect() { rect = card.getBoundingClientRect(); }
    updateRect();
    window.addEventListener('resize', updateRect);
    card.addEventListener('mousemove', function (ev) {
      if (!rect) return;
      const x = (ev.clientX - rect.left) / rect.width;
      const y = (ev.clientY - rect.top) / rect.height;
      const max = 10; // deg
      const rx = (0.5 - y) * max;
      const ry = (x - 0.5) * max;
      card.style.transform = `rotateX(${rx}deg) rotateY(${ry}deg)`;
    });
    card.addEventListener('mouseleave', function () {
      card.style.transform = 'rotateX(0deg) rotateY(0deg)';
    });
  })();

  // Minimal confetti
  function fireConfetti() {
    if (!confettiCanvas) return;
    const ctx = confettiCanvas.getContext('2d');
    const dpr = window.devicePixelRatio || 1;
    const resize = () => {
      confettiCanvas.width = confettiCanvas.clientWidth * dpr;
      confettiCanvas.height = confettiCanvas.clientHeight * dpr;
      ctx.scale(dpr, dpr);
    };
    resize();

    const colors = ['#7c3aed', '#a78bfa', '#6d28d9', '#22c55e', '#ef4444', '#f59e0b'];
    const pieces = [];
    const count = 80;
    for (let i = 0; i < count; i++) {
      pieces.push({
        x: Math.random() * confettiCanvas.clientWidth,
        y: -10 - Math.random() * 40,
        r: 4 + Math.random() * 6,
        rotation: Math.random() * Math.PI,
        vy: 2 + Math.random() * 2.5,
        vx: -1 + Math.random() * 2,
        color: colors[i % colors.length]
      });
    }

    let frame = 0;
    let raf = null;
    function draw() {
      frame++;
      ctx.clearRect(0, 0, confettiCanvas.clientWidth, confettiCanvas.clientHeight);
      pieces.forEach(p => {
        p.x += p.vx;
        p.y += p.vy;
        p.rotation += 0.05;
        ctx.save();
        ctx.translate(p.x, p.y);
        ctx.rotate(p.rotation);
        ctx.fillStyle = p.color;
        ctx.fillRect(-p.r * 0.5, -p.r * 0.5, p.r, p.r);
        ctx.restore();
      });
      if (frame < 180) {
        raf = requestAnimationFrame(draw);
      } else {
        cancelAnimationFrame(raf);
        ctx.clearRect(0, 0, confettiCanvas.clientWidth, confettiCanvas.clientHeight);
      }
    }
    draw();
  }
})();


