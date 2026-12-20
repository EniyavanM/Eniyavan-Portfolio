(() => {
  const intro = document.getElementById('portfolio-intro');
  // Keep direct links to page sections and history navigation immediate.
  if (
    !intro?.showModal ||
    location.hash ||
    performance.getEntriesByType('navigation')[0]?.type === 'back_forward'
  )
    return;
  const reduced = matchMedia('(prefers-reduced-motion: reduce)').matches;
  const readout = intro.querySelector('[role="progressbar"]');
  const arc = intro.querySelector('[data-arc]');
  const route = intro.querySelector('[data-route]');
  const packet = intro.querySelector('[data-packet]');
  const nodes = intro.querySelectorAll('[data-node]');
  let reached = 0;
  function tracePipeline(progress) {
    const point = route.getPointAtLength((routeLength * progress) / 100);
    route.setAttribute('stroke-dashoffset', String(100 - progress));
    packet.setAttribute('transform', `translate(${point.x} ${point.y})`);
    while (reached < nodes.length && progress >= Number(nodes[reached].dataset.node)) {
      nodes[reached].classList.add('lit');
      reached++;
    }
  }
  const value = intro.querySelector('[data-value]');
  const caption = intro.querySelector('[role="status"]');
  const close = () => intro.close();
  intro.querySelector('button').addEventListener('click', close);
  intro.showModal();

  // Never trap navigation on a failed request or an interrupted animation.
  const deadline = setTimeout(close, 5700);
  let target = 10;
  const fallback = setTimeout(() => {
    target = 100;
  }, 4500);
  intro.addEventListener(
    'close',
    () => {
      clearTimeout(deadline);
      clearTimeout(fallback);
    },
    { once: true },
  );
  const track = (promise, weight) => {
    const settle = () => {
      target = Math.min(100, target + weight);
    };
    promise.then(settle, settle);
  };
  track(intro.querySelector('img').decode(), 15);
  document.addEventListener(
    'DOMContentLoaded',
    () => {
      target = Math.min(100, target + 15);
      track(document.fonts.ready, 10);
      track(document.querySelector('.landscape').decode(), 25);
      track(document.querySelector('[data-stack] + img').decode(), 25);
    },
    { once: true },
  );

  // Paint light on top of the metal. The clock and the numbers stay sharp and stationary.
  function createLights() {
    const canvas = intro.querySelector('.embers');
    const ctx = canvas.getContext('2d');
    if (!ctx) return;
    const dial = intro.querySelector('.dial');
    let radius;
    function resize() {
      const { width, height } = canvas.getBoundingClientRect();
      const scale = Math.min(devicePixelRatio, 1.5, 1800 / Math.max(width, height));
      canvas.width = Math.round(width * scale);
      canvas.height = Math.round(height * scale);
      radius = (dial.getBoundingClientRect().width * scale) / 2;
      ctx.translate(canvas.width / 2, canvas.height / 2);
      ctx.globalCompositeOperation = 'lighter';
    }
    resize();
    const observer = new ResizeObserver(resize);
    observer.observe(canvas);
    intro.addEventListener(
      'close',
      () => {
        observer.disconnect();
        canvas.width = canvas.height = 0;
      },
      { once: true },
    );

    // Reuse a soft falloff texture for the haze, lens streaks and tiny sparks.
    const sprite = document.createElement('canvas');
    sprite.width = sprite.height = 256;
    const brush = sprite.getContext('2d');
    if (!brush) return;
    const gradient = brush.createRadialGradient(128, 128, 0, 128, 128, 128);
    gradient.addColorStop(0, '#dbffde');
    gradient.addColorStop(0.08, '#65ff8b');
    gradient.addColorStop(0.27, '#12ff5e99');
    gradient.addColorStop(0.6, '#00ee542e');
    gradient.addColorStop(1, '#00be4a00');
    brush.fillStyle = gradient;
    brush.fillRect(0, 0, 256, 256);
    function glow(x, y, w, h, opacity) {
      ctx.globalAlpha = Math.min(1, opacity);
      ctx.drawImage(sprite, x - w, y - h, w * 2, h * 2);
    }

    const turn = 2 * Math.PI;
    const motes = Array.from({ length: 210 }, () => ({
      angle: Math.random() * turn,
      phase: Math.random(),
      speed: 0.18 + Math.random() * 0.32,
      depth: Math.random(),
    }));
    return (time, progress, finish) => {
      const r = radius;
      ctx.clearRect(-canvas.width / 2, -canvas.height / 2, canvas.width, canvas.height);
      // A short pulse reaches the rim, then decays as the portfolio appears.
      const pulse = finish * 9 * Math.exp(1 - finish * 9);
      const head = (progress - 0.25) * turn;
      for (let i = 0; i < 16; i++) {
        const a = (i * turn) / 16;
        const light = 0.15 + 0.07 * Math.sin(2.4 * time + i * 2.1) + 0.22 * pulse;
        const distance = r * (1.29 + 0.035 * Math.sin(time * 2 + i) + 0.04 * pulse);
        glow(distance * Math.cos(a), distance * Math.sin(a), 0.73 * r, 0.73 * r, light);
      }
      for (const side of [-1, 1]) {
        const x = side * r * 1.32;
        glow(x, 0, 1.25 * r, 0.03 * r, 0.65);
        glow(x, 0, 0.58 * r, 0.44 * r, 0.45 + 0.15 * Math.sin(time * 3) + 0.4 * pulse);
      }
      const x = 0.98 * r * Math.cos(head);
      const y = 0.98 * r * Math.sin(head);
      glow(x, y, 0.4 * r, 0.4 * r, 0.8);
      glow(x, y, 0.38 * r, 0.018 * r, 1);
      glow(x, y, 0.04 * r, 0.04 * r, 1);

      for (const { angle, phase, speed, depth } of motes) {
        const age = (phase + time * speed) % 1;
        const a = angle + age * 0.15 + 0.04 * Math.sin(time * 1.6 + angle * 4);
        const d = r * (1.12 + age * (1.1 + depth * 2) + finish * 0.28);
        const size = Math.max(2, r * (0.01 + 0.047 * depth ** 5));
        const brightness = Math.sin(age * Math.PI) * (1 - depth * 0.65);
        glow(d * Math.cos(a), d * Math.sin(a) - age * age * r * 0.38, size, size * 1.2, brightness);
      }
    };
  }

  const routeLength = route.getTotalLength();
  const lights = reduced ? null : createLights();
  let start;
  let completedAt;
  let last = 0;
  let position = 0;
  let current = 0;
  function update(now) {
    if (!intro.open) return;
    start ??= now;
    // Interpolate between completed milestones, including on warm cache hits.
    const elapsed = now - start;
    const fraction = Math.min(1, elapsed / 2200);
    const eased = fraction * fraction * (3 - 2 * fraction);
    // Catch up smoothly if a slow image finishes partway through the sweep.
    position = reduced ? target : Math.min(target, eased * 100, position + (now - last) * 0.15);
    last = now;
    const next = Math.floor(position);
    if (current < 100) {
      arc.setAttribute('stroke-dashoffset', String(100 - position));
      tracePipeline(position);
    }
    if (next !== current) {
      current = next;
      value.textContent = String(next);
      readout.setAttribute('aria-valuenow', String(next));
    }
    if (current === 100 && completedAt === undefined) {
      caption.textContent = 'Portfolio ready';
      if (reduced) return close();
      completedAt = now;
      intro.classList.add('complete');
      setTimeout(close, 950);
    }
    lights?.(elapsed / 1000, position / 100, (now - (completedAt ?? now)) / 1000);
    requestAnimationFrame(update);
  }
  requestAnimationFrame(update);
})();
