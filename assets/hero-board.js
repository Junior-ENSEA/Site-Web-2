(() => {
  const canvas = document.querySelector(".hero-board-canvas");
  if (!canvas || window.matchMedia("(prefers-reduced-motion: reduce)").matches) return;

  const context = canvas.getContext("2d", { alpha: true });
  if (!context) return;

  const paths = [
    [[0.08, 0.28], [0.28, 0.28], [0.28, 0.47], [0.55, 0.47], [0.55, 0.24], [0.86, 0.24]],
    [[0.18, 0.72], [0.38, 0.72], [0.38, 0.58], [0.68, 0.58], [0.68, 0.79], [0.94, 0.79]],
    [[0.36, 0.08], [0.36, 0.34], [0.48, 0.34], [0.48, 0.66], [0.78, 0.66], [0.78, 0.92]],
    [[0.04, 0.54], [0.19, 0.54], [0.19, 0.83], [0.47, 0.83]]
  ];

  let width = 1;
  let height = 1;
  let frame = 0;
  let running = false;

  function resize() {
    const box = canvas.getBoundingClientRect();
    const ratio = Math.min(window.devicePixelRatio || 1, window.innerWidth < 700 ? 1.15 : 1.5);
    width = Math.max(1, box.width);
    height = Math.max(1, box.height);
    canvas.width = Math.round(width * ratio);
    canvas.height = Math.round(height * ratio);
    context.setTransform(ratio, 0, 0, ratio, 0, 0);
  }

  function pointAt(path, progress) {
    const segmentCount = path.length - 1;
    const position = Math.min(0.9999, progress) * segmentCount;
    const segment = Math.floor(position);
    const amount = position - segment;
    const start = path[segment];
    const end = path[segment + 1];
    return [
      (start[0] + (end[0] - start[0]) * amount) * width,
      (start[1] + (end[1] - start[1]) * amount) * height
    ];
  }

  function draw(time) {
    if (!running) return;
    context.clearRect(0, 0, width, height);

    paths.forEach((path, index) => {
      context.beginPath();
      path.forEach((point, pointIndex) => {
        const x = point[0] * width;
        const y = point[1] * height;
        if (pointIndex === 0) context.moveTo(x, y);
        else context.lineTo(x, y);
      });
      context.strokeStyle = index % 2 ? "rgba(142, 122, 230, 0.24)" : "rgba(107, 225, 239, 0.26)";
      context.lineWidth = 1;
      context.stroke();

      const pulse = pointAt(path, ((time * 0.00008) + index * 0.23) % 1);
      const glow = context.createRadialGradient(pulse[0], pulse[1], 0, pulse[0], pulse[1], 18);
      glow.addColorStop(0, index % 2 ? "rgba(174, 147, 255, 0.96)" : "rgba(130, 239, 248, 0.98)");
      glow.addColorStop(1, "rgba(102, 222, 238, 0)");
      context.fillStyle = glow;
      context.beginPath();
      context.arc(pulse[0], pulse[1], 18, 0, Math.PI * 2);
      context.fill();
      context.fillStyle = "rgba(231, 253, 255, 0.96)";
      context.beginPath();
      context.arc(pulse[0], pulse[1], 2.2, 0, Math.PI * 2);
      context.fill();
    });

    frame = window.requestAnimationFrame(draw);
  }

  function start() {
    if (running) return;
    running = true;
    frame = window.requestAnimationFrame(draw);
  }

  function stop() {
    running = false;
    window.cancelAnimationFrame(frame);
  }

  resize();
  window.addEventListener("resize", resize, { passive: true });

  if ("IntersectionObserver" in window) {
    const observer = new IntersectionObserver(([entry]) => {
      if (entry.isIntersecting) start();
      else stop();
    }, { threshold: 0.05 });
    observer.observe(canvas);
  } else {
    start();
  }
})();
