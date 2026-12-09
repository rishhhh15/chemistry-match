(() => {
  const canvas = document.getElementById("game-canvas");
  const hero = document.querySelector(".hero");
  const status = document.getElementById("interaction-status");
  const startButton = document.getElementById("start-button");
  const howToButton = document.getElementById("how-to-play-button");
  const dialog = document.getElementById("how-to-dialog");
  const closeButton = document.getElementById("close-dialog-button");
  const doneButton = document.getElementById("dialog-done-button");
  const brandLink = document.querySelector(".brand");
  const audioToggleButton = document.getElementById("audio-toggle");
  const audioToggleLabel = document.getElementById("audio-toggle-label");
  const trainingLevel = document.getElementById("training-level");
  const challengeLevel = document.querySelector(".challenge-card");
  const levelButtons = document.querySelectorAll(".level-select-button");
  const elementDatabase = window.ChemistryElements;
  const cardRenderer = window.ChemistryMatchCards;

  if (
    !(canvas instanceof HTMLCanvasElement) ||
    !(hero instanceof HTMLElement) ||
    !(status instanceof HTMLElement) ||
    !(startButton instanceof HTMLButtonElement) ||
    !(howToButton instanceof HTMLButtonElement) ||
    !(dialog instanceof HTMLDialogElement) ||
    !(closeButton instanceof HTMLButtonElement) ||
    !(doneButton instanceof HTMLButtonElement) ||
    !(brandLink instanceof HTMLAnchorElement) ||
    !(audioToggleButton instanceof HTMLButtonElement) ||
    !(audioToggleLabel instanceof HTMLElement) ||
    !(trainingLevel instanceof HTMLElement) ||
    !(challengeLevel instanceof HTMLElement) ||
    levelButtons.length !== 2
  ) {
    console.error("Chemistry Match could not initialize its game interface.");
    return;
  }

  if (!elementDatabase) {
    console.error("Chemistry Match could not load its element database.");
  }
  if (!cardRenderer) {
    console.error("Chemistry Match could not load its Canvas card renderer.");
  }

  const context = canvas.getContext("2d");
  if (!context) {
    console.error("Chemistry Match could not create a 2D canvas context.");
    return;
  }

  const STATES = Object.freeze({
    MENU: "MENU",
    INSTRUCTIONS: "INSTRUCTIONS",
    LEVEL_SELECT: "LEVEL_SELECT",
    PLAYING: "PLAYING",
    PAUSED: "PAUSED",
    LEVEL_COMPLETE: "LEVEL_COMPLETE",
    GAME_OVER: "GAME_OVER",
  });
  const LEVELS = Object.freeze({
    1: Object.freeze({ number: 1, name: "TRAINING", description: "No time pressure" }),
    2: Object.freeze({ number: 2, name: "CHALLENGE", description: "Timed challenge" }),
  });
  const LEVEL_2_TIME_LIMIT_SECONDS = 90;
  const POINTS_PER_MATCHED_PAIR = 100;
  const STATE_TRANSITION_DURATION = 0.22;
  const SOUND_EFFECTS = Object.freeze({
    select: Object.freeze([
      Object.freeze({ frequency: 620, offset: 0, duration: 0.065, volume: 0.03, waveform: "sine" }),
    ]),
    correct: Object.freeze([
      Object.freeze({ frequency: 523, offset: 0, duration: 0.11, volume: 0.035, waveform: "sine" }),
      Object.freeze({ frequency: 784, offset: 0.085, duration: 0.14, volume: 0.035, waveform: "sine" }),
    ]),
    incorrect: Object.freeze([
      Object.freeze({ frequency: 280, offset: 0, duration: 0.10, volume: 0.028, waveform: "triangle" }),
      Object.freeze({ frequency: 196, offset: 0.10, duration: 0.13, volume: 0.028, waveform: "triangle" }),
    ]),
    levelComplete: Object.freeze([
      Object.freeze({ frequency: 523, offset: 0, duration: 0.13, volume: 0.035, waveform: "sine" }),
      Object.freeze({ frequency: 659, offset: 0.10, duration: 0.13, volume: 0.035, waveform: "sine" }),
      Object.freeze({ frequency: 784, offset: 0.20, duration: 0.19, volume: 0.035, waveform: "sine" }),
    ]),
    timeout: Object.freeze([
      Object.freeze({ frequency: 349, offset: 0, duration: 0.14, volume: 0.03, waveform: "triangle" }),
      Object.freeze({ frequency: 262, offset: 0.13, duration: 0.16, volume: 0.03, waveform: "triangle" }),
      Object.freeze({ frequency: 196, offset: 0.27, duration: 0.20, volume: 0.03, waveform: "triangle" }),
    ]),
  });
  const TRANSITIONS = Object.freeze({
    MENU: Object.freeze([STATES.INSTRUCTIONS, STATES.LEVEL_SELECT]),
    INSTRUCTIONS: Object.freeze([STATES.MENU]),
    LEVEL_SELECT: Object.freeze([STATES.MENU, STATES.PLAYING]),
    PLAYING: Object.freeze([STATES.MENU, STATES.PAUSED, STATES.LEVEL_SELECT, STATES.LEVEL_COMPLETE, STATES.GAME_OVER]),
    PAUSED: Object.freeze([STATES.MENU, STATES.PLAYING, STATES.LEVEL_SELECT]),
    LEVEL_COMPLETE: Object.freeze([STATES.MENU, STATES.LEVEL_SELECT]),
    GAME_OVER: Object.freeze([STATES.MENU, STATES.LEVEL_SELECT]),
  });
  const reduceMotion = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
  const particles = Array.from({ length: 28 }, (_, index) => ({
    x: ((index * 137 + 47) % 997) / 997,
    y: ((index * 223 + 83) % 991) / 991,
    radius: 1 + (index % 3) * 0.6,
    phase: index * 0.71,
  }));
  const hitAreas = [];
  let state = STATES.MENU;
  let selectedLevel = null;
  let previewCards = [];
  let completedPairs = 0;
  let requiredPairCount = 0;
  const levelScores = { 1: 0, 2: 0 };
  const scoredPairKeys = new Set();
  let completionPending = false;
  let selectedCardIds = [];
  let cardLayout = [];
  let hoveredCardId = null;
  let elapsedTime = 0;
  let playingTime = 0;
  let blockerMotionTime = 0;
  let level2TimeRemaining = null;
  let playerPointerPosition = null;
  let blockerCollisionDetected = false;
  let blockerFeedbackRemaining = 0;
  let blockerFeedbackBounds = null;
  let previousFrameTime = null;
  let frameCount = 0;
  let lastDeltaTime = 0;
  let animationFrameId = null;
  let hoveredAction = null;
  let keyboardFocusId = null;
  let keyboardNavigationActive = false;
  let pointerInputBlockedUntil = 0;
  let audioContext = null;
  let audioMasterGain = null;
  let audioMuted = false;
  let audioUnavailableReported = false;
  let stateTransitionRemaining = 0;

  function resumeAudioContext() {
    if (!audioContext || audioContext.state === "running") return true;
    try {
      audioContext.resume().catch((error) => {
        audioMuted = true;
        updateAudioControl();
        status.textContent = "Sound effects could not be resumed; gameplay is unaffected.";
        console.error("Chemistry Match could not resume audio effects.", error);
      });
      return true;
    } catch (error) {
      audioMuted = true;
      updateAudioControl();
      status.textContent = "Sound effects could not be resumed; gameplay is unaffected.";
      console.error("Chemistry Match could not resume audio effects.", error);
      return false;
    }
  }

  function initializeAudioFromGesture() {
    if (audioMuted) return null;
    const AudioContextConstructor = window.AudioContext || window.webkitAudioContext;
    if (typeof AudioContextConstructor !== "function") {
      if (!audioUnavailableReported) {
        audioUnavailableReported = true;
        audioMuted = true;
        updateAudioControl();
        status.textContent = "Sound effects are unavailable in this browser.";
        console.error("Chemistry Match could not initialize audio: Web Audio is unavailable.");
      }
      return null;
    }

    if (!audioContext || audioContext.state === "closed") {
      try {
        audioContext = new AudioContextConstructor();
        audioMasterGain = audioContext.createGain();
        audioMasterGain.gain.setValueAtTime(1, audioContext.currentTime);
        audioMasterGain.connect(audioContext.destination);
      } catch (error) {
        audioContext = null;
        audioMasterGain = null;
        audioUnavailableReported = true;
        audioMuted = true;
        updateAudioControl();
        status.textContent = "Sound effects could not be initialized; gameplay is unaffected.";
        console.error("Chemistry Match could not initialize audio effects.", error);
        return null;
      }
    }

    if (audioContext.state !== "running") resumeAudioContext();
    return audioContext;
  }

  function playSound(effectName) {
    if (audioMuted || !audioContext || !audioMasterGain) return false;
    const notes = SOUND_EFFECTS[effectName];
    if (!notes) {
      console.error(`Chemistry Match received an unknown sound effect: ${effectName}.`);
      return false;
    }
    if (audioContext.state === "suspended") resumeAudioContext();

    const now = audioContext.currentTime;
    try {
      notes.forEach((note) => {
        const startTime = now + note.offset;
        const oscillator = audioContext.createOscillator();
        const envelope = audioContext.createGain();
        oscillator.type = note.waveform;
        oscillator.frequency.setValueAtTime(note.frequency, startTime);
        envelope.gain.setValueAtTime(0.0001, startTime);
        envelope.gain.exponentialRampToValueAtTime(note.volume, startTime + 0.012);
        envelope.gain.exponentialRampToValueAtTime(0.0001, startTime + note.duration);
        oscillator.connect(envelope);
        envelope.connect(audioMasterGain);
        oscillator.start(startTime);
        oscillator.stop(startTime + note.duration + 0.015);
      });
    } catch (error) {
      audioMuted = true;
      updateAudioControl();
      status.textContent = "Sound effects could not play; gameplay is unaffected.";
      console.error(`Chemistry Match could not schedule the ${effectName} sound effect.`, error);
      return false;
    }
    return true;
  }

  function updateAudioControl() {
    audioToggleLabel.textContent = audioMuted ? "SOUND OFF" : "SOUND ON";
    audioToggleButton.setAttribute("aria-pressed", String(audioMuted));
    audioToggleButton.setAttribute("aria-label", audioMuted ? "Unmute sound effects" : "Mute sound effects");
  }

  function toggleAudio() {
    audioMuted = !audioMuted;
    updateAudioControl();
    if (!audioMuted && !initializeAudioFromGesture()) {
      audioMuted = true;
      updateAudioControl();
      status.textContent = "Sound effects are unavailable; gameplay is unaffected.";
      return;
    }

    if (audioMasterGain && audioContext) {
      try {
        audioMasterGain.gain.setTargetAtTime(audioMuted ? 0 : 1, audioContext.currentTime, 0.01);
      } catch (error) {
        audioMuted = true;
        updateAudioControl();
        status.textContent = "Sound effects could not be changed; gameplay is unaffected.";
        console.error("Chemistry Match could not update the audio mute level.", error);
        return;
      }
    }
    status.textContent = audioMuted ? "Sound effects muted." : "Sound effects enabled.";
  }

  function resizeCanvas() {
    const bounds = canvas.getBoundingClientRect();
    const pixelRatio = window.devicePixelRatio || 1;
    const width = Math.max(1, Math.round(bounds.width * pixelRatio));
    const height = Math.max(1, Math.round(bounds.height * pixelRatio));
    if (canvas.width !== width || canvas.height !== height) {
      canvas.width = width;
      canvas.height = height;
    }
  }

  function update(deltaTime, timerDeltaTime) {
    elapsedTime += deltaTime;
    stateTransitionRemaining = Math.max(0, stateTransitionRemaining - deltaTime);
    blockerFeedbackRemaining = Math.max(0, blockerFeedbackRemaining - deltaTime);
    if (state === STATES.PLAYING) playingTime += deltaTime;
    if (state === STATES.PLAYING && selectedLevel === 2 && !completionPending) {
      level2TimeRemaining = Math.max(0, level2TimeRemaining - timerDeltaTime);
      if (level2TimeRemaining === 0) {
        blockerCollisionDetected = false;
        transitionTo(STATES.GAME_OVER);
        return;
      }
      blockerMotionTime += deltaTime;
      updateBlockerCollisionState();
    } else {
      blockerCollisionDetected = false;
    }
    if (cardRenderer && previewCards.length > 0) {
      cardRenderer.updateCardTransitions(previewCards, hoveredCardId, deltaTime);
    }
    if (
      completionPending &&
      state === STATES.PLAYING &&
      !previewCards.some((card) => card.state === "correct")
    ) {
      completionPending = false;
      transitionTo(STATES.LEVEL_COMPLETE);
    }
  }

  function createPreviewCards() {
    previewCards = [];
    completedPairs = 0;
    requiredPairCount = 0;
    if (selectedLevel !== null) levelScores[selectedLevel] = 0;
    scoredPairKeys.clear();
    completionPending = false;
    blockerMotionTime = 0;
    level2TimeRemaining = null;
    playerPointerPosition = null;
    blockerCollisionDetected = false;
    blockerFeedbackRemaining = 0;
    blockerFeedbackBounds = null;
    selectedCardIds = [];
    hoveredCardId = null;
    if (!elementDatabase || !cardRenderer) return;

    const elements = elementDatabase.getRandomElements(3);
    requiredPairCount = elements.length;
    const propertyChoice = findUniquePropertyPair(elements);
    elements.forEach((element, index) => {
      if (index === propertyChoice.elementIndex) {
        previewCards.push(cardRenderer.createElementCard(element));
        previewCards.push(cardRenderer.createPropertyCard(element, propertyChoice.propertyIndex));
      } else {
        previewCards.push(cardRenderer.createSymbolCard(element));
        previewCards.push(cardRenderer.createElementCard(element));
      }
    });
    for (let index = previewCards.length - 1; index > 0; index -= 1) {
      const swapIndex = Math.floor(Math.random() * (index + 1));
      [previewCards[index], previewCards[swapIndex]] = [previewCards[swapIndex], previewCards[index]];
    }
  }

  function findUniquePropertyPair(elements) {
    const preferredOrder = [1, 0, 2].filter((index) => index < elements.length);
    for (const elementIndex of preferredOrder) {
      const target = elements[elementIndex];
      const others = elements.filter((_, index) => index !== elementIndex);
      for (let propIndex = 0; propIndex < target.properties.length; propIndex += 1) {
        const text = target.properties[propIndex];
        const isShared = others.some((other) => other.properties.includes(text));
        if (!isShared) return { elementIndex, propertyIndex: propIndex };
      }
    }
    return { elementIndex: Math.min(1, elements.length - 1), propertyIndex: "description" };
  }

  function roundedRectPath(x, y, width, height, radius) {
    const r = Math.min(radius, width / 2, height / 2);
    context.beginPath();
    context.moveTo(x + r, y);
    context.arcTo(x + width, y, x + width, y + height, r);
    context.arcTo(x + width, y + height, x, y + height, r);
    context.arcTo(x, y + height, x, y, r);
    context.arcTo(x, y, x + width, y, r);
    context.closePath();
  }

  function drawMenuArtwork(width, height) {
    const motionTime = reduceMotion ? 0 : elapsedTime;
    const glow = context.createRadialGradient(width * 0.78, height * 0.45, 10, width * 0.78, height * 0.45, width * 0.46);
    glow.addColorStop(0, "rgba(57, 134, 116, 0.23)");
    glow.addColorStop(1, "rgba(16, 34, 39, 0)");
    context.fillStyle = glow;
    context.fillRect(0, 0, width, height);

    context.save();
    context.strokeStyle = "rgba(146, 214, 190, 0.10)";
    context.lineWidth = 1;
    const nodes = [
      [width * 0.67, height * 0.30],
      [width * 0.78, height * 0.20],
      [width * 0.88, height * 0.31],
      [width * 0.80, height * 0.48],
      [width * 0.68, height * 0.63],
      [width * 0.91, height * 0.67],
      [width * 0.77, height * 0.79],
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
      context.arc(particle.x * width, particle.y * height + drift, particle.radius, 0, Math.PI * 2);
      context.fillStyle = "rgba(195, 228, 213, 0.22)";
      context.fill();
    });
  }

  function drawBackground(width, height) {
    const background = context.createLinearGradient(0, 0, width, height);
    background.addColorStop(0, "#173d45");
    background.addColorStop(1, "#102a32");
    context.fillStyle = background;
    context.fillRect(0, 0, width, height);
    drawMenuArtwork(width, height);
  }

  function drawText(text, x, y, font, color, align) {
    context.font = font;
    context.fillStyle = color;
    context.textAlign = align || "center";
    context.textBaseline = "middle";
    context.fillText(text, x, y);
  }

  function drawButton(label, action, x, y, width, height, primary) {
    const hovered = hoveredAction === action;
    roundedRectPath(x, y, width, height, 8);
    context.fillStyle = primary
      ? hovered ? "#d3f69a" : "#c6ed82"
      : hovered ? "rgba(101, 226, 202, 0.15)" : "rgba(255, 255, 255, 0.05)";
    context.fill();
    context.strokeStyle = primary ? "rgba(198, 237, 130, 0.8)" : "rgba(101, 226, 202, 0.38)";
    context.lineWidth = 1;
    context.stroke();
    drawText(label, x + width / 2, y + height / 2, "600 12px 'DM Sans', 'Segoe UI', sans-serif", primary ? "#102122" : "#eaf2ed");
    hitAreas.push({ action, x, y, width, height });
  }

  function drawLevelSelect(width, height) {
    const compact = width < 440;
    drawBackground(width, height);
    drawText("GAME G0391  /  LEVEL SELECT", 24, 28, "11px 'DM Mono', Consolas, monospace", "#65e2ca", "left");
    drawText("Choose your level", width / 2, height * 0.28, `600 ${compact ? "22px" : "30px"} 'Space Grotesk', 'Segoe UI', sans-serif`, "#f0f3ef");
    drawText("Exactly two ways to explore chemistry.", width / 2, height * 0.36, `${compact ? "11px" : "13px"} 'DM Sans', 'Segoe UI', sans-serif`, "#a9bbb4");

    const gap = 12;
    const sidePadding = Math.min(28, width * 0.07);
    const cardWidth = Math.min(220, (width - sidePadding * 2 - gap) / 2);
    const cardHeight = 126;
    const startX = (width - cardWidth * 2 - gap) / 2;
    const y = height * 0.43;

    [
      { number: 1, name: "TRAINING", detail: "No time pressure", accent: "#65e2ca" },
      { number: 2, name: "CHALLENGE", detail: "Timed challenge", accent: "#c6ed82" },
    ].forEach((level, index) => {
      const x = startX + index * (cardWidth + gap);
      roundedRectPath(x, y, cardWidth, cardHeight, 12);
      context.fillStyle = "rgba(24, 42, 48, 0.94)";
      context.fill();
      context.strokeStyle = `${level.accent}55`;
      context.lineWidth = 1;
      context.stroke();
      drawText(`LEVEL ${level.number}`, x + 14, y + 22, "10px 'DM Mono', Consolas, monospace", level.accent, "left");
      drawText(level.name, x + cardWidth / 2, y + 54, `${width < 400 ? "13px" : "15px"} 'Space Grotesk', 'Segoe UI', sans-serif`, "#f0f3ef");
      drawText(level.detail, x + cardWidth / 2, y + 77, "10px 'DM Sans', 'Segoe UI', sans-serif", "#a9bbb4");
      drawButton("SELECT  →", `select-${level.number}`, x + 10, y + 91, cardWidth - 20, 27, false);
    });

    if (compact) {
      drawText("TRAINING: NO TIMER  ·  CHALLENGE: 90S", width / 2, height - 74, "9px 'DM Mono', Consolas, monospace", "#8fa19b");
      drawButton("BACK TO MENU", "menu", width / 2 - 63, height - 54, 126, 36, false);
    } else {
      drawText("TRAINING: NO TIMER  ·  CHALLENGE: 90 SECONDS", width / 2, height - 31, "10px 'DM Mono', Consolas, monospace", "#8fa19b");
      drawButton("BACK TO MENU", "menu", 24, height - 57, 126, 36, false);
    }
  }

  function drawPairProgress(width, textY, completed, total, score) {
    const compact = width < 400;
    const leftMargin = compact ? 14 : 18;
    const rightMargin = compact ? 14 : 20;
    drawText(`PAIRS MATCHED  ${completed} / ${total}`, leftMargin, textY, "8px 'DM Mono', Consolas, monospace", "#65e2ca", "left");
    drawText(`SCORE  ${String(score).padStart(3, "0")}`, width / 2, textY, "8px 'DM Mono', Consolas, monospace", "#c6ed82");
    const progressWidth = Math.min(110, width * (compact ? 0.22 : 0.30));
    const progressX = width - progressWidth - rightMargin;
    const progress = total > 0 ? completed / total : 0;
    roundedRectPath(progressX, textY - 4, progressWidth, 8, 4);
    context.fillStyle = "rgba(141, 202, 189, 0.16)";
    context.fill();
    if (progress > 0) {
      roundedRectPath(progressX, textY - 4, progressWidth * progress, 8, 4);
      context.fillStyle = "#65e2ca";
      context.fill();
    }
  }

  function formatCountdown(seconds) {
    const totalSeconds = Math.ceil(Math.max(0, seconds));
    const minutes = Math.floor(totalSeconds / 60);
    const remainingSeconds = totalSeconds % 60;
    return `${String(minutes).padStart(2, "0")}:${String(remainingSeconds).padStart(2, "0")}`;
  }

  function drawLevel2Timer(width, compact) {
    const timerWidth = compact ? 92 : 104;
    const timerHeight = 24;
    const timerX = (width - timerWidth) / 2;
    const timerY = 102;
    const isUrgent = level2TimeRemaining <= 15;
    roundedRectPath(timerX, timerY, timerWidth, timerHeight, timerHeight / 2);
    context.fillStyle = isUrgent ? "rgba(255, 173, 145, 0.13)" : "rgba(198, 237, 130, 0.10)";
    context.fill();
    context.strokeStyle = isUrgent ? "rgba(255, 173, 145, 0.48)" : "rgba(198, 237, 130, 0.35)";
    context.lineWidth = 1;
    context.stroke();
    drawText(
      `TIME ${formatCountdown(level2TimeRemaining)}`,
      width / 2,
      timerY + timerHeight / 2,
      `${compact ? "9px" : "10px"} 'DM Mono', Consolas, monospace`,
      isUrgent ? "#ffad91" : "#c6ed82"
    );
  }

  function drawCardsInArea(width, height, area, compact) {
    if (!cardRenderer) {
      drawText("Card renderer is unavailable.", width / 2, height / 2, "12px 'DM Sans', 'Segoe UI', sans-serif", "#ffad91");
      return;
    }

    cardLayout = cardRenderer.renderCards(context, previewCards, area, {
      hoveredCardId,
      gap: compact ? 10 : 14,
    });
  }

  function getLevel2BlockerBounds(width, compact = width < 400) {
    const margin = 18;
    const blockerWidth = compact ? 30 : 42;
    const blockerHeight = compact ? 7 : 9;
    const travelDistance = Math.max(0, width - margin * 2 - blockerWidth);
    const motionTime = reduceMotion ? 0 : blockerMotionTime;
    return [0, 1].map((index) => {
      const progress = 0.5 + 0.5 * Math.sin(motionTime * 0.8 + index * Math.PI);
      return {
        x: margin + travelDistance * progress,
        y: (compact ? 135 : 136) + index * (compact ? 12 : 14),
        width: blockerWidth,
        height: blockerHeight,
      };
    });
  }

  function getPlayerInteractionBounds() {
    if (!playerPointerPosition) return null;
    const canvasBounds = canvas.getBoundingClientRect();
    const size = Math.min(20, canvasBounds.width, canvasBounds.height);
    return {
      x: Math.max(0, Math.min(canvasBounds.width - size, playerPointerPosition.x - size / 2)),
      y: Math.max(0, Math.min(canvasBounds.height - size, playerPointerPosition.y - size / 2)),
      width: size,
      height: size,
    };
  }

  function aabbIntersects(first, second) {
    return (
      first.x < second.x + second.width &&
      first.x + first.width > second.x &&
      first.y < second.y + second.height &&
      first.y + first.height > second.y
    );
  }

  function detectBlockerCollision() {
    if (state !== STATES.PLAYING || selectedLevel !== 2) return false;
    const playerBounds = getPlayerInteractionBounds();
    if (!playerBounds) return false;
    const canvasWidth = canvas.getBoundingClientRect().width;
    return getLevel2BlockerBounds(canvasWidth, canvasWidth < 400)
      .some((blockerBounds) => aabbIntersects(playerBounds, blockerBounds));
  }

  function updateBlockerCollisionState() {
    const wasColliding = blockerCollisionDetected;
    blockerCollisionDetected = detectBlockerCollision();
    if (blockerCollisionDetected && !wasColliding) {
      blockerFeedbackRemaining = 1.1;
      blockerFeedbackBounds = getPlayerInteractionBounds();
      status.textContent = "Blocker contact. No time or score is deducted; move clear of the track.";
    }
  }

  function updatePlayerInteractionPosition(x, y) {
    if (state !== STATES.PLAYING || selectedLevel !== 2) {
      playerPointerPosition = null;
      blockerCollisionDetected = false;
      return;
    }
    playerPointerPosition = { x, y };
    updateBlockerCollisionState();
  }

  function clearPlayerInteractionPosition() {
    playerPointerPosition = null;
    blockerCollisionDetected = false;
  }

  function drawLevel2Blockers(width, compact) {
    const blockers = getLevel2BlockerBounds(width, compact);
    context.save();
    context.setLineDash([3, 5]);
    context.strokeStyle = "rgba(255, 173, 145, 0.22)";
    blockers.forEach((blocker) => {
      const centerY = blocker.y + blocker.height / 2;
      context.beginPath();
      context.moveTo(18 + blocker.width / 2, centerY);
      context.lineTo(width - 18 - blocker.width / 2, centerY);
      context.stroke();
    });
    context.restore();

    blockers.forEach((blocker) => {
      context.save();
      context.shadowColor = "rgba(255, 125, 111, 0.45)";
      context.shadowBlur = blockerCollisionDetected ? 18 : 9;
      roundedRectPath(blocker.x, blocker.y, blocker.width, blocker.height, blocker.height / 2);
      context.fillStyle = blockerCollisionDetected ? "#fff0e7" : "#ffad91";
      context.fill();
      context.shadowBlur = 0;
      context.fillStyle = "#25343a";
      context.beginPath();
      context.arc(blocker.x + blocker.width / 2, blocker.y + blocker.height / 2, blocker.height * 0.2, 0, Math.PI * 2);
      context.fill();
      context.restore();
    });

  }

  function drawBlockerContactFeedback() {
    if (blockerFeedbackRemaining <= 0 || !blockerFeedbackBounds) return;
    const bounds = blockerFeedbackBounds;
    context.save();
    context.strokeStyle = "#ffad91";
    context.lineWidth = 2;
    context.shadowColor = "#ff7d6f";
    context.shadowBlur = 12;
    context.strokeRect(bounds.x - 3, bounds.y - 3, bounds.width + 6, bounds.height + 6);
    context.restore();
    drawText("BLOCKER CONTACT", bounds.x + bounds.width / 2, Math.max(12, bounds.y - 11), "8px 'DM Mono', Consolas, monospace", "#ffad91");
  }

  function drawLevel2ChallengeLayout(width, height, compact) {
    drawText("LEVEL 2 CHALLENGE", width / 2, 51, `${compact ? "12px" : "15px"} 'Space Grotesk', 'Segoe UI', sans-serif`, "#f0f3ef");
    drawText("Match each element name with its symbol or property.", width / 2, 70, `${compact ? "8px" : "10px"} 'DM Sans', 'Segoe UI', sans-serif`, "#a9bbb4");
    drawPairProgress(width, 96, completedPairs, requiredPairCount, levelScores[2]);
    drawLevel2Timer(width, compact);
    drawLevel2Blockers(width, compact);
    drawCardsInArea(width, height, {
      x: 18,
      y: 164,
      width: width - 36,
      height: height - 236,
    }, compact);
    drawBlockerContactFeedback();
  }

  function drawCardPreview(width, height) {
    const compact = width < 400;
    if (selectedLevel === 2) {
      drawLevel2ChallengeLayout(width, height, compact);
      return;
    }

    drawText(`LEVEL 1 TRAINING · MATCH ALL ${requiredPairCount} PAIRS`, width / 2, 51, `${compact ? "11px" : "15px"} 'Space Grotesk', 'Segoe UI', sans-serif`, "#f0f3ef");
    drawText("Match each name with its symbol or property. No time limit.", width / 2, 70, `${compact ? "8px" : "10px"} 'DM Sans', 'Segoe UI', sans-serif`, "#a9bbb4");
    drawText("Select two cards; incorrect pairs can be retried.", width / 2, 87, `${compact ? "7px" : "9px"} 'DM Sans', 'Segoe UI', sans-serif`, "#8fa19b");
    drawPairProgress(width, 106, completedPairs, requiredPairCount, levelScores[1]);
    drawCardsInArea(width, height, {
      x: 18,
      y: 118,
      width: width - 36,
      height: height - 190,
    }, compact);
  }

  function drawGameState(width, height) {
    drawBackground(width, height);
    const level = LEVELS[selectedLevel];
    drawText(`LEVEL ${level.number}  /  ${level.name}`, 24, 26, "11px 'DM Mono', Consolas, monospace", "#65e2ca", "left");

    if (state === STATES.PLAYING) {
      drawButton("PAUSE Ⅱ", "pause", width - 104, 13, 80, 34, false);
      drawCardPreview(width, height);
      if (width < 460) {
        drawButton(selectedLevel === 2 ? "LEVEL MENU" : "LEVEL SELECT", "level-select", 18, height - 54, 118, 34, false);
        drawText("SPACE/ESC · PAUSE", width - 18, height - 37, "9px 'DM Mono', Consolas, monospace", "#8fa19b", "right");
      } else {
        drawText("SPACE OR ESC  ·  PAUSE", width / 2, height - 26, "10px 'DM Mono', Consolas, monospace", "#8fa19b");
        drawButton(selectedLevel === 2 ? "LEVEL MENU" : "LEVEL SELECT", "level-select", 24, height - 58, 126, 36, false);
      }
      return;
    }

    if (state === STATES.PAUSED) {
      context.fillStyle = "rgba(8, 18, 22, 0.72)";
      context.fillRect(0, 0, width, height);
      drawText("PAUSED", width / 2, height * 0.39, "700 32px 'Space Grotesk', 'Segoe UI', sans-serif", "#f0f3ef");
      const pauseMessage = selectedLevel === 2
        ? `TIMER PAUSED · ${formatCountdown(level2TimeRemaining)}`
        : "Take a breath. Your progress is safe.";
      drawText(pauseMessage, width / 2, height * 0.48, "13px 'DM Sans', 'Segoe UI', sans-serif", "#a9bbb4");
      drawButton("RESUME", "resume", width / 2 - 84, height * 0.56, 168, 42, true);
      drawButton("LEVEL SELECT", "level-select", width / 2 - 84, height * 0.56 + 54, 168, 38, false);
      return;
    }

    if (state === STATES.LEVEL_COMPLETE) {
      drawText("YOU WIN!", width / 2, height * 0.34, "700 30px 'Space Grotesk', 'Segoe UI', sans-serif", "#c6ed82");
      drawText(`${completedPairs} / ${requiredPairCount} PAIRS MATCHED`, width / 2, height * 0.43, "12px 'DM Mono', Consolas, monospace", "#65e2ca");
      drawText(`SCORE ${levelScores[selectedLevel]}  ·  All pairs complete!`, width / 2, height * 0.49, "12px 'DM Sans', 'Segoe UI', sans-serif", "#a9bbb4");
      const buttonTop = height * 0.56;
      if (selectedLevel === 1) {
        drawButton("CONTINUE TO LEVEL 2", "continue-level-2", width / 2 - 110, buttonTop, 220, 36, true);
        drawButton("RETRY LEVEL", "retry-level", width / 2 - 84, buttonTop + 42, 168, 36, false);
        drawButton("LEVEL MENU", "level-select", width / 2 - 84, buttonTop + 84, 168, 34, false);
        drawButton("MAIN MENU", "menu", width / 2 - 84, buttonTop + 124, 168, 34, false);
        return;
      }
      drawButton("RETRY LEVEL", "retry-level", width / 2 - 84, buttonTop, 168, 36, true);
      drawButton("LEVEL MENU", "level-select", width / 2 - 84, buttonTop + 48, 168, 36, false);
      drawButton("MAIN MENU", "menu", width / 2 - 84, buttonTop + 91, 168, 34, false);
      return;
    }

    if (selectedLevel === 2 && level2TimeRemaining === 0) {
      drawText("TIME'S UP", width / 2, height * 0.36, "700 30px 'Space Grotesk', 'Segoe UI', sans-serif", "#ffad91");
      drawText("CHALLENGE LOST", width / 2, height * 0.42, "11px 'DM Mono', Consolas, monospace", "#ffad91");
      drawText(`${completedPairs} / ${requiredPairCount} PAIRS MATCHED`, width / 2, height * 0.49, "12px 'DM Mono', Consolas, monospace", "#f0f3ef");
      drawText(`SCORE ${levelScores[2]}  ·  Time ran out.`, width / 2, height * 0.55, "12px 'DM Sans', 'Segoe UI', sans-serif", "#a9bbb4");
      drawButton("RETRY LEVEL", "retry-level", width / 2 - 84, height * 0.62, 168, 38, true);
      drawButton("LEVEL MENU", "level-select", width / 2 - 84, height * 0.62 + 48, 168, 36, false);
      return;
    }

    drawText("GAME OVER", width / 2, height * 0.40, "700 29px 'Space Grotesk', 'Segoe UI', sans-serif", "#f0f3ef");
    drawText("This engine state is ready for a later gameplay phase.", width / 2, height * 0.50, "12px 'DM Sans', 'Segoe UI', sans-serif", "#a9bbb4");
    drawButton("LEVEL SELECT", "level-select", width / 2 - 84, height * 0.58, 168, 40, true);
    drawButton("MAIN MENU", "menu", width / 2 - 84, height * 0.58 + 52, 168, 38, false);
  }

  function getActionAccessibleLabel(action) {
    const labels = {
      pause: "Pause game",
      resume: "Resume game",
      menu: "Return to main menu",
      "level-select": "Return to level selection",
      "continue-level-2": "Continue to Level 2 Challenge",
      "retry-level": "Retry this level",
      "select-1": "Select Level 1 Training",
      "select-2": "Select Level 2 Challenge",
    };
    return labels[action] || action;
  }

  function getCardAccessibleLabel(card) {
    if (card.type === "symbol") return `Symbol card: ${card.name}, symbol ${card.symbol}, atomic number ${card.atomicNumber}`;
    if (card.type === "element") return `Element name card: ${card.name}`;
    return `Property card: ${card.text}`;
  }

  function getKeyboardTargets() {
    const cards = cardLayout.flatMap((rect) => {
      const card = previewCards.find((item) => item.id === rect.cardId);
      if (!card || card.available === false || card.state === "matched" || card.state === "correct") return [];
      return [{ id: `card:${card.id}`, kind: "card", targetId: card.id, rect, label: getCardAccessibleLabel(card) }];
    });
    const actions = hitAreas.map((rect) => ({
      id: `action:${rect.action}`,
      kind: "action",
      targetId: rect.action,
      rect,
      label: getActionAccessibleLabel(rect.action),
    }));
    return [...cards, ...actions];
  }

  function drawKeyboardFocus() {
    if (!keyboardNavigationActive || !keyboardFocusId) return;
    const target = getKeyboardTargets().find((item) => item.id === keyboardFocusId);
    if (!target) return;
    context.save();
    context.strokeStyle = "#c6ed82";
    context.lineWidth = 2;
    context.shadowColor = "rgba(198, 237, 130, 0.75)";
    context.shadowBlur = 10;
    context.strokeRect(target.rect.x - 3, target.rect.y - 3, target.rect.width + 6, target.rect.height + 6);
    context.restore();
  }

  function moveKeyboardFocus(direction) {
    let targets = getKeyboardTargets();
    if (targets.length === 0) {
      render();
      targets = getKeyboardTargets();
    }
    if (targets.length === 0) return false;
    const currentIndex = targets.findIndex((item) => item.id === keyboardFocusId);
    const nextIndex = currentIndex < 0
      ? (direction > 0 ? 0 : targets.length - 1)
      : (currentIndex + direction + targets.length) % targets.length;
    const target = targets[nextIndex];
    keyboardFocusId = target.id;
    keyboardNavigationActive = true;
    canvas.setAttribute("aria-label", `Keyboard focus: ${target.label}. Press Enter to activate.`);
    status.textContent = `${target.label}. Press Enter to activate.`;
    render();
    return true;
  }

  function activateKeyboardFocus() {
    if (!keyboardNavigationActive || !keyboardFocusId) return false;
    const target = getKeyboardTargets().find((item) => item.id === keyboardFocusId);
    if (!target) return false;
    if (target.kind === "card") return selectCardById(target.targetId);
    handleCanvasAction(target.targetId);
    return true;
  }

  function render() {
    resizeCanvas();
    const bounds = canvas.getBoundingClientRect();
    const pixelRatio = window.devicePixelRatio || 1;
    const width = bounds.width;
    const height = bounds.height;
    context.setTransform(pixelRatio, 0, 0, pixelRatio, 0, 0);
    context.clearRect(0, 0, width, height);
    hitAreas.length = 0;
    cardLayout.length = 0;

    if (state === STATES.MENU || state === STATES.INSTRUCTIONS) {
      drawBackground(width, height);
    } else if (state === STATES.LEVEL_SELECT) {
      drawLevelSelect(width, height);
    } else {
      drawGameState(width, height);
    }
    drawKeyboardFocus();
    if (!reduceMotion && stateTransitionRemaining > 0) {
      context.save();
      context.globalAlpha = (stateTransitionRemaining / STATE_TRANSITION_DURATION) * 0.12;
      context.fillStyle = "#65e2ca";
      context.fillRect(0, 0, width, height);
      context.restore();
    }
  }

  function frame(timestamp) {
    animationFrameId = null;
    const timerDeltaTime = previousFrameTime === null ? 0 : Math.max((timestamp - previousFrameTime) / 1000, 0);
    const deltaTime = Math.min(timerDeltaTime, 0.05);
    previousFrameTime = timestamp;
    lastDeltaTime = deltaTime;
    frameCount += 1;
    update(deltaTime, timerDeltaTime);
    render();
    requestNextFrame();
  }

  function requestNextFrame() {
    if (animationFrameId === null) animationFrameId = window.requestAnimationFrame(frame);
  }

  function transitionTo(nextState) {
    if (!Object.values(STATES).includes(nextState)) return false;
    if (nextState === state) return true;
    const levelRequired = [STATES.PLAYING, STATES.PAUSED, STATES.LEVEL_COMPLETE, STATES.GAME_OVER].includes(nextState);
    if (levelRequired && selectedLevel === null) {
      console.warn(`Chemistry Match cannot enter ${nextState} without a selected level.`);
      return false;
    }
    if (!TRANSITIONS[state].includes(nextState)) {
      console.warn(`Chemistry Match cannot transition from ${state} to ${nextState}.`);
      return false;
    }

    const previousState = state;
    state = nextState;
    stateTransitionRemaining = reduceMotion ? 0 : STATE_TRANSITION_DURATION;
    if (state === STATES.LEVEL_SELECT || state === STATES.MENU) {
      level2TimeRemaining = null;
    } else if (state === STATES.PLAYING && previousState === STATES.LEVEL_SELECT) {
      level2TimeRemaining = selectedLevel === 2 ? LEVEL_2_TIME_LIMIT_SECONDS : null;
      if (selectedLevel === 2) previousFrameTime = null;
    } else if (state === STATES.PLAYING && previousState === STATES.PAUSED && selectedLevel === 2) {
      previousFrameTime = null;
    }
    if (state === STATES.LEVEL_COMPLETE) playSound("levelComplete");
    else if (state === STATES.GAME_OVER && selectedLevel === 2 && level2TimeRemaining === 0) playSound("timeout");
    const inEngine = ![STATES.MENU, STATES.INSTRUCTIONS].includes(state);
    hero.classList.toggle("is-engine-active", inEngine);
    canvas.setAttribute("aria-hidden", String(!inEngine));
    canvas.tabIndex = inEngine ? 0 : -1;
    canvas.setAttribute("role", inEngine ? "application" : "img");
    if (state !== previousState) {
      keyboardFocusId = null;
      keyboardNavigationActive = false;
    }

    if (state === STATES.MENU) {
      canvas.setAttribute("aria-label", "Chemistry Match animated canvas");
      status.textContent = "Main menu. Select Start Game or How to Play.";
    } else if (state === STATES.INSTRUCTIONS) {
      status.textContent = "How to Play instructions are open.";
    } else if (state === STATES.LEVEL_SELECT) {
      canvas.setAttribute("aria-label", "Level selection. Select Level 1 Training or Level 2 Challenge, or use the level buttons below.");
      status.textContent = "Select Level 1 Training or Level 2 Challenge.";
    } else if (state === STATES.PLAYING) {
      const level = LEVELS[selectedLevel];
      canvas.setAttribute("aria-label", `Level ${level.number}, ${level.name}. Match element names with their symbols or properties. Press Space or Escape to pause.`);
      status.textContent = `Level ${level.number}, ${level.name} selected. Match element names with their symbols or properties.`;
    } else if (state === STATES.PAUSED) {
      canvas.setAttribute("aria-label", "Game paused. Press Space or Escape, or select Resume.");
      status.textContent = "Game paused. Resume with Space, Escape, or the Resume button.";
    } else if (state === STATES.LEVEL_COMPLETE) {
      const level = LEVELS[selectedLevel];
      const completionActions = selectedLevel === 1
        ? "Retry Level 1, continue to Level 2, return to the level menu, or open the main menu."
        : "Retry Level 2, return to the level menu, or open the main menu.";
      canvas.setAttribute("aria-label", `You win! Level ${level.number} ${level.name} complete. ${completedPairs} of ${requiredPairCount} pairs matched. Score ${levelScores[selectedLevel]}. ${completionActions}`);
      status.textContent = `You win! Level ${level.number} ${level.name} complete. ${completedPairs} pairs matched. Score: ${levelScores[selectedLevel]}.`;
    } else if (selectedLevel === 2 && level2TimeRemaining === 0) {
      canvas.setAttribute("aria-label", `Time's up. You lose. ${completedPairs} of ${requiredPairCount} Level 2 pairs matched. Score ${levelScores[2]}. Select Retry Level or Level Menu.`);
      status.textContent = `Time's up. You lose. ${completedPairs} of ${requiredPairCount} Level 2 pairs matched. Score: ${levelScores[2]}.`;
    } else {
      status.textContent = "Game over state. Game over logic is not implemented yet.";
    }
    render();
    return true;
  }

  function returnToMenu() {
    if (dialog.open) dialog.close();
    if (state !== STATES.MENU && !transitionTo(STATES.MENU)) return false;
    selectedLevel = null;
    level2TimeRemaining = null;
    previewCards = [];
    completedPairs = 0;
    requiredPairCount = 0;
    completionPending = false;
    selectedCardIds = [];
    hoveredCardId = null;
    trainingLevel.classList.remove("is-selected");
    challengeLevel.classList.remove("is-selected");
    startButton.focus();
    return true;
  }

  function returnToLevelSelect() {
    if (state === STATES.PLAYING || state === STATES.PAUSED) {
      selectedLevel = null;
      level2TimeRemaining = null;
      previewCards = [];
      completedPairs = 0;
      requiredPairCount = 0;
      completionPending = false;
      selectedCardIds = [];
      hoveredCardId = null;
      return transitionTo(STATES.LEVEL_SELECT);
    }
    if (state === STATES.LEVEL_COMPLETE || state === STATES.GAME_OVER) {
      selectedLevel = null;
      level2TimeRemaining = null;
      previewCards = [];
      completedPairs = 0;
      requiredPairCount = 0;
      completionPending = false;
      selectedCardIds = [];
      hoveredCardId = null;
      return transitionTo(STATES.LEVEL_SELECT);
    }
    return false;
  }

  function continueToLevel2() {
    if (
      state !== STATES.LEVEL_COMPLETE ||
      selectedLevel !== 1 ||
      completedPairs !== requiredPairCount
    ) {
      return false;
    }
    pointerInputBlockedUntil = performance.now() + 300;
    if (!returnToLevelSelect()) return false;
    return selectLevel(2);
  }

  function retryCurrentLevel() {
    if (
      (state !== STATES.LEVEL_COMPLETE && state !== STATES.GAME_OVER) ||
      selectedLevel === null
    ) {
      return false;
    }
    const levelToRetry = selectedLevel;
    pointerInputBlockedUntil = performance.now() + 300;
    if (!returnToLevelSelect()) return false;
    return selectLevel(levelToRetry);
  }

  function selectLevel(levelNumber) {
    const level = LEVELS[levelNumber];
    if (!level) return false;
    if (state === STATES.MENU && !transitionTo(STATES.LEVEL_SELECT)) return false;
    if (
      state === STATES.PLAYING ||
      state === STATES.PAUSED ||
      state === STATES.LEVEL_COMPLETE ||
      state === STATES.GAME_OVER
    ) {
      if (!returnToLevelSelect()) return false;
    }
    if (state !== STATES.LEVEL_SELECT) return false;

    pointerInputBlockedUntil = performance.now() + 250;
    selectedLevel = level.number;
    createPreviewCards();
    trainingLevel.classList.toggle("is-selected", level.number === 1);
    challengeLevel.classList.toggle("is-selected", level.number === 2);
    const changed = transitionTo(STATES.PLAYING);
    if (changed) canvas.focus({ preventScroll: true });
    return changed;
  }

  function selectCardById(cardId) {
    if (state !== STATES.PLAYING) return false;
    const card = previewCards.find((previewCard) => previewCard.id === cardId);
    if (!card) return false;

    const selectedIndex = selectedCardIds.indexOf(cardId);
    if (selectedIndex !== -1) {
      playSound("select");
      const wasIncorrect = card.state === "incorrect";
      selectedCardIds.splice(selectedIndex, 1);
      cardRenderer.setCardVisualState(card, "normal");
      selectedCardIds.forEach((selectedId) => {
        const remainingCard = previewCards.find((previewCard) => previewCard.id === selectedId);
        if (remainingCard) cardRenderer.setCardVisualState(remainingCard, "selected");
      });
      const remainingCount = selectedCardIds.length;
      status.textContent = wasIncorrect
        ? `Incorrect pair cleared. ${remainingCount} ${remainingCount === 1 ? "card remains" : "cards remain"} selected; choose a replacement or deselect the other card.`
        : `Card deselected. ${remainingCount} of 2 cards selected.`;
      render();
      return true;
    }

    if (card.available === false || card.state === "matched") {
      status.textContent = "That card is matched or unavailable and cannot be selected.";
      return false;
    }
    if (selectedCardIds.length >= 2) {
      status.textContent = "Two cards are already selected. Deselect one before choosing another.";
      return false;
    }

    playSound("select");
    selectedCardIds.push(cardId);
    cardRenderer.setCardVisualState(card, "selected");
    if (selectedCardIds.length === 2) {
      const firstCard = previewCards.find((previewCard) => previewCard.id === selectedCardIds[0]);
      const secondCard = previewCards.find((previewCard) => previewCard.id === selectedCardIds[1]);
      const matchingPair = cardRenderer.validateMatch(firstCard, secondCard);

      if (matchingPair.isMatch) {
        const pairKey = [firstCard.id, secondCard.id].sort().join("|");
        if (scoredPairKeys.has(pairKey)) {
          selectedCardIds = [];
          status.textContent = "This pair has already been counted.";
          render();
          return false;
        }
        playSound("correct");
        scoredPairKeys.add(pairKey);
        [firstCard, secondCard].forEach((matchedCard) => {
          matchedCard.available = false;
          cardRenderer.setCardVisualState(matchedCard, "correct");
        });
        selectedCardIds = [];
        completedPairs = Math.min(completedPairs + 1, requiredPairCount);
        levelScores[selectedLevel] += POINTS_PER_MATCHED_PAIR;
        const scoreFeedback = `Score: ${levelScores[selectedLevel]}.`;
        if (selectedLevel === 1) {
          completionPending = completedPairs === requiredPairCount;
          status.textContent = completionPending
            ? `${matchingPair.feedback} ${scoreFeedback} All ${requiredPairCount} training pairs matched.`
            : `${matchingPair.feedback} ${scoreFeedback} Progress: ${completedPairs} of ${requiredPairCount} pairs.`;
        } else {
          completionPending = completedPairs === requiredPairCount;
          status.textContent = completionPending
            ? `${matchingPair.feedback} ${scoreFeedback} All ${requiredPairCount} challenge pairs matched.`
            : `${matchingPair.feedback} ${scoreFeedback} Progress: ${completedPairs} of ${requiredPairCount} pairs.`;
        }
      } else {
        playSound("incorrect");
        [firstCard, secondCard].forEach((incorrectCard) => {
          cardRenderer.setCardVisualState(incorrectCard, "incorrect");
        });
        status.textContent = `${matchingPair.feedback} Deselect either card to retry.`;
      }
    } else {
      status.textContent = "One of two cards selected. Select another card or select this card again to deselect.";
    }
    render();
    return true;
  }

  function pause() {
    return state === STATES.PLAYING && transitionTo(STATES.PAUSED);
  }

  function resume() {
    return state === STATES.PAUSED && transitionTo(STATES.PLAYING);
  }

  function handleCanvasAction(action) {
    if (action === "pause") pause();
    else if (action === "resume") resume();
    else if (action === "menu") returnToMenu();
    else if (action === "level-select") returnToLevelSelect();
    else if (action === "continue-level-2") continueToLevel2();
    else if (action === "retry-level") retryCurrentLevel();
    else if (action === "select-1") selectLevel(1);
    else if (action === "select-2") {
      if (state === STATES.GAME_OVER && selectedLevel === 2) {
        selectedLevel = null;
        if (transitionTo(STATES.LEVEL_SELECT)) selectLevel(2);
      } else {
        selectLevel(2);
      }
    }
  }

  function handleKeyDown(event) {
    if (dialog.open) return;
    if (event.target === canvas && state !== STATES.MENU && state !== STATES.INSTRUCTIONS) {
      if (["ArrowLeft", "ArrowUp"].includes(event.key)) {
        event.preventDefault();
        moveKeyboardFocus(-1);
        return;
      }
      if (["ArrowRight", "ArrowDown"].includes(event.key)) {
        event.preventDefault();
        moveKeyboardFocus(1);
        return;
      }
      if ((event.key === "Enter" || event.code === "NumpadEnter") && keyboardNavigationActive) {
        event.preventDefault();
        activateKeyboardFocus();
        return;
      }
    }
    if (state === STATES.LEVEL_SELECT && event.target === canvas) {
      if (event.key === "1") {
        event.preventDefault();
        selectLevel(1);
      } else if (event.key === "2") {
        event.preventDefault();
        selectLevel(2);
      }
    }

    const isPauseKey = event.code === "Space" || event.key === "Escape";
    if (isPauseKey && (state === STATES.PLAYING || state === STATES.PAUSED)) {
      event.preventDefault();
      if (state === STATES.PLAYING) pause();
      else resume();
    } else if (event.key.toLowerCase() === "m" && (state === STATES.PLAYING || state === STATES.PAUSED)) {
      event.preventDefault();
      returnToLevelSelect();
    } else if (event.key === "Escape" && state === STATES.LEVEL_SELECT) {
      event.preventDefault();
      returnToMenu();
    }
  }

  function handlePointerMove(event) {
    if (!hero.classList.contains("is-engine-active")) return;
    keyboardNavigationActive = false;
    const bounds = canvas.getBoundingClientRect();
    const x = event.clientX - bounds.left;
    const y = event.clientY - bounds.top;
    updatePlayerInteractionPosition(x, y);
    const hit = hitAreas.find((area) => x >= area.x && x <= area.x + area.width && y >= area.y && y <= area.y + area.height);
    const cardHit = cardLayout.find((area) => x >= area.x && x <= area.x + area.width && y >= area.y && y <= area.y + area.height);
    hoveredAction = hit ? hit.action : null;
    hoveredCardId = cardHit ? cardHit.cardId : null;
    canvas.style.cursor = blockerCollisionDetected ? "not-allowed" : hit ? "pointer" : "default";
  }

  function handlePointerDown(event) {
    if (!hero.classList.contains("is-engine-active")) return;
    keyboardNavigationActive = false;
    if (performance.now() < pointerInputBlockedUntil) {
      event.preventDefault();
      return;
    }
    initializeAudioFromGesture();
    const bounds = canvas.getBoundingClientRect();
    const x = event.clientX - bounds.left;
    const y = event.clientY - bounds.top;
    updatePlayerInteractionPosition(x, y);
    const hit = hitAreas.find((area) => x >= area.x && x <= area.x + area.width && y >= area.y && y <= area.y + area.height);
    if (hit) {
      event.preventDefault();
      handleCanvasAction(hit.action);
      return;
    }

    const cardHit = cardLayout.find((area) => x >= area.x && x <= area.x + area.width && y >= area.y && y <= area.y + area.height);
    if (cardHit) {
      event.preventDefault();
      selectCardById(cardHit.cardId);
    }
  }

  function openHowTo() {
    if (state !== STATES.MENU) return;
    if (typeof dialog.showModal !== "function") {
      status.textContent = "How to Play is unavailable in this browser.";
      console.error("Chemistry Match requires the browser dialog API for How to Play.");
      return;
    }
    dialog.showModal();
    transitionTo(STATES.INSTRUCTIONS);
  }

  function closeHowTo() {
    if (dialog.open) dialog.close();
    howToButton.focus();
  }

  audioToggleButton.addEventListener("click", toggleAudio);
  updateAudioControl();
  startButton.addEventListener("click", () => {
    initializeAudioFromGesture();
    if (transitionTo(STATES.LEVEL_SELECT)) canvas.focus({ preventScroll: true });
  });
  howToButton.addEventListener("click", openHowTo);
  closeButton.addEventListener("click", closeHowTo);
  doneButton.addEventListener("click", closeHowTo);
  dialog.addEventListener("click", (event) => {
    if (event.target === dialog) closeHowTo();
  });
  dialog.addEventListener("close", () => {
    if (state === STATES.INSTRUCTIONS) transitionTo(STATES.MENU);
  });
  brandLink.addEventListener("click", (event) => {
    event.preventDefault();
    if (state !== STATES.MENU && state !== STATES.INSTRUCTIONS) returnToMenu();
    else window.scrollTo({ top: 0, behavior: reduceMotion ? "auto" : "smooth" });
  });
  levelButtons.forEach((button) => {
    button.addEventListener("click", () => {
      initializeAudioFromGesture();
      selectLevel(Number(button.dataset.level));
    });
  });
  canvas.addEventListener("pointermove", handlePointerMove);
  canvas.addEventListener("pointerleave", () => {
    hoveredAction = null;
    hoveredCardId = null;
    clearPlayerInteractionPosition();
    canvas.style.cursor = "default";
  });
  canvas.addEventListener("pointerdown", handlePointerDown);
  canvas.addEventListener("pointerup", (event) => {
    if (event.pointerType === "touch") clearPlayerInteractionPosition();
  });
  canvas.addEventListener("pointercancel", clearPlayerInteractionPosition);
  window.addEventListener("keydown", handleKeyDown);
  window.addEventListener("resize", render);
  document.addEventListener("visibilitychange", () => {
    if (document.visibilityState === "visible") previousFrameTime = null;
  });
  window.addEventListener("pagehide", () => {
    if (animationFrameId !== null) {
      window.cancelAnimationFrame(animationFrameId);
      animationFrameId = null;
    }
  });
  window.addEventListener("pageshow", (event) => {
    if (event.persisted) {
      previousFrameTime = null;
      requestNextFrame();
    }
  });

  window.ChemistryMatchEngine = Object.freeze({
    states: STATES,
    elements: elementDatabase,
    cards: cardRenderer,
    getState: () => state,
    getLevel: () => selectedLevel,
    getLevel2TimeRemaining: () => selectedLevel === 2 ? level2TimeRemaining : null,
    getScore: () => selectedLevel === null ? null : levelScores[selectedLevel],
    getProgress: () => selectedLevel === null
      ? null
      : Object.freeze({ matchedPairs: completedPairs, totalPairs: requiredPairCount }),
    getSelectedCardIds: () => selectedCardIds.slice(),
    getPlayerInteractionBounds: () => {
      if (state !== STATES.PLAYING || selectedLevel !== 2) return null;
      const bounds = getPlayerInteractionBounds();
      return bounds ? Object.freeze(bounds) : null;
    },
    isPlayerCollidingWithBlocker: () => (
      state === STATES.PLAYING &&
      selectedLevel === 2 &&
      blockerCollisionDetected
    ),
    getBlockerBounds: () => {
      if (state !== STATES.PLAYING || selectedLevel !== 2) return Object.freeze([]);
      const width = canvas.getBoundingClientRect().width;
      return Object.freeze(
        getLevel2BlockerBounds(width, width < 400).map((bounds) => Object.freeze(bounds))
      );
    },
    transitionTo,
    selectLevel,
    pause,
    resume,
    returnToMenu,
    getMetrics: () => Object.freeze({
      frameCount,
      elapsedTime,
      playingTime,
      lastDeltaTime,
      animationLoopActive: animationFrameId !== null,
      canvasWidth: canvas.width,
      canvasHeight: canvas.height,
    }),
  });

  resizeCanvas();
  status.textContent = "Main menu. Select Start Game or How to Play.";
  render();
  requestNextFrame();
})();
