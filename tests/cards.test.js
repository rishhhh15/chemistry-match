const assert = require("node:assert/strict");
const fs = require("node:fs");
const path = require("node:path");
const test = require("node:test");
const vm = require("node:vm");

const gameDirectory = path.resolve(__dirname, "..");
const window = {};
vm.runInNewContext(fs.readFileSync(path.join(gameDirectory, "elements.js"), "utf8"), { window });
vm.runInNewContext(fs.readFileSync(path.join(gameDirectory, "cards.js"), "utf8"), { window });
const elements = window.ChemistryElements;
const cards = window.ChemistryMatchCards;

function createCanvasContext() {
  const text = [];
  return {
    text,
    beginPath() {},
    moveTo() {},
    arcTo() {},
    closePath() {},
    fill() {},
    stroke() {},
    save() {},
    restore() {},
    measureText(value) { return { width: String(value).length * 6 }; },
    fillText(value) { text.push(String(value)); },
  };
}

test("symbol cards hide element names until the pair is correct", () => {
  const hydrogen = elements.getElementByAtomicNumber(1);
  const symbolCard = cards.createSymbolCard(hydrogen);
  const context = createCanvasContext();

  assert.equal(Object.hasOwn(symbolCard, "name"), false);
  cards.renderSymbolCard(context, symbolCard, { x: 0, y: 0, width: 140, height: 110 });
  assert.deepEqual(context.text, ["1", "H"]);
  assert.equal(context.text.includes(hydrogen.name), false);

  context.text.length = 0;
  cards.setCardVisualState(symbolCard, "correct");
  cards.renderSymbolCard(context, symbolCard, { x: 0, y: 0, width: 140, height: 110 });
  assert.equal(context.text.includes(hydrogen.name), true);
});

test("all level card pairs remain matchable after shuffling and wrong pairs reveal no answer", () => {
  const hydrogen = elements.getElementByAtomicNumber(1);
  const oxygen = elements.getElementByAtomicNumber(8);
  const matchingCards = [
    cards.createSymbolCard(hydrogen),
    cards.createElementCard(hydrogen),
    cards.createElementCard(oxygen),
    cards.createPropertyCard(oxygen, 0),
  ];
  const originalOrder = matchingCards.map((card) => card.id);
  cards.shuffleCards(matchingCards, originalOrder);

  assert.notDeepEqual(matchingCards.map((card) => card.id), originalOrder);
  assert.equal(new Set(matchingCards.map((card) => card.id)).size, originalOrder.length);
  assert.equal(cards.validateMatch(matchingCards.find((card) => card.type === "symbol"), matchingCards.find((card) => card.type === "element" && card.atomicNumber === 1)).isMatch, true);
  assert.equal(cards.validateMatch(matchingCards.find((card) => card.type === "element" && card.atomicNumber === 8), matchingCards.find((card) => card.type === "property")).isMatch, true);

  const firstShuffleOrder = matchingCards.map((card) => card.id);
  cards.shuffleCards(matchingCards, firstShuffleOrder);
  assert.notDeepEqual(matchingCards.map((card) => card.id), firstShuffleOrder);
  assert.equal(new Set(matchingCards.map((card) => card.id)).size, originalOrder.length);

  const incorrectPair = cards.validateMatch(
    matchingCards.find((card) => card.type === "symbol"),
    matchingCards.find((card) => card.type === "element" && card.atomicNumber === 8)
  );
  assert.equal(incorrectPair.isMatch, false);
  assert.equal(incorrectPair.feedback.includes(hydrogen.name), false);
  assert.equal(incorrectPair.feedback.includes(oxygen.name), false);
});

test("every element symbol/name and name/property pair remains valid", () => {
  elements.getAllElements().forEach((element) => {
    const symbolCard = cards.createSymbolCard(element);
    const elementCard = cards.createElementCard(element);
    assert.equal(cards.validateMatch(symbolCard, elementCard).isMatch, true, element.name);

    element.properties.forEach((_, propertyIndex) => {
      const propertyCard = cards.createPropertyCard(element, propertyIndex);
      assert.equal(cards.validateMatch(elementCard, propertyCard).isMatch, true, `${element.name} property ${propertyIndex}`);
    });
  });
});
