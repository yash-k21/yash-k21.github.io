// Subtle cursor-reactive network background and photo tilt for the landing page.
(function () {
  const canvas = document.getElementById("network-bg");
  if (!canvas) return;

  const ctx = canvas.getContext("2d");
  const reduceMotion = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
  const INK = "42,39,35";
  const ACCENT = "122,46,46";
  const LINK_DIST = 90;
  const CURSOR_DIST = 130;
  const mouse = { x: -9999, y: -9999, active: false };

  let width = 0;
  let height = 0;
  let nodes = [];

  function resize() {
    const dpr = window.devicePixelRatio || 1;
    width = window.innerWidth;
    height = window.innerHeight;
    canvas.width = width * dpr;
    canvas.height = height * dpr;
    ctx.setTransform(dpr, 0, 0, dpr, 0, 0);

    const count = Math.round(Math.min(90, Math.max(30, (width * height) / 18000)));
    nodes = Array.from({ length: count }, () => ({
      x: Math.random() * width,
      y: Math.random() * height,
      vx: (Math.random() - 0.5) * 0.25,
      vy: (Math.random() - 0.5) * 0.25,
    }));
  }

  function draw() {
    ctx.clearRect(0, 0, width, height);
    ctx.lineWidth = 0.6;

    for (let i = 0; i < nodes.length; i++) {
      const a = nodes[i];
      if (!reduceMotion) {
        a.x += a.vx;
        a.y += a.vy;
        if (a.x < 0 || a.x > width) a.vx *= -1;
        if (a.y < 0 || a.y > height) a.vy *= -1;
      }

      for (let j = i + 1; j < nodes.length; j++) {
        const b = nodes[j];
        const d = Math.hypot(a.x - b.x, a.y - b.y);
        if (d < LINK_DIST) {
          ctx.strokeStyle = `rgba(${INK},${(0.05 * (1 - d / LINK_DIST)).toFixed(3)})`;
          ctx.beginPath();
          ctx.moveTo(a.x, a.y);
          ctx.lineTo(b.x, b.y);
          ctx.stroke();
        }
      }

      const dm = mouse.active ? Math.hypot(a.x - mouse.x, a.y - mouse.y) : Infinity;
      const k = dm < CURSOR_DIST ? 1 - dm / CURSOR_DIST : 0;
      if (k > 0) {
        ctx.strokeStyle = `rgba(${ACCENT},${(0.22 * k).toFixed(3)})`;
        ctx.beginPath();
        ctx.moveTo(a.x, a.y);
        ctx.lineTo(mouse.x, mouse.y);
        ctx.stroke();
      }

      ctx.beginPath();
      ctx.arc(a.x, a.y, 1.4 + k, 0, Math.PI * 2);
      ctx.fillStyle = k > 0 ? `rgba(${ACCENT},${(0.15 + 0.35 * k).toFixed(2)})` : `rgba(${INK},0.12)`;
      ctx.fill();
    }

    if (!reduceMotion || mouse.active) requestAnimationFrame(draw);
  }

  window.addEventListener("resize", resize);
  window.addEventListener("mousemove", (e) => {
    mouse.x = e.clientX;
    mouse.y = e.clientY;
    mouse.active = true;
  });
  document.addEventListener("mouseleave", () => {
    mouse.active = false;
  });

  resize();
  requestAnimationFrame(draw);

  // Gentle 3D tilt on the profile photo.
  const photo = document.getElementById("landing-photo");
  if (photo && !reduceMotion) {
    photo.addEventListener("mousemove", (e) => {
      const r = photo.getBoundingClientRect();
      const px = (e.clientX - r.left) / r.width - 0.5;
      const py = (e.clientY - r.top) / r.height - 0.5;
      photo.style.transform = `perspective(600px) rotateY(${(px * 10).toFixed(1)}deg) rotateX(${(-py * 10).toFixed(1)}deg)`;
    });
    photo.addEventListener("mouseleave", () => {
      photo.style.transform = "";
    });
  }
})();
