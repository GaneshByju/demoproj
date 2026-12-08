(() => {
  const root = document.documentElement;
  const themeToggle = document.getElementById('theme-toggle');
  const video = document.getElementById('hero-video');
  const playToggle = document.getElementById('play-toggle');
  const muteToggle = document.getElementById('mute-toggle');
  const fallbackCanvas = document.getElementById('video-fallback');

  // --- Theme Toggle ---
  function syncThemeButton() {
    const isLight = root.getAttribute('data-theme') === 'light';
    themeToggle.setAttribute('aria-pressed', String(isLight));
  }

  syncThemeButton();

  themeToggle.addEventListener('click', () => {
    const current = root.getAttribute('data-theme');
    const next = current === 'dark' ? 'light' : 'dark';
    root.setAttribute('data-theme', next);
    localStorage.setItem('theme', next);
    syncThemeButton();
  });

  // --- Video Controls & Ambient Fallback ---
  let usingFallback = false;
  let fallbackPaused = false;
  let animFrameId = null;

  function startFallback() {
    if (usingFallback) return;
    usingFallback = true;
    video.style.display = 'none';
    muteToggle.style.display = 'none';

    const ctx = fallbackCanvas.getContext('2d');
    let t = 0;

    function resize() {
      const rect = fallbackCanvas.parentElement.getBoundingClientRect();
      fallbackCanvas.width = rect.width * window.devicePixelRatio;
      fallbackCanvas.height = rect.height * window.devicePixelRatio;
    }

    resize();
    window.addEventListener('resize', resize);

    function draw() {
      if (!fallbackPaused) {
        t += 0.008;
        const w = fallbackCanvas.width;
        const h = fallbackCanvas.height;
        const isDark = root.getAttribute('data-theme') !== 'light';

        ctx.fillStyle = isDark ? '#0c0c0f' : '#f2f2f5';
        ctx.fillRect(0, 0, w, h);

        // Subtle moving monochrome light orb
        const cx = w * (0.5 + 0.22 * Math.cos(t));
        const cy = h * (0.5 + 0.18 * Math.sin(t * 0.8));
        const radius = Math.max(w, h) * 0.45;

        const grad = ctx.createRadialGradient(cx, cy, 0, cx, cy, radius);
        if (isDark) {
          grad.addColorStop(0, 'rgba(255, 255, 255, 0.12)');
          grad.addColorStop(0.5, 'rgba(140, 140, 160, 0.05)');
          grad.addColorStop(1, 'rgba(9, 9, 11, 0)');
        } else {
          grad.addColorStop(0, 'rgba(17, 17, 20, 0.10)');
          grad.addColorStop(0.5, 'rgba(100, 100, 115, 0.04)');
          grad.addColorStop(1, 'rgba(255, 255, 255, 0)');
        }

        ctx.fillStyle = grad;
        ctx.fillRect(0, 0, w, h);
      }
      animFrameId = requestAnimationFrame(draw);
    }

    draw();
  }

  // Trigger ambient fallback if local assets/hero.mp4 is not provided
  const sourceEl = video.querySelector('source');
  if (sourceEl) {
    sourceEl.addEventListener('error', startFallback);
  }
  video.addEventListener('error', startFallback);

  // Also check if video fails to load data within a short window
  setTimeout(() => {
    if (video.networkState === HTMLMediaElement.NETWORK_NO_SOURCE || video.readyState === 0) {
      startFallback();
    }
  }, 1200);

  playToggle.addEventListener('click', () => {
    if (usingFallback) {
      fallbackPaused = !fallbackPaused;
      playToggle.textContent = fallbackPaused ? 'Play' : 'Pause';
      playToggle.setAttribute('aria-label', fallbackPaused ? 'Play video' : 'Pause video');
      return;
    }

    if (video.paused) {
      video.play();
      playToggle.textContent = 'Pause';
      playToggle.setAttribute('aria-label', 'Pause video');
    } else {
      video.pause();
      playToggle.textContent = 'Play';
      playToggle.setAttribute('aria-label', 'Play video');
    }
  });

  muteToggle.addEventListener('click', () => {
    video.muted = !video.muted;
    muteToggle.textContent = video.muted ? 'Muted' : 'Sound On';
    muteToggle.setAttribute('aria-label', video.muted ? 'Unmute video' : 'Mute video');
  });
})();
