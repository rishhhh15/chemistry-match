(() => {
  const canvas = document.getElementById("game-canvas");
  const status = document.getElementById("interaction-status");
  const startButton = document.getElementById("start-button");
  const howToButton = document.getElementById("how-to-play-button");
  const dialog = document.getElementById("how-to-dialog");
  const closeButton = document.getElementById("close-dialog-button");
  const doneButton = document.getElementById("dialog-done-button");
  const trainingLevel = document.getElementById("training-level");

  if (
    !(canvas instanceof HTMLCanvasElement) ||
    !(status instanceof HTMLElement) ||
    !(startButton instanceof HTMLButtonElement) ||
    !(howToButton instanceof HTMLButtonElement) ||
    !(dialog instanceof HTMLDialogElement) ||
    !(closeButton instanceof HTMLButtonElement) ||
    !(doneButton instanceof HTMLButtonElement) ||
    !(trainingLevel instanceof HTMLElement)
  ) {
    console.error("Chemistry Match could not initialize its menu interface.");
    return;
  }

  const context = canvas.getContext("2d");
  if (!context) {
    console.error("Chemistry Match could not create a 2D canvas context.");
    return;
  }

  const reduceMotion = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
  const particles = Array.from({ length: 28 }, (_, index) => ({
    x: ((index * 137 + 47) % 997) / 997,
    y: ((index * 223 + 83) % 991) / 991,
    radius: 1 + (index % 3) * 0.6,
    phase: index * 0.71,
  }));
  let animationFrame;

  function draw(time) {
    const bounds = canvas.getBoundingClientRect();
    const pixelRatio = window.devicePixelRatio || 1;
    const width = Math.max(1, Math.round(bounds.width * pixelRatio));
    const height = Math.max(1, Math.round(bounds.height * pixelRatio));

    if (canvas.width !== width || canvas.height !== height) {
      canvas.width = width;
      canvas.height = height;
    }

    const drawWidth = bounds.width;
    const drawHeight = bounds.height;
    const motionTime = reduceMotion ? 0 : time / 1000;
    context.setTransform(pixelRatio, 0, 0, pixelRatio, 0, 0);
    context.clearRect(0, 0, drawWidth, drawHeight);

    const glow = context.createRadialGradient(drawWidth * 0.78, drawHeight * 0.45, 10, drawWidth * 0.78, drawHeight * 0.45, drawWidth * 0.46);
    glow.addColorStop(0, "rgba(57, 134, 116, 0.23)");
    glow.addColorStop(1, "rgba(16, 34, 39, 0)");
    context.fillStyle = glow;
    context.fillRect(0, 0, drawWidth, drawHeight);

    context.save();
    context.strokeStyle = "rgba(146, 214, 190, 0.10)";
    context.lineWidth = 1;
    const nodes = [
      [drawWidth * 0.67, drawHeight * 0.30],
      [drawWidth * 0.78, drawHeight * 0.20],
      [drawWidth * 0.88, drawHeight * 0.31],
      [drawWidth * 0.80, drawHeight * 0.48],
      [drawWidth * 0.68, drawHeight * 0.63],
      [drawWidth * 0.91, drawHeight * 0.67],
      [drawWidth * 0.77, drawHeight * 0.79],
    ];
    [[0, 1], [1, 2], [2, 3], [3, 0], [3, 4], [3, 5], [4, 6], [5, 6]].forEach(([from, to]) => {
      context.beginPath();
      context.moveTo(nodes[from][0], nodes[from][1]);
      context.lineTo(nodes[to][0], nodes[to][1]);
      context.stroke();
    });

    nodes.forEach(([x, y], index) => {
      const pulse = 0.68 + Math.sin(motionTime * 1.15 + index) * 0.16;
      context.beginPath();
      context.arc(x, y, index === 3 ? 5 : 3.2, 0, Math.PI * 2);
      context.fillStyle = index % 2 ? `rgba(198, 237, 130, ${pulse})` : `rgba(101, 226, 202, ${pulse})`;
      context.shadowColor = context.fillStyle;
      context.shadowBlur = 12;
      context.fill();
      context.shadowBlur = 0;
    });
    context.restore();

    particles.forEach((particle) => {
      const drift = reduceMotion ? 0 : Math.sin(motionTime * 0.5 + particle.phase) * 4;
      context.beginPath();
      context.arc(particle.x * drawWidth, particle.y * drawHeight + drift, particle.radius, 0, Math.PI * 2);
      context.fillStyle = "rgba(195, 228, 213, 0.22)";
      context.fill();
    });

    if (!reduceMotion) animationFrame = window.requestAnimationFrame(draw);
  }

  function openHowTo() {
    if (typeof dialog.showModal === "function") {
      dialog.showModal();
    } else {
      status.textContent = "How to Play: Match an element symbol with its name or property. Begin with Training, then try the timed Challenge.";
    }
  }

  function closeHowTo() {
    dialog.close();
    howToButton.focus();
  }

  startButton.addEventListener("click", () => {
    trainingLevel.classList.add("is-selected");
    status.textContent = "Training is selected. Playable matching is planned for a future phase.";
    trainingLevel.scrollIntoView({ behavior: reduceMotion ? "auto" : "smooth", block: "center" });
    trainingLevel.focus({ preventScroll: true });
  });

  howToButton.addEventListener("click", openHowTo);
  closeButton.addEventListener("click", closeHowTo);
  doneButton.addEventListener("click", closeHowTo);
  dialog.addEventListener("click", (event) => {
    if (event.target === dialog) closeHowTo();
  });

  draw(0);
  window.addEventListener("resize", () => {
    if (reduceMotion) draw(0);
  });
  window.addEventListener("pagehide", () => {
    if (animationFrame) window.cancelAnimationFrame(animationFrame);
  }, { once: true });
})();
