const MAX_LAYERS = 10;
const MIN_LAYERS = 3;
const STORAGE_KEY = "petit-palais-layer-architect:v1";

/**
 * Create a stable unique id for a layer instance.
 * @param {string} layerId
 * @returns {{ uid: string, id: string }}
 */
function createLayerInstance(layerId) {
  const uniquePart =
    typeof crypto !== "undefined" && crypto.randomUUID
      ? crypto.randomUUID()
      : `${Date.now()}-${Math.random().toString(36).slice(2, 9)}`;

  return {
    uid: `${layerId}-${uniquePart}`,
    id: layerId,
  };
}

/**
 * Encode a stack order into a shareable recipe string.
 * @param {string[]} stackIds
 * @returns {string}
 */
function encodeRecipe(stackIds) {
  const joined = stackIds.join(">");
  const encoded =
    typeof btoa === "function"
      ? btoa(joined)
      : Buffer.from(joined, "utf8").toString("base64");

  return encoded.replace(/\+/g, "-").replace(/\//g, "_").replace(/=+$/g, "");
}

/**
 * Sum live metrics for the current stack.
 * @param {{ id: string }[]} stack
 * @param {Map<string, { calories: number, height: number, category: string }>} layerMap
 * @returns {{ calories: number, height: number, count: number, balance: number }}
 */
function calculateTotals(stack, layerMap) {
  const totals = stack.reduce(
    (accumulator, layerInstance) => {
      const layer = layerMap.get(layerInstance.id);

      if (!layer) {
        return accumulator;
      }

      accumulator.calories += layer.calories;
      accumulator.height += layer.height;
      accumulator.count += 1;
      accumulator.categories.add(layer.category);
      return accumulator;
    },
    {
      calories: 0,
      height: 0,
      count: 0,
      categories: new Set(),
    },
  );

  const balance = totals.count
    ? Math.min(100, Math.round((totals.categories.size / totals.count) * 140))
    : 0;

  return {
    calories: totals.calories,
    height: totals.height,
    count: totals.count,
    balance,
  };
}

/**
 * Move an item within an array without mutating the source.
 * @template T
 * @param {T[]} items
 * @param {number} fromIndex
 * @param {number} toIndex
 * @returns {T[]}
 */
function reorderArray(items, fromIndex, toIndex) {
  const copy = [...items];
  const [item] = copy.splice(fromIndex, 1);
  copy.splice(toIndex, 0, item);
  return copy;
}

/**
 * Show a toast message in the shared toast region.
 * @param {string} message
 * @param {"success" | "warning" | "info"} [variant="success"]
 */
function toast(message, variant = "success") {
  const region = document.getElementById("toast-region");

  if (!region) {
    return;
  }

  const toastElement = document.createElement("div");
  toastElement.className = `toast toast--${variant}`;
  toastElement.textContent = message;
  region.appendChild(toastElement);

  requestAnimationFrame(() => {
    toastElement.classList.add("toast--visible");
  });

  window.setTimeout(() => {
    toastElement.classList.remove("toast--visible");
    window.setTimeout(() => toastElement.remove(), 240);
  }, 2600);
}

/**
 * Copy text to the clipboard with a browser fallback.
 * @param {string} text
 * @returns {Promise<void>}
 */
async function copyText(text) {
  if (navigator.clipboard?.writeText) {
    await navigator.clipboard.writeText(text);
    return;
  }

  const textArea = document.createElement("textarea");
  textArea.value = text;
  textArea.setAttribute("readonly", "");
  textArea.style.position = "absolute";
  textArea.style.left = "-9999px";
  document.body.appendChild(textArea);
  textArea.select();
  document.execCommand("copy");
  document.body.removeChild(textArea);
}

/**
 * Trigger a client-side JSON download for the current recipe.
 * @param {string} filename
 * @param {unknown} payload
 */
function downloadJson(filename, payload) {
  const blob = new Blob([JSON.stringify(payload, null, 2)], {
    type: "application/json",
  });
  const url = URL.createObjectURL(blob);
  const anchor = document.createElement("a");
  anchor.href = url;
  anchor.download = filename;
  anchor.style.display = "none";
  document.body.appendChild(anchor);
  anchor.click();
  document.body.removeChild(anchor);
  window.setTimeout(() => URL.revokeObjectURL(url), 1000);
}

/**
 * Build a printable UTC timestamp string.
 * @returns {string}
 */
function timestampLabel() {
  return new Date().toLocaleString(undefined, {
    dateStyle: "medium",
    timeStyle: "short",
  });
}

window.PetitPalaisUtils = {
  MAX_LAYERS,
  MIN_LAYERS,
  STORAGE_KEY,
  createLayerInstance,
  encodeRecipe,
  calculateTotals,
  reorderArray,
  toast,
  copyText,
  downloadJson,
  timestampLabel,
};
