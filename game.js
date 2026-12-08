(() => {
  const canvas = document.getElementById("game-canvas");
  const status = document.getElementById("canvas-status");

  if (!(canvas instanceof HTMLCanvasElement) || !(status instanceof HTMLElement)) {
    console.error("Chemistry Match could not find its canvas or status element.");
    return;
  }

  const context = canvas.getContext("2d");
  if (!context) {
    status.textContent = "The game screen could not be initialized in this browser.";
    console.error("Chemistry Match could not create a 2D canvas context.");
    return;
  }

  function draw() {
    const bounds = canvas.getBoundingClientRect();
    const pixelRatio = window.devicePixelRatio || 1;
    const width = Math.max(1, Math.round(bounds.width * pixelRatio));
    const height = Math.max(1, Math.round(bounds.height * pixelRatio));

    if (canvas.width !== width || canvas.height !== height) {
      canvas.width = width;
      canvas.height = height;
    }

    context.setTransform(pixelRatio, 0, 0, pixelRatio, 0, 0);
    context.clearRect(0, 0, bounds.width, bounds.height);

    const background = context.createLinearGradient(0, 0, bounds.width, bounds.height);
    background.addColorStop(0, "#173d45");
    background.addColorStop(1, "#102a32");
    context.fillStyle = background;
    context.fillRect(0, 0, bounds.width, bounds.height);

    context.textAlign = "center";
    context.textBaseline = "middle";
    context.fillStyle = "#f3fbf7";
    context.font = `700 ${Math.max(24, Math.min(42, bounds.width * 0.055))}px "Segoe UI", Arial, sans-serif`;
    context.fillText("Chemistry Match", bounds.width / 2, bounds.height / 2 - 16);

    context.fillStyle = "#b9d8d0";
    context.font = `400 ${Math.max(13, Math.min(18, bounds.width * 0.024))}px "Segoe UI", Arial, sans-serif`;
    context.fillText("The game screen is ready", bounds.width / 2, bounds.height / 2 + 25);
  }

  draw();
  window.addEventListener("resize", draw);
  status.textContent = "Game screen initialized. Gameplay will be added in a later phase.";
})();
