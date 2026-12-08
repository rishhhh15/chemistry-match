(() => {
  const elements = [
    {
      atomicNumber: 1,
      name: "Hydrogen",
      symbol: "H",
      standardAtomicMass: 1.008,
      category: "nonmetal",
      properties: ["Gas at room temperature", "Usually forms diatomic H₂ molecules"],
      description: "The lightest element and the most abundant element in the universe; hydrogen is found in water and stars.",
    },
    {
      atomicNumber: 2,
      name: "Helium",
      symbol: "He",
      standardAtomicMass: 4.002602,
      category: "noble gas",
      properties: ["Monatomic gas at room temperature", "Has the lowest boiling point of any element"],
      description: "A very unreactive gas used to fill balloons and cool some scientific equipment to very low temperatures.",
    },
    {
      atomicNumber: 3,
      name: "Lithium",
      symbol: "Li",
      standardAtomicMass: 6.94,
      category: "alkali metal",
      properties: ["Soft, silvery solid", "Least dense metal"],
      description: "A light, reactive metal used in rechargeable batteries; it must be handled and stored appropriately.",
    },
    {
      atomicNumber: 4,
      name: "Beryllium",
      symbol: "Be",
      standardAtomicMass: 9.0121831,
      category: "alkaline earth metal",
      properties: ["Hard, low-density solid metal", "Dust and many compounds are toxic"],
      description: "A stiff, lightweight metal used in specialized alloys and equipment; beryllium dust is hazardous.",
    },
    {
      atomicNumber: 5,
      name: "Boron",
      symbol: "B",
      standardAtomicMass: 10.81,
      category: "metalloid",
      properties: ["Hard, brittle solid", "Used in borosilicate glass and some detergents"],
      description: "A metalloid whose compounds are useful in heat-resistant glass, ceramics, and plant nutrition.",
    },
    {
      atomicNumber: 6,
      name: "Carbon",
      symbol: "C",
      standardAtomicMass: 12.011,
      category: "nonmetal",
      properties: ["Forms several allotropes, including diamond and graphite", "Can form four covalent bonds"],
      description: "A versatile element that forms the structural basis of organic molecules and is found in all known life.",
    },
    {
      atomicNumber: 7,
      name: "Nitrogen",
      symbol: "N",
      standardAtomicMass: 14.007,
      category: "nonmetal",
      properties: ["Colorless gas at room temperature", "Makes up about 78% of Earth's dry atmosphere as N₂"],
      description: "Nitrogen is essential to proteins and DNA; atmospheric nitrogen gas is relatively unreactive because of its strong triple bond.",
    },
    {
      atomicNumber: 8,
      name: "Oxygen",
      symbol: "O",
      standardAtomicMass: 15.999,
      category: "nonmetal",
      properties: ["O₂ is a colorless gas at room temperature", "Supports combustion but is not itself flammable"],
      description: "Oxygen is needed for aerobic respiration and combines with many elements to form oxides.",
    },
    {
      atomicNumber: 9,
      name: "Fluorine",
      symbol: "F",
      standardAtomicMass: 18.998403163,
      category: "halogen",
      properties: ["Pale yellow, diatomic gas at room temperature", "Most electronegative element"],
      description: "A highly reactive halogen; fluorine gas and many fluorine compounds require careful specialist handling.",
    },
    {
      atomicNumber: 10,
      name: "Neon",
      symbol: "Ne",
      standardAtomicMass: 20.1797,
      category: "noble gas",
      properties: ["Monatomic gas at room temperature", "Glows reddish-orange in an electrical discharge"],
      description: "A very unreactive gas best known for its bright glow in signs and discharge tubes.",
    },
    {
      atomicNumber: 11,
      name: "Sodium",
      symbol: "Na",
      standardAtomicMass: 22.98976928,
      category: "alkali metal",
      properties: ["Soft, silvery solid metal", "Reacts vigorously with water"],
      description: "A reactive metal whose ions are important in nerve signals; sodium and chlorine form common table salt.",
    },
    {
      atomicNumber: 12,
      name: "Magnesium",
      symbol: "Mg",
      standardAtomicMass: 24.305,
      category: "alkaline earth metal",
      properties: ["Lightweight, silvery solid metal", "Burns with an intense white light"],
      description: "A light structural metal and an essential component of chlorophyll, the pigment plants use in photosynthesis.",
    },
    {
      atomicNumber: 13,
      name: "Aluminium",
      symbol: "Al",
      standardAtomicMass: 26.9815385,
      category: "post-transition metal",
      properties: ["Low-density, silvery solid metal", "A thin oxide layer helps protect it from further corrosion"],
      description: "A lightweight, widely recycled metal used in transport, construction, packaging, and electrical applications.",
    },
    {
      atomicNumber: 14,
      name: "Silicon",
      symbol: "Si",
      standardAtomicMass: 28.085,
      category: "metalloid",
      properties: ["Hard, brittle solid at room temperature", "A semiconductor used in electronic devices"],
      description: "Silicon is abundant in Earth's crust, mainly in silica and silicate minerals; it is distinct from silicone polymers.",
    },
    {
      atomicNumber: 15,
      name: "Phosphorus",
      symbol: "P",
      standardAtomicMass: 30.973761998,
      category: "nonmetal",
      properties: ["Has several allotropes, including white and red phosphorus", "Phosphate groups are part of DNA and ATP"],
      description: "An essential element in living things, phosphorus occurs in bones and teeth as well as in DNA and energy-transfer molecules.",
    },
    {
      atomicNumber: 16,
      name: "Sulfur",
      symbol: "S",
      standardAtomicMass: 32.06,
      category: "nonmetal",
      properties: ["Yellow solid at room temperature", "Occurs in sulfide and sulfate minerals"],
      description: "A yellow nonmetal used to make sulfuric acid and found in some proteins and many minerals.",
    },
    {
      atomicNumber: 17,
      name: "Chlorine",
      symbol: "Cl",
      standardAtomicMass: 35.45,
      category: "halogen",
      properties: ["Yellow-green, diatomic gas at room temperature", "Forms chloride ions and salts such as sodium chloride"],
      description: "A reactive halogen whose compounds are widely used in water treatment and manufacturing; chlorine gas is toxic.",
    },
    {
      atomicNumber: 18,
      name: "Argon",
      symbol: "Ar",
      standardAtomicMass: 39.948,
      category: "noble gas",
      properties: ["Monatomic gas at room temperature", "About 0.93% of Earth's dry atmosphere by volume"],
      description: "A very unreactive atmospheric gas used where a protective inert atmosphere is useful, such as some welding processes.",
    },
    {
      atomicNumber: 19,
      name: "Potassium",
      symbol: "K",
      standardAtomicMass: 39.0983,
      category: "alkali metal",
      properties: ["Soft, silvery solid metal", "Reacts vigorously with water"],
      description: "A reactive metal whose ions are essential for normal cell function and electrical signaling in nerves and muscles.",
    },
    {
      atomicNumber: 20,
      name: "Calcium",
      symbol: "Ca",
      standardAtomicMass: 40.078,
      category: "alkaline earth metal",
      properties: ["Silvery solid metal", "Calcium compounds are major components of bones and teeth"],
      description: "An alkaline earth metal; calcium ions also help with muscle contraction, cell signaling, and other biological processes.",
    },
    {
      atomicNumber: 21,
      name: "Scandium",
      symbol: "Sc",
      standardAtomicMass: 44.955908,
      category: "transition metal",
      properties: ["Silvery solid metal", "Added in small amounts to some aluminium alloys"],
      description: "A relatively light transition metal used in specialized alloys and some high-intensity lighting.",
    },
    {
      atomicNumber: 22,
      name: "Titanium",
      symbol: "Ti",
      standardAtomicMass: 47.867,
      category: "transition metal",
      properties: ["High strength-to-weight ratio", "A stable oxide layer gives it strong corrosion resistance"],
      description: "A strong, light metal used in aircraft, medical implants, and equipment exposed to corrosive environments.",
    },
    {
      atomicNumber: 23,
      name: "Vanadium",
      symbol: "V",
      standardAtomicMass: 50.9415,
      category: "transition metal",
      properties: ["Can form compounds in several oxidation states", "Small additions can strengthen some steels"],
      description: "A transition metal used in alloys and in some rechargeable battery chemistries.",
    },
    {
      atomicNumber: 24,
      name: "Chromium",
      symbol: "Cr",
      standardAtomicMass: 51.9961,
      category: "transition metal",
      properties: ["Hard, lustrous metal", "Chromium helps give stainless steel its corrosion resistance"],
      description: "A transition metal used in stainless steel and plating; its compounds can have different colors and properties.",
    },
    {
      atomicNumber: 25,
      name: "Manganese",
      symbol: "Mn",
      standardAtomicMass: 54.938044,
      category: "transition metal",
      properties: ["Hard, brittle solid metal", "Used in steelmaking and rechargeable battery materials"],
      description: "A transition metal important in steel production and required in small amounts by many organisms.",
    },
    {
      atomicNumber: 26,
      name: "Iron",
      symbol: "Fe",
      standardAtomicMass: 55.845,
      category: "transition metal",
      properties: ["Ferromagnetic at room temperature", "Reacts with oxygen and moisture to form rust"],
      description: "A widely used metal and the main component of steel; iron is also found in hemoglobin, which carries oxygen in blood.",
    },
    {
      atomicNumber: 27,
      name: "Cobalt",
      symbol: "Co",
      standardAtomicMass: 58.933194,
      category: "transition metal",
      properties: ["Ferromagnetic at room temperature", "Used in some battery cathodes and blue pigments"],
      description: "A hard transition metal used in heat-resistant alloys; cobalt is also the central atom in vitamin B₁₂.",
    },
    {
      atomicNumber: 28,
      name: "Nickel",
      symbol: "Ni",
      standardAtomicMass: 58.6934,
      category: "transition metal",
      properties: ["Ferromagnetic at room temperature", "Used in corrosion-resistant alloys and some batteries"],
      description: "A transition metal valued in stainless steels and other alloys; contact with some nickel compounds can cause allergy.",
    },
    {
      atomicNumber: 29,
      name: "Copper",
      symbol: "Cu",
      standardAtomicMass: 63.546,
      category: "transition metal",
      properties: ["Excellent electrical and thermal conductor", "Reddish-orange metal at room temperature"],
      description: "A ductile metal widely used in electrical wiring, plumbing, and alloys such as bronze and brass.",
    },
    {
      atomicNumber: 30,
      name: "Zinc",
      symbol: "Zn",
      standardAtomicMass: 65.38,
      category: "transition metal",
      properties: ["Bluish-silver solid metal", "Coatings of zinc can protect steel from corrosion"],
      description: "A metal used to galvanize steel and make brass; zinc is also an essential trace nutrient.",
    },
    {
      atomicNumber: 31,
      name: "Gallium",
      symbol: "Ga",
      standardAtomicMass: 69.723,
      category: "post-transition metal",
      properties: ["Melts at about 29.76 °C", "Gallium compounds are used in semiconductors"],
      description: "A soft metal that can melt just above room temperature; gallium arsenide is used in some optoelectronic devices.",
    },
    {
      atomicNumber: 32,
      name: "Germanium",
      symbol: "Ge",
      standardAtomicMass: 72.630,
      category: "metalloid",
      properties: ["Brittle solid at room temperature", "A semiconductor used in electronics and infrared optics"],
      description: "A metalloid used in fiber-optic systems, infrared lenses, and specialized electronic components.",
    },
    {
      atomicNumber: 33,
      name: "Arsenic",
      symbol: "As",
      standardAtomicMass: 74.921595,
      category: "metalloid",
      properties: ["The common gray allotrope is a brittle solid", "Many arsenic compounds are highly toxic"],
      description: "A metalloid found in minerals and used in a few specialized materials; arsenic and many of its compounds are poisonous.",
    },
    {
      atomicNumber: 34,
      name: "Selenium",
      symbol: "Se",
      standardAtomicMass: 78.971,
      category: "nonmetal",
      properties: ["Some forms conduct electricity better when illuminated", "Needed in very small amounts by many organisms"],
      description: "A nonmetal used in glassmaking and electronics; too much selenium can be harmful.",
    },
    {
      atomicNumber: 35,
      name: "Bromine",
      symbol: "Br",
      standardAtomicMass: 79.904,
      category: "halogen",
      properties: ["Reddish-brown liquid at typical room temperature", "Produces reddish-brown vapor and is corrosive"],
      description: "One of only two elements that are liquid near room temperature; bromine compounds have uses in materials and chemistry.",
    },
    {
      atomicNumber: 36,
      name: "Krypton",
      symbol: "Kr",
      standardAtomicMass: 83.798,
      category: "noble gas",
      properties: ["Monatomic gas at room temperature", "Present in Earth's atmosphere in trace amounts"],
      description: "A very unreactive gas used in some lamps, flashes, and specialized lighting.",
    },
    {
      atomicNumber: 47,
      name: "Silver",
      symbol: "Ag",
      standardAtomicMass: 107.8682,
      category: "transition metal",
      properties: ["Highest electrical conductivity of any element", "Tarnishes when silver reacts with sulfur-containing compounds"],
      description: "A reflective, workable metal used in jewelry, electronics, and some antimicrobial applications.",
    },
    {
      atomicNumber: 53,
      name: "Iodine",
      symbol: "I",
      standardAtomicMass: 126.90447,
      category: "halogen",
      properties: ["Dark solid at room temperature that forms violet vapor when heated", "Iodide is needed to make thyroid hormones"],
      description: "A halogen required in small dietary amounts; iodized salt is one way iodine is added to food.",
    },
    {
      atomicNumber: 79,
      name: "Gold",
      symbol: "Au",
      standardAtomicMass: 196.966569,
      category: "transition metal",
      properties: ["Highly malleable and ductile", "Resists corrosion in air and water"],
      description: "A dense, relatively unreactive metal used in jewelry, electronics, and dentistry.",
    },
    {
      atomicNumber: 80,
      name: "Mercury",
      symbol: "Hg",
      standardAtomicMass: 200.592,
      category: "transition metal",
      properties: ["Liquid at typical room temperature", "Mercury and its vapors are toxic"],
      description: "A dense metal that is liquid near room temperature; mercury exposure can damage the nervous system.",
    },
    {
      atomicNumber: 82,
      name: "Lead",
      symbol: "Pb",
      standardAtomicMass: 207.2,
      category: "post-transition metal",
      properties: ["Dense, soft solid metal", "Lead exposure is toxic, especially to developing nervous systems"],
      description: "A heavy metal formerly common in paints and pipes; its toxicity has led to restrictions on many uses.",
    },
  ];

  function validateDatabase(entries) {
    const atomicNumbers = new Set();
    const symbols = new Set();
    const names = new Set();

    entries.forEach((element) => {
      const symbolKey = element.symbol.toLowerCase();
      const nameKey = element.name.toLowerCase();
      if (atomicNumbers.has(element.atomicNumber)) {
        throw new Error(`Duplicate atomic number in element database: ${element.atomicNumber}`);
      }
      if (symbols.has(symbolKey)) {
        throw new Error(`Duplicate chemical symbol in element database: ${element.symbol}`);
      }
      if (names.has(nameKey)) {
        throw new Error(`Duplicate element name in element database: ${element.name}`);
      }
      if (!Number.isInteger(element.atomicNumber) || element.atomicNumber < 1) {
        throw new Error(`Invalid atomic number for element: ${element.name}`);
      }
      if (typeof element.symbol !== "string" || !/^[A-Z][a-z]?$/.test(element.symbol)) {
        throw new Error(`Invalid chemical symbol for element: ${element.name}`);
      }
      if (!Number.isFinite(element.standardAtomicMass) || element.standardAtomicMass <= 0) {
        throw new Error(`Invalid standard atomic mass for element: ${element.name}`);
      }
      if (!Array.isArray(element.properties) || element.properties.length < 2) {
        throw new Error(`At least two educational properties are required for element: ${element.name}`);
      }
      if (element.properties.some((property) => typeof property !== "string" || !property.trim())) {
        throw new Error(`Invalid educational property for element: ${element.name}`);
      }
      if (typeof element.description !== "string" || !element.description.trim()) {
        throw new Error(`Missing educational description for element: ${element.name}`);
      }
      atomicNumbers.add(element.atomicNumber);
      symbols.add(symbolKey);
      names.add(nameKey);
    });
  }

  validateDatabase(elements);

  elements.forEach((element) => {
    Object.freeze(element.properties);
    Object.freeze(element);
  });
  Object.freeze(elements);

  const byAtomicNumber = new Map(elements.map((element) => [element.atomicNumber, element]));
  const bySymbol = new Map(elements.map((element) => [element.symbol.toLowerCase(), element]));
  const byName = new Map(elements.map((element) => [element.name.toLowerCase(), element]));

  function getElementByAtomicNumber(atomicNumber) {
    return Number.isInteger(atomicNumber) ? byAtomicNumber.get(atomicNumber) || null : null;
  }

  function getElementBySymbol(symbol) {
    return typeof symbol === "string" ? bySymbol.get(symbol.trim().toLowerCase()) || null : null;
  }

  function getElementByName(name) {
    return typeof name === "string" ? byName.get(name.trim().toLowerCase()) || null : null;
  }

  function getAllElements() {
    return elements.slice();
  }

  function getRandomElements(count, random = Math.random) {
    if (!Number.isInteger(count) || count < 0 || count > elements.length) {
      throw new RangeError(`Element selection count must be an integer from 0 to ${elements.length}.`);
    }
    if (typeof random !== "function") {
      throw new TypeError("The random source must be a function.");
    }

    const selection = elements.slice();
    for (let index = 0; index < count; index += 1) {
      const randomValue = random();
      if (!Number.isFinite(randomValue) || randomValue < 0 || randomValue >= 1) {
        throw new RangeError("The random source must return a number from 0 inclusive to 1 exclusive.");
      }
      const swapIndex = index + Math.floor(randomValue * (selection.length - index));
      [selection[index], selection[swapIndex]] = [selection[swapIndex], selection[index]];
    }
    return selection.slice(0, count);
  }

  window.ChemistryElements = Object.freeze({
    count: elements.length,
    atomicMassUnit: "u",
    getElementByAtomicNumber,
    getElementBySymbol,
    getElementByName,
    getAllElements,
    getRandomElements,
  });
})();
