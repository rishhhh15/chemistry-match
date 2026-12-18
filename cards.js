(() => {
  const elementDatabase = window.ChemistryElements;
  if (!elementDatabase || typeof elementDatabase.getElementByAtomicNumber !== "function") {
    console.error("Chemistry Match card renderer requires the element database.");
    return;
  }

  const VISUAL_STATES = Object.freeze(["normal", "hovered", "selected", "matched", "correct", "incorrect"]);
  const STYLES = Object.freeze({
    normal: Object.freeze({ accent: "#65e2ca", fill: "#172d36", border: "rgba(141, 202, 189, 0.30)", glow: "rgba(101, 226, 202, 0.14)" }),
    hovered: Object.freeze({ accent: "#c6ed82", fill: "#203b3d", border: "rgba(198, 237, 130, 0.86)", glow: "rgba(198, 237, 130, 0.34)" }),
    selected: Object.freeze({ accent: "#c6ed82", fill: "#263c39", border: "rgba(198, 237, 130, 0.95)", glow: "rgba(198, 237, 130, 0.28)" }),
    matched: Object.freeze({ accent: "#65e2ca", fill: "#1d3938", border: "rgba(101, 226, 202, 0.88)", glow: "rgba(101, 226, 202, 0.25)" }),
    correct: Object.freeze({ accent: "#c6ed82", fill: "#244740", border: "rgba(198, 237, 130, 0.95)", glow: "rgba(198, 237, 130, 0.38)" }),
    incorrect: Object.freeze({ accent: "#ffad91", fill: "#3d2c2d", border: "rgba(255, 173, 145, 0.92)", glow: "rgba(255, 125, 111, 0.30)" }),
  });
  const TYPE_LABELS = Object.freeze({
    symbol: "SYMBOL",
    element: "ELEMENT",
    property: "PROPERTY",
  });

  function isElement(element) {
    return Boolean(
      element &&
      Number.isInteger(element.atomicNumber) &&
      typeof element.symbol === "string" &&
      typeof element.name === "string" &&
      Array.isArray(element.properties) &&
      typeof element.description === "string"
    );
  }

  function validateVisualState(state) {
    if (!VISUAL_STATES.includes(state)) {
      throw new RangeError(`Unknown card visual state: ${state}`);
    }
  }

  function createSymbolCard(element, state = "normal") {
    if (!isElement(element)) throw new TypeError("A valid chemical element is required for a symbol card.");
    validateVisualState(state);
    return {
      id: `symbol-${element.atomicNumber}`,
      type: "symbol",
      symbol: element.symbol,
      atomicNumber: element.atomicNumber,
      available: state !== "matched",
      state,
      hoverProgress: state === "hovered" ? 1 : 0,
      selectionProgress: state === "selected" ? 1 : 0,
    };
  }

  function createElementCard(element, state = "normal") {
    if (!isElement(element)) throw new TypeError("A valid chemical element is required for an element card.");
    validateVisualState(state);
    return {
      id: `element-${element.atomicNumber}`,
      type: "element",
      name: element.name,
      atomicNumber: element.atomicNumber,
      available: state !== "matched",
      state,
      hoverProgress: state === "hovered" ? 1 : 0,
      selectionProgress: state === "selected" ? 1 : 0,
    };
  }

  function createPropertyCard(element, propertyIndex = 0, state = "normal") {
    if (!isElement(element)) throw new TypeError("A valid chemical element is required for a property card.");
    validateVisualState(state);
    const text = propertyIndex === "description"
      ? element.description
      : element.properties[propertyIndex];
    if (typeof text !== "string" || !text.trim()) {
      throw new RangeError("The requested element property does not exist.");
    }
    return {
      id: `property-${element.atomicNumber}-${propertyIndex}`,
      type: "property",
      text,
      atomicNumber: element.atomicNumber,
      propertyIndex,
      available: state !== "matched",
      state,
      hoverProgress: state === "hovered" ? 1 : 0,
      selectionProgress: state === "selected" ? 1 : 0,
    };
  }

  function validateMatch(firstCard, secondCard) {
    const invalid = (reason) => Object.freeze({
      isMatch: false,
      matchType: null,
      element: null,
      feedback: "Not a match.",
      reason,
    });
    if (
      !firstCard ||
      !secondCard ||
      firstCard === secondCard ||
      typeof firstCard.id !== "string" ||
      !firstCard.id ||
      typeof secondCard.id !== "string" ||
      !secondCard.id ||
      firstCard.id === secondCard.id ||
      firstCard.available === false ||
      secondCard.available === false ||
      firstCard.state === "matched" ||
      secondCard.state === "matched" ||
      firstCard.state === "correct" ||
      secondCard.state === "correct"
    ) {
      return invalid("unavailable-or-duplicate-card");
    }

    if (
      (firstCard.type === "symbol" && secondCard.type === "element") ||
      (firstCard.type === "element" && secondCard.type === "symbol")
    ) {
      const symbolCard = firstCard.type === "symbol" ? firstCard : secondCard;
      const elementCard = firstCard.type === "element" ? firstCard : secondCard;
      const element = elementDatabase.getElementByAtomicNumber(symbolCard.atomicNumber);
      const isMatch = Boolean(
        element &&
        element.atomicNumber === elementCard.atomicNumber &&
        element.symbol === symbolCard.symbol &&
        element.name === elementCard.name
      );
      return Object.freeze({
        isMatch,
        matchType: "symbol-name",
        element: element || null,
        feedback: isMatch
          ? `Correct match! ${element.name} and ${element.symbol} belong together.`
          : "Not a match. The symbol and element name do not belong together.",
        reason: isMatch ? null : "element-identity-mismatch",
      });
    }

    if (
      (firstCard.type === "element" && secondCard.type === "property") ||
      (firstCard.type === "property" && secondCard.type === "element")
    ) {
      const elementCard = firstCard.type === "element" ? firstCard : secondCard;
      const propertyCard = firstCard.type === "property" ? firstCard : secondCard;
      const element = elementDatabase.getElementByAtomicNumber(elementCard.atomicNumber);
      const property = propertyCard.propertyIndex === "description"
        ? element && element.description
        : element && element.properties[propertyCard.propertyIndex];
      const isMatch = Boolean(
        element &&
        element.atomicNumber === propertyCard.atomicNumber &&
        element.name === elementCard.name &&
        property === propertyCard.text
      );
      return Object.freeze({
        isMatch,
        matchType: "name-property",
        element: element || null,
        feedback: isMatch
          ? `Correct match! ${element.name} matches that property.`
          : "Not a match. That property does not belong to this element.",
        reason: isMatch ? null : "element-property-mismatch",
      });
    }

    return invalid("unsupported-card-pair");
  }

  function setCardVisualState(card, state) {
    if (!card || (card.type !== "symbol" && card.type !== "element" && card.type !== "property")) {
      throw new TypeError("A valid chemistry card is required.");
    }
    validateVisualState(state);
    card.state = state;
    card.feedbackTime = 0;
    return card;
  }

  function updateCardTransitions(cards, hoveredCardId, deltaTime) {
    if (!Array.isArray(cards)) throw new TypeError("Cards must be provided as an array.");
    const safeDeltaTime = Math.max(0, deltaTime);
    const blend = 1 - Math.exp(-safeDeltaTime * 14);
    cards.forEach((card) => {
      if (card.state === "correct" || card.state === "incorrect") {
        card.feedbackTime = (card.feedbackTime || 0) + safeDeltaTime;
        if (card.feedbackTime >= 0.65) {
          card.state = card.state === "correct" ? "matched" : "selected";
          card.feedbackTime = 0;
        }
      }

      const hoverTarget = card.state === "normal" && card.id === hoveredCardId ? 1 : 0;
      card.hoverProgress += (hoverTarget - card.hoverProgress) * blend;
      if (Math.abs(hoverTarget - card.hoverProgress) < 0.01) card.hoverProgress = hoverTarget;

      const selectionTarget = card.state === "selected" ? 1 : 0;
      card.selectionProgress += (selectionTarget - card.selectionProgress) * blend;
      if (Math.abs(selectionTarget - card.selectionProgress) < 0.01) card.selectionProgress = selectionTarget;
    });
  }

  function roundedRectPath(context, x, y, width, height, radius) {
    const r = Math.min(radius, width / 2, height / 2);
    context.beginPath();
    context.moveTo(x + r, y);
    context.arcTo(x + width, y, x + width, y + height, r);
    context.arcTo(x + width, y + height, x, y + height, r);
    context.arcTo(x, y + height, x, y, r);
    context.arcTo(x, y, x + width, y, r);
    context.closePath();
  }

  function drawText(context, text, x, y, font, color, align = "center") {
    context.font = font;
    context.fillStyle = color;
    context.textAlign = align;
    context.textBaseline = "middle";
    context.fillText(text, x, y);
  }

  function drawStateLabel(context, state, x, y, width, style) {
    if (state === "normal") return;
    const label = state.toUpperCase();
    context.font = "500 7px 'DM Mono', Consolas, monospace";
    const pillWidth = Math.max(40, context.measureText(label).width + 12);
    roundedRectPath(context, x + width - pillWidth - 10, y + 8, pillWidth, 15, 7);
    context.fillStyle = style.glow;
    context.fill();
    drawText(context, label, x + width - pillWidth / 2 - 10, y + 15.5, "500 7px 'DM Mono', Consolas, monospace", style.accent);
  }

  function drawCardBase(context, card, rect, visualState) {
    const style = STYLES[visualState];
    const hoverProgress = card.state === "normal" ? card.hoverProgress : 0;
    const selectionProgress = card.selectionProgress || 0;
    const lift = hoverProgress * 3 + selectionProgress * 2;
    const feedbackProgress = Math.min(1, (card.feedbackTime || 0) / 0.65);
    const hasFeedback = visualState === "correct" || visualState === "incorrect";
    const feedbackPulse = hasFeedback ? Math.sin(feedbackProgress * Math.PI) : 0;
    const scale = 1 + selectionProgress * 0.025 + feedbackPulse * (visualState === "correct" ? 0.035 : 0.012);
    const shake = visualState === "incorrect"
      ? Math.sin(feedbackProgress * Math.PI * 8) * (1 - feedbackProgress) * 1.6
      : 0;
    const width = rect.width * scale;
    const height = rect.height * scale;
    const x = rect.x + (rect.width - width) / 2 + shake;
    const y = rect.y - lift + (rect.height - height) / 2;

    context.save();
    context.shadowColor = style.glow;
    context.shadowBlur = 5 + hoverProgress * 13 + selectionProgress * 14 + (visualState === "selected" ? 7 : 0) + feedbackPulse * 9;
    roundedRectPath(context, x, y, width, height, 12);
    context.fillStyle = style.fill;
    context.fill();
    context.shadowBlur = 0;
    context.strokeStyle = style.border;
    context.lineWidth = visualState === "normal" ? 1 : 1.6;
    context.stroke();
    context.globalAlpha = 0.72;
    context.fillStyle = style.accent;
    roundedRectPath(context, x + 11, y + 9, 3, 18, 1.5);
    context.fill();
    context.globalAlpha = 1;
    if (card.type !== "symbol") {
      drawText(context, TYPE_LABELS[card.type], x + 21, y + 18, "500 8px 'DM Mono', Consolas, monospace", style.accent, "left");
      drawStateLabel(context, visualState, x, y, width, style);
    }
    return { x, y, width, height, style };
  }

  function renderSymbolCard(context, card, rect, options = {}) {
    if (!card || card.type !== "symbol") throw new TypeError("A symbol card is required.");
    const visualState = options.visualState || card.state;
    validateVisualState(visualState);
    const base = drawCardBase(context, card, rect, visualState);
    const symbolFontSize = Math.max(25, Math.min(46, rect.width * 0.31));
    drawText(context, String(card.atomicNumber), base.x + base.width - 12, base.y + 35, "10px 'DM Mono', Consolas, monospace", "#a9bbb4", "right");
    drawText(context, card.symbol, base.x + base.width / 2, base.y + base.height * 0.54, `600 ${symbolFontSize}px 'Space Grotesk', 'Segoe UI', sans-serif`, "#f0f3ef");
    if (card.state === "correct" || card.state === "matched") {
      const nameFontSize = Math.max(10, Math.min(14, rect.width * 0.095));
      drawText(context, elementDatabase.getElementByAtomicNumber(card.atomicNumber).name, base.x + base.width / 2, base.y + base.height - 17, `600 ${nameFontSize}px 'DM Sans', 'Segoe UI', sans-serif`, base.style.accent);
    }
    context.restore();
  }

  function shuffleCards(cards, previousOrder = []) {
    if (!Array.isArray(cards)) throw new TypeError("Cards must be provided as an array.");
    if (!Array.isArray(previousOrder)) throw new TypeError("The previous card order must be an array.");

    const shuffledCards = cards.slice();
    for (let index = shuffledCards.length - 1; index > 0; index -= 1) {
      const swapIndex = Math.floor(Math.random() * (index + 1));
      [shuffledCards[index], shuffledCards[swapIndex]] = [shuffledCards[swapIndex], shuffledCards[index]];
    }
    if (
      shuffledCards.length > 1 &&
      previousOrder.length === shuffledCards.length &&
      shuffledCards.every((card, index) => card.id === previousOrder[index])
    ) {
      [shuffledCards[0], shuffledCards[1]] = [shuffledCards[1], shuffledCards[0]];
    }
    cards.splice(0, cards.length, ...shuffledCards);
    return cards;
  }

  function renderElementCard(context, card, rect, options = {}) {
    if (!card || card.type !== "element") throw new TypeError("An element card is required.");
    const visualState = options.visualState || card.state;
    validateVisualState(visualState);
    const base = drawCardBase(context, card, rect, visualState);
    const fontSize = Math.max(12, Math.min(22, rect.width * 0.16));
    const lineHeight = fontSize * 1.25;
    context.font = `600 ${fontSize}px 'DM Sans', 'Segoe UI', sans-serif`;
    const lines = wrapText(context, card.name, rect.width - 24, 2);
    const firstLineY = base.y + base.height * 0.54 - ((lines.length - 1) * lineHeight) / 2;
    lines.forEach((line, index) => {
      drawText(context, line, base.x + base.width / 2, firstLineY + index * lineHeight, context.font, "#f0f3ef");
    });
    context.restore();
  }

  function wrapText(context, text, maxWidth, maxLines) {
    const words = text.trim().split(/\s+/);
    const lines = [];
    let line = "";
    for (const word of words) {
      const nextLine = line ? `${line} ${word}` : word;
      if (line && context.measureText(nextLine).width > maxWidth) {
        lines.push(line);
        line = word;
      } else {
        line = nextLine;
      }
    }
    if (line) lines.push(line);
    if (lines.length > maxLines) {
      const visibleLines = lines.slice(0, maxLines);
      let lastLine = visibleLines[maxLines - 1];
      while (lastLine && context.measureText(`${lastLine}…`).width > maxWidth) {
        lastLine = lastLine.slice(0, -1);
      }
      visibleLines[maxLines - 1] = `${lastLine.trimEnd()}…`;
      return visibleLines;
    }
    return lines;
  }

  function renderPropertyCard(context, card, rect, options = {}) {
    if (!card || card.type !== "property") throw new TypeError("A property card is required.");
    const visualState = options.visualState || card.state;
    validateVisualState(visualState);
    const base = drawCardBase(context, card, rect, visualState);
    const fontSize = Math.max(9, Math.min(12, rect.width * 0.083));
    const lineHeight = fontSize * 1.35;
    const maxLines = Math.max(2, Math.floor((rect.height - 50) / lineHeight));
    context.font = `500 ${fontSize}px 'DM Sans', 'Segoe UI', sans-serif`;
    const lines = wrapText(context, card.text, rect.width - 26, maxLines);
    const firstLineY = base.y + base.height * 0.53 - ((lines.length - 1) * lineHeight) / 2;
    lines.forEach((line, index) => {
      drawText(context, line, base.x + base.width / 2, firstLineY + index * lineHeight, context.font, "#e0eae4");
    });
    context.restore();
  }

  function layoutCards(cards, area, options = {}) {
    if (!Array.isArray(cards)) throw new TypeError("Cards must be provided as an array.");
    if (
      !area ||
      !Number.isFinite(area.x) ||
      !Number.isFinite(area.y) ||
      !Number.isFinite(area.width) ||
      !Number.isFinite(area.height) ||
      area.width <= 0 ||
      area.height <= 0
    ) {
      throw new TypeError("A positive Canvas layout area is required.");
    }
    if (cards.length === 0) return [];

    const gap = options.gap === undefined ? 14 : options.gap;
    const minCardWidth = options.minCardWidth === undefined ? 104 : options.minCardWidth;
    const maxCardWidth = options.maxCardWidth === undefined ? 210 : options.maxCardWidth;
    const maxCardHeight = options.maxCardHeight === undefined ? 136 : options.maxCardHeight;
    const preferredColumns = cards.length <= 2 ? cards.length : cards.length <= 9 ? 3 : cards.length <= 16 ? 4 : 5;
    const fittingColumns = Math.max(1, Math.floor((area.width + gap) / (minCardWidth + gap)));
    const columns = Math.min(cards.length, preferredColumns, fittingColumns);
    const rows = Math.ceil(cards.length / columns);
    const cardWidth = Math.min(maxCardWidth, (area.width - gap * (columns - 1)) / columns);
    const availableRowHeight = (area.height - gap * (rows - 1)) / rows;
    const cardHeight = Math.max(1, Math.min(maxCardHeight, Math.max(72, cardWidth * 0.78), availableRowHeight));
    const gridWidth = columns * cardWidth + (columns - 1) * gap;
    const gridHeight = rows * cardHeight + (rows - 1) * gap;
    const startX = area.x + (area.width - gridWidth) / 2;
    const startY = area.y + (area.height - gridHeight) / 2;

    return cards.map((card, index) => {
      const column = index % columns;
      const row = Math.floor(index / columns);
      return {
        cardId: card.id,
        x: startX + column * (cardWidth + gap),
        y: startY + row * (cardHeight + gap),
        width: cardWidth,
        height: cardHeight,
        row,
        column,
      };
    });
  }

  function renderCards(context, cards, area, options = {}) {
    const layout = layoutCards(cards, area, options);
    layout.forEach((rect, index) => {
      const card = cards[index];
      const visualState = card.state === "normal"
        ? card.selectionProgress > 0.01
          ? "selected"
          : card.id === options.hoveredCardId || card.hoverProgress > 0.01
            ? "hovered"
            : "normal"
        : card.state;
      if (card.type === "symbol") renderSymbolCard(context, card, rect, { visualState });
      else if (card.type === "element") renderElementCard(context, card, rect, { visualState });
      else if (card.type === "property") renderPropertyCard(context, card, rect, { visualState });
      else throw new TypeError(`Unknown chemistry card type: ${card.type}`);
    });
    return layout;
  }

  window.ChemistryMatchCards = Object.freeze({
    visualStates: VISUAL_STATES,
    createSymbolCard,
    createElementCard,
    createPropertyCard,
    validateMatch,
    setCardVisualState,
    updateCardTransitions,
    shuffleCards,
    layoutCards,
    renderSymbolCard,
    renderElementCard,
    renderPropertyCard,
    renderCards,
  });
})();
