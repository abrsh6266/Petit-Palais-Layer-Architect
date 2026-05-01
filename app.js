(() => {
  const { DEFAULT_STACK, LAYER_LIBRARY, NAME_PARTS, PRESET_RECIPES } =
    window.PetitPalaisData;
  const {
    MAX_LAYERS,
    MIN_LAYERS,
    STORAGE_KEY,
    calculateTotals,
    copyText,
    createLayerInstance,
    downloadJson,
    encodeRecipe,
    reorderArray,
    timestampLabel,
    toast,
  } = window.PetitPalaisUtils;

  const SCALE = 4.2;
  const FLIP_SELECTOR = "[data-flip-key]";
  const layerMap = new Map(LAYER_LIBRARY.map((layer) => [layer.id, layer]));
  const presetsById = new Map(
    PRESET_RECIPES.map((preset) => [preset.id, preset]),
  );

  const refs = {
    root: document.documentElement,
    body: document.body,
    addLayerForm: document.getElementById("add-layer-form"),
    layerSelect: document.getElementById("layer-select"),
    layerList: document.getElementById("layer-list"),
    dessertStack: document.getElementById("dessert-stack"),
    presetRibbon: document.getElementById("preset-ribbon"),
    dessertTitle: document.getElementById("experience-title"),
    chefNote: document.getElementById("chef-note"),
    recipeCode: document.getElementById("recipe-code"),
    recipeStatus: document.getElementById("recipe-status"),
    layerCountChip: document.getElementById("layer-count-chip"),
    metricLayers: document.getElementById("metric-layers"),
    metricHeight: document.getElementById("metric-height"),
    metricCalories: document.getElementById("metric-calories"),
    metricBalance: document.getElementById("metric-balance"),
    themeToggle: document.getElementById("theme-toggle"),
    soundToggle: document.getElementById("sound-toggle"),
    undoButton: document.getElementById("undo-button"),
    sidebar: document.getElementById("sidebar"),
    sparkleField: document.getElementById("sparkle-field"),
    printCard: document.getElementById("print-card"),
  };

  const state = loadState();
  let audioContext;

  init();

  function init() {
    buildSelectOptions();
    ensureValidState();
    syncTheme();
    renderPresetRibbon();
    renderSparkles();
    bindEvents();
    renderApp();
  }

  function loadState() {
    const fallback = {
      stack: DEFAULT_STACK.map(createLayerInstance),
      selectedLayerId: DEFAULT_STACK[1],
      selectedPresetId: "",
      theme: "light",
      soundOn: false,
      drawerOpen: false,
      history: [],
      chefNote: "",
    };

    try {
      const saved = localStorage.getItem(STORAGE_KEY);

      if (!saved) {
        return fallback;
      }

      const parsed = JSON.parse(saved);
      const stack = Array.isArray(parsed.stack)
        ? parsed.stack
            .map((layer) => {
              if (typeof layer === "string") {
                return createLayerInstance(layer);
              }

              if (layer?.id && layerMap.has(layer.id) && layer.uid) {
                return layer;
              }

              return null;
            })
            .filter(Boolean)
        : fallback.stack;

      return {
        ...fallback,
        ...parsed,
        stack,
        history: Array.isArray(parsed.history) ? parsed.history : [],
        selectedLayerId: layerMap.has(parsed.selectedLayerId)
          ? parsed.selectedLayerId
          : fallback.selectedLayerId,
      };
    } catch (error) {
      console.warn("Unable to restore saved recipe.", error);
      return fallback;
    }
  }

  function bindEvents() {
    refs.addLayerForm.addEventListener("submit", (event) => {
      event.preventDefault();
      addLayer(refs.layerSelect.value || state.selectedLayerId);
    });

    refs.layerSelect.addEventListener("change", (event) => {
      state.selectedLayerId = event.target.value;
      persistState();
    });

    document.addEventListener("click", async (event) => {
      const actionTarget = event.target.closest("[data-action]");

      if (!actionTarget) {
        return;
      }

      const action = actionTarget.dataset.action;

      switch (action) {
        case "toggle-theme":
          toggleTheme();
          break;
        case "toggle-sound":
          toggleSound();
          break;
        case "toggle-drawer":
          toggleDrawer();
          break;
        case "suggest-chef":
          buildChefSuggestion();
          break;
        case "undo":
          undoLastAction();
          break;
        case "copy-code":
          await handleRecipeCopy();
          break;
        case "download-json":
          downloadRecipe();
          break;
        case "print-recipe":
          printRecipe();
          break;
        case "apply-preset":
          applyPreset(actionTarget.dataset.presetId);
          break;
        case "move-layer-up":
          moveLayer(actionTarget.dataset.uid, -1);
          break;
        case "move-layer-down":
          moveLayer(actionTarget.dataset.uid, 1);
          break;
        case "delete-layer":
          removeLayer(actionTarget.dataset.uid);
          break;
        default:
          break;
      }
    });

    window.addEventListener("resize", () => {
      if (window.innerWidth > 980 && state.drawerOpen) {
        state.drawerOpen = false;
        syncDrawer();
      }
    });
  }

  function ensureValidState() {
    state.stack = state.stack.filter((layer) => layerMap.has(layer.id));

    if (state.stack.length < MIN_LAYERS) {
      state.stack = DEFAULT_STACK.map(createLayerInstance);
    }

    if (state.stack.length > MAX_LAYERS) {
      state.stack = state.stack.slice(0, MAX_LAYERS);
    }

    if (!state.chefNote) {
      state.chefNote = generateChefNote(state.stack);
    }

    refs.layerSelect.value = state.selectedLayerId;
  }

  function buildSelectOptions() {
    refs.layerSelect.innerHTML = LAYER_LIBRARY.map(
      (layer) =>
        `<option value="${layer.id}">${layer.name} | ${layer.height} mm | ${layer.calories} kcal</option>`,
    ).join("");
  }

  function renderPresetRibbon() {
    refs.presetRibbon.innerHTML = PRESET_RECIPES.map((preset) => {
      const isActive = preset.id === state.selectedPresetId;

      return `
      <button
        class="preset-chip${isActive ? " is-active" : ""}"
        type="button"
        data-action="apply-preset"
        data-preset-id="${preset.id}"
      >
        <span>${preset.name}</span>
      </button>
    `;
    }).join("");
  }

  function renderSparkles() {
    const sparkles = Array.from({ length: 18 }, (_, index) => {
      const left = 8 + ((index * 17) % 82);
      const top = 6 + ((index * 13) % 74);
      const delay = (index % 6) * 0.38;
      const duration = 2.6 + (index % 4) * 0.3;
      const size = index % 3 === 0 ? 0.8 : 0.55;

      return `<span class="sparkle" style="left:${left}%;top:${top}%;animation-delay:${delay}s;animation-duration:${duration}s;--sparkle-size:${size}rem"></span>`;
    });

    refs.sparkleField.innerHTML = sparkles.join("");
  }

  function renderApp() {
    const totals = calculateTotals(state.stack, layerMap);
    const code = encodeRecipe(state.stack.map((layer) => layer.id));
    const dessertName = generateDessertName(state.stack, totals);

    refs.dessertTitle.textContent = dessertName;
    refs.chefNote.textContent = state.chefNote;
    refs.metricLayers.textContent = String(totals.count);
    refs.metricHeight.textContent = `${totals.height} mm`;
    refs.metricCalories.textContent = `${totals.calories} kcal`;
    refs.metricBalance.textContent = `${totals.balance}%`;
    refs.layerCountChip.textContent = `${totals.count} ${totals.count === 1 ? "layer" : "layers"}`;
    refs.recipeStatus.textContent = `${totals.height} mm profile`;
    refs.recipeCode.value = code;
    refs.undoButton.disabled = state.history.length === 0;

    renderPresetRibbon();
    renderStack();
    renderLayerList();
    renderPrintCard(dessertName, totals, code);
    updateHeaderButtons();
    syncDrawer();
    persistState();
  }

  function renderStack() {
    refs.dessertStack.innerHTML = state.stack
      .map((layerInstance, index) => {
        const layer = layerMap.get(layerInstance.id);
        const layerHeight = `${Math.max(18, layer.height * SCALE)}px`;
        const width = `${Math.max(76, layer.width - (state.stack.length - index - 1) * 0.9)}%`;

        return `
        <div
          class="dessert-layer layer--${layer.id}"
          data-uid="${layerInstance.uid}"
          data-flip-key="stack-${layerInstance.uid}"
          aria-label="${layer.name}"
          style="height:${layerHeight}; width:${width};"
        >
          <span class="sr-only">${layer.name}</span>
        </div>
      `;
      })
      .join("");
  }

  function renderLayerList() {
    refs.layerList.innerHTML = state.stack
      .map((layerInstance, index) => {
        const layer = layerMap.get(layerInstance.id);
        const isFirst = index === 0;
        const isLast = index === state.stack.length - 1;
        const deleteDisabled = state.stack.length <= MIN_LAYERS;

        return `
        <li class="layer-row" data-uid="${layerInstance.uid}" data-flip-key="list-${layerInstance.uid}">
          <div class="layer-row__swatch" style="background:${layer.preview};"></div>
          <div class="layer-row__copy">
            <p class="layer-row__title">${layer.name}</p>
            <p class="layer-row__meta">${layer.category} | ${layer.height} mm | ${layer.calories} kcal</p>
          </div>
          <div class="layer-row__controls">
            <button
              class="icon-button"
              type="button"
              data-action="move-layer-up"
              data-uid="${layerInstance.uid}"
              title="Move layer down toward the base"
              aria-label="Move layer down toward the base"
              ${isFirst ? "disabled" : ""}
            >
              &uarr;
            </button>
            <button
              class="icon-button"
              type="button"
              data-action="move-layer-down"
              data-uid="${layerInstance.uid}"
              title="Move layer up toward the crown"
              aria-label="Move layer up toward the crown"
              ${isLast ? "disabled" : ""}
            >
              &darr;
            </button>
            <button
              class="icon-button icon-button--danger"
              type="button"
              data-action="delete-layer"
              data-uid="${layerInstance.uid}"
              title="Delete layer"
              aria-label="Delete layer"
              ${deleteDisabled ? "disabled" : ""}
            >
              &times;
            </button>
          </div>
        </li>
      `;
      })
      .join("");
  }

  /**
   * Add a new dessert layer.
   * @param {string} type
   */
  function addLayer(type) {
    if (!layerMap.has(type)) {
      toast("Select a layer before adding.", "warning");
      return;
    }

    if (state.stack.length >= MAX_LAYERS) {
      toast("The mille-feuille is already at its 10 layer limit.", "warning");
      return;
    }

    const newLayer = createLayerInstance(type);
    const previousPositions = captureFlipPositions();
    pushHistory();
    state.selectedPresetId = "";
    state.stack = [...state.stack, newLayer];
    state.chefNote = generateChefNote(state.stack);
    renderApp();
    applyFlip(previousPositions);
    markLayerEntering(newLayer.uid);
    emitSparkleBurst();
    ping(554, 0.07);
  }

  function moveLayer(uid, direction) {
    const index = state.stack.findIndex((layer) => layer.uid === uid);
    const nextIndex = index + direction;

    if (index === -1 || nextIndex < 0 || nextIndex >= state.stack.length) {
      return;
    }

    const previousPositions = captureFlipPositions();
    pushHistory();
    state.selectedPresetId = "";
    state.stack = reorderArray(state.stack, index, nextIndex);
    state.chefNote = generateChefNote(state.stack);
    renderApp();
    applyFlip(previousPositions);
    ping(448, 0.05);
  }

  function removeLayer(uid) {
    if (state.stack.length <= MIN_LAYERS) {
      toast(
        "A signature mille-feuille needs at least three layers.",
        "warning",
      );
      return;
    }

    const stackElement = refs.dessertStack.querySelector(`[data-uid="${uid}"]`);
    const listElement = refs.layerList.querySelector(`[data-uid="${uid}"]`);

    if (stackElement) {
      stackElement.classList.add("is-exiting");
    }

    if (listElement) {
      listElement.classList.add("is-exiting");
    }

    pushHistory();
    state.selectedPresetId = "";

    window.setTimeout(() => {
      const previousPositions = captureFlipPositions();
      state.stack = state.stack.filter((layer) => layer.uid !== uid);
      state.chefNote = generateChefNote(state.stack);
      renderApp();
      applyFlip(previousPositions);
      ping(330, 0.05);
    }, 220);
  }

  function applyPreset(presetId) {
    const preset = presetsById.get(presetId);

    if (!preset) {
      return;
    }

    const previousPositions = captureFlipPositions();
    pushHistory();
    state.selectedPresetId = preset.id;
    state.stack = preset.stack.map(createLayerInstance);
    state.chefNote = preset.note;
    renderApp();
    applyFlip(previousPositions);
    markAllLayersEntering();
    emitSparkleBurst(10);
    ping(660, 0.08);
  }

  function buildChefSuggestion() {
    const count = randomInteger(4, 7);
    const base = ["puff"];
    const middlePool = LAYER_LIBRARY.filter((layer) => layer.id !== "puff");
    const suggestion = [...base];

    while (suggestion.length < count - 1) {
      const candidate = middlePool[randomInteger(0, middlePool.length - 1)].id;
      const previous = suggestion[suggestion.length - 1];

      if (candidate !== previous || Math.random() > 0.65) {
        suggestion.push(candidate);
      }
    }

    suggestion.push("puff");

    const previousPositions = captureFlipPositions();
    pushHistory();
    state.selectedPresetId = "";
    state.stack = suggestion.map(createLayerInstance);
    state.chefNote = generateChefSuggestionNote(suggestion);
    renderApp();
    applyFlip(previousPositions);
    markAllLayersEntering();
    emitSparkleBurst(12);
    ping(740, 0.09);
  }

  function undoLastAction() {
    const snapshot = state.history.pop();

    if (!snapshot) {
      toast("There is nothing to undo yet.", "info");
      renderApp();
      return;
    }

    const previousPositions = captureFlipPositions();
    state.stack = snapshot.stack.map((layer) => ({
      uid: layer.uid,
      id: layer.id,
    }));
    state.selectedPresetId = snapshot.selectedPresetId;
    state.chefNote = snapshot.chefNote;
    renderApp();
    applyFlip(previousPositions);
    ping(420, 0.05);
  }

  async function handleRecipeCopy() {
    try {
      await copyText(refs.recipeCode.value);
      toast("Recipe code copied.");
      emitSparkleBurst(8);
      ping(880, 0.06);
    } catch (error) {
      console.error("Unable to copy recipe code.", error);
      toast("Copy failed in this browser.", "warning");
    }
  }

  function downloadRecipe() {
    const totals = calculateTotals(state.stack, layerMap);
    const dessertName = generateDessertName(state.stack, totals);
    const payload = {
      name: dessertName,
      chefNote: state.chefNote,
      generatedAt: timestampLabel(),
      recipeCode: refs.recipeCode.value,
      totals,
      layers: state.stack.map((layerInstance, index) => {
        const layer = layerMap.get(layerInstance.id);
        return {
          order: index + 1,
          id: layer.id,
          name: layer.name,
          category: layer.category,
          height: layer.height,
          calories: layer.calories,
        };
      }),
    };

    downloadJson(
      `${dessertName.toLowerCase().replace(/\s+/g, "-")}.json`,
      payload,
    );
    toast("Recipe JSON downloaded.");
  }

  function printRecipe() {
    renderPrintCard(
      refs.dessertTitle.textContent,
      calculateTotals(state.stack, layerMap),
      refs.recipeCode.value,
    );
    window.print();
  }

  function toggleTheme() {
    state.theme = state.theme === "light" ? "dark" : "light";
    syncTheme();
    renderApp();
  }

  function toggleSound() {
    state.soundOn = !state.soundOn;
    updateHeaderButtons();
    persistState();
    toast(
      state.soundOn
        ? "Kitchen sound cues enabled."
        : "Kitchen sound cues muted.",
      "info",
    );
  }

  function toggleDrawer() {
    if (window.innerWidth > 980) {
      return;
    }

    state.drawerOpen = !state.drawerOpen;
    syncDrawer();
  }

  function syncTheme() {
    refs.root.dataset.theme = state.theme;
    updateHeaderButtons();
  }

  function syncDrawer() {
    refs.body.classList.toggle("drawer-open", state.drawerOpen);
    const drawerButton = document.querySelector(".drawer-toggle");

    if (drawerButton) {
      drawerButton.setAttribute("aria-expanded", String(state.drawerOpen));
    }
  }

  function updateHeaderButtons() {
    refs.themeToggle.classList.toggle("is-active", state.theme === "dark");
    refs.soundToggle.classList.toggle("is-active", state.soundOn);
    refs.themeToggle.querySelector(".icon-toggle__label").textContent =
      state.theme === "dark" ? "Night" : "Mode";
    refs.soundToggle.querySelector(".icon-toggle__label").textContent =
      state.soundOn ? "On" : "Sound";
  }

  function renderPrintCard(dessertName, totals, code) {
    refs.printCard.innerHTML = `
    <div class="print-card__inner">
      <p class="print-card__eyebrow">Petit Palais Layer Architect</p>
      <h1>${dessertName}</h1>
      <p class="print-card__note">${state.chefNote}</p>
      <div class="print-card__metrics">
        <p><strong>Layers:</strong> ${totals.count}</p>
        <p><strong>Height:</strong> ${totals.height} mm</p>
        <p><strong>Calories:</strong> ${totals.calories} kcal</p>
        <p><strong>Recipe Code:</strong> ${code}</p>
      </div>
      <ol class="print-card__list">
        ${state.stack
          .map((layerInstance) => {
            const layer = layerMap.get(layerInstance.id);
            return `<li>${layer.name} - ${layer.height} mm - ${layer.calories} kcal</li>`;
          })
          .join("")}
      </ol>
      <p class="print-card__stamp">Generated ${timestampLabel()}</p>
    </div>
  `;
  }

  function captureFlipPositions() {
    const positions = new Map();

    document.querySelectorAll(FLIP_SELECTOR).forEach((element) => {
      positions.set(element.dataset.flipKey, element.getBoundingClientRect());
    });

    return positions;
  }

  function applyFlip(previousPositions) {
    document.querySelectorAll(FLIP_SELECTOR).forEach((element) => {
      const previous = previousPositions.get(element.dataset.flipKey);

      if (!previous) {
        return;
      }

      const next = element.getBoundingClientRect();
      const deltaX = previous.left - next.left;
      const deltaY = previous.top - next.top;

      if (!deltaX && !deltaY) {
        return;
      }

      element.animate(
        [
          {
            transform: `translate(${deltaX}px, ${deltaY}px)`,
          },
          {
            transform: "translate(0, 0)",
          },
        ],
        {
          duration: 360,
          easing: "cubic-bezier(.22, 1, .36, 1)",
        },
      );
    });
  }

  function markLayerEntering(uid) {
    document.querySelectorAll(`[data-uid="${uid}"]`).forEach((element) => {
      element.classList.add("is-entering");
      window.setTimeout(() => element.classList.remove("is-entering"), 650);
    });
  }

  function markAllLayersEntering() {
    document.querySelectorAll(".dessert-layer").forEach((element, index) => {
      window.setTimeout(() => {
        element.classList.add("is-entering");
        window.setTimeout(() => element.classList.remove("is-entering"), 650);
      }, index * 45);
    });
  }

  function emitSparkleBurst(amount = 6) {
    const sparkles = Array.from({ length: amount }, (_, index) => {
      const sparkle = document.createElement("span");
      sparkle.className = "sparkle sparkle--burst";
      sparkle.style.left = `${36 + Math.random() * 28}%`;
      sparkle.style.top = `${16 + Math.random() * 52}%`;
      sparkle.style.setProperty(
        "--sparkle-size",
        `${0.5 + Math.random() * 0.55}rem`,
      );
      sparkle.style.animationDelay = `${index * 0.04}s`;
      return sparkle;
    });

    sparkles.forEach((sparkle) => refs.sparkleField.appendChild(sparkle));
    window.setTimeout(() => {
      sparkles.forEach((sparkle) => sparkle.remove());
    }, 1200);
  }

  function pushHistory() {
    state.history.push({
      stack: state.stack.map((layer) => ({ uid: layer.uid, id: layer.id })),
      selectedPresetId: state.selectedPresetId,
      chefNote: state.chefNote,
    });

    if (state.history.length > 25) {
      state.history.shift();
    }
  }

  function persistState() {
    const payload = {
      stack: state.stack,
      selectedLayerId: state.selectedLayerId,
      selectedPresetId: state.selectedPresetId,
      theme: state.theme,
      soundOn: state.soundOn,
      history: state.history,
      chefNote: state.chefNote,
    };

    try {
      localStorage.setItem(STORAGE_KEY, JSON.stringify(payload));
    } catch (error) {
      console.warn("Unable to persist recipe state.", error);
    }
  }

  function generateDessertName(stack, totals) {
    const opener = NAME_PARTS.openers[totals.count % NAME_PARTS.openers.length];
    const middle = stack.length
      ? NAME_PARTS.middles[
          stack.reduce(
            (sum, layer, index) => sum + layer.id.length + index,
            0,
          ) % NAME_PARTS.middles.length
        ]
      : NAME_PARTS.middles[0];
    const ending =
      NAME_PARTS.endings[
        (totals.calories + totals.height) % NAME_PARTS.endings.length
      ];

    return `${opener} ${middle} ${ending}`;
  }

  function generateChefNote(stack) {
    const topLayer = layerMap.get(stack[stack.length - 1]?.id);
    const bottomLayer = layerMap.get(stack[0]?.id);

    if (!topLayer || !bottomLayer) {
      return "A composed mille-feuille with pastry lift and soft cream contrast.";
    }

    return `${topLayer.name} crowns a ${bottomLayer.name.toLowerCase()} foundation for a polished finish.`;
  }

  function generateChefSuggestionNote(stackIds) {
    const hero = layerMap.get(stackIds[randomInteger(1, stackIds.length - 2)]);
    const closing = layerMap.get(stackIds[stackIds.length - 1]);

    return `${hero.name} leads this suggestion, framed with ${closing.name.toLowerCase()} for a crisp final bite.`;
  }

  function ping(frequency, gainValue) {
    if (!state.soundOn) {
      return;
    }

    if (!audioContext) {
      const AudioContextConstructor =
        window.AudioContext || window.webkitAudioContext;

      if (!AudioContextConstructor) {
        return;
      }

      audioContext = new AudioContextConstructor();
    }

    const oscillator = audioContext.createOscillator();
    const gain = audioContext.createGain();
    oscillator.type = "triangle";
    oscillator.frequency.value = frequency;
    gain.gain.value = gainValue;
    oscillator.connect(gain);
    gain.connect(audioContext.destination);
    oscillator.start();
    gain.gain.exponentialRampToValueAtTime(
      0.0001,
      audioContext.currentTime + 0.18,
    );
    oscillator.stop(audioContext.currentTime + 0.18);
  }

  function randomInteger(min, max) {
    return Math.floor(Math.random() * (max - min + 1)) + min;
  }
})();
