/**
 * Shell app: loads plugin registry, renders navigation, mounts plugins via dynamic import.
 */

const registryUrl = new URL("../plugins/registry.json", import.meta.url);

let registry = { plugins: [] };
let currentPlugin = null;
let currentModule = null;

const toolListEl = document.getElementById("tool-list");
const toolHostEl = document.getElementById("tool-host");
const placeholderEl = document.getElementById("tool-placeholder");

function pluginModuleUrl(id) {
  return new URL(`../plugins/${id}/index.js`, import.meta.url);
}

function setHash(id) {
  const next = id ? `#/${id}` : "#/";
  if (window.location.hash !== next) {
    window.location.hash = next;
  }
}

function getHashId() {
  const h = window.location.hash.replace(/^#\/?/, "").trim();
  return h || null;
}

function showLoadError(message) {
  toolHostEl.innerHTML = "";
  const div = document.createElement("div");
  div.className = "tool-error";
  div.textContent = message;
  toolHostEl.appendChild(div);
}

async function unmountCurrent() {
  if (currentPlugin && typeof currentPlugin.unmount === "function") {
    try {
      currentPlugin.unmount(toolHostEl);
    } catch (e) {
      console.error(e);
    }
  }
  currentPlugin = null;
  currentModule = null;
  toolHostEl.innerHTML = "";
}

function updateActiveNav(activeId) {
  toolListEl.querySelectorAll(".tool-link").forEach((btn) => {
    btn.classList.toggle("is-active", btn.dataset.pluginId === activeId);
  });
}

async function mountPlugin(id) {
  const meta = registry.plugins.find((p) => p.id === id);
  if (!meta) {
    showLoadError(`Unknown tool: ${id}`);
    return;
  }

  await unmountCurrent();

  try {
    const mod = await import(pluginModuleUrl(id));
    const plugin = mod.default;
    if (!plugin || typeof plugin.mount !== "function") {
      showLoadError(`Plugin "${id}" must export default with mount().`);
      return;
    }
    currentModule = mod;
    currentPlugin = plugin;
    toolHostEl.innerHTML = "";
    plugin.mount(toolHostEl);
    updateActiveNav(id);
    toolHostEl.focus({ preventScroll: true });
  } catch (err) {
    console.error(err);
    showLoadError(`Failed to load plugin "${id}": ${err.message}`);
  }
}

function renderNav() {
  toolListEl.innerHTML = "";
  for (const p of registry.plugins) {
    const li = document.createElement("li");
    const btn = document.createElement("button");
    btn.type = "button";
    btn.className = "tool-link";
    btn.dataset.pluginId = p.id;
    btn.textContent = p.title;
    btn.title = p.description || p.title;
    btn.addEventListener("click", () => {
      setHash(p.id);
      mountPlugin(p.id);
    });
    li.appendChild(btn);
    toolListEl.appendChild(li);
  }
}

async function init() {
  try {
    const res = await fetch(registryUrl);
    if (!res.ok) throw new Error(`${res.status} ${res.statusText}`);
    registry = await res.json();
  } catch (e) {
    console.error(e);
    toolListEl.innerHTML = "";
    showLoadError(`Could not load plugin registry: ${e.message}`);
    return;
  }

  if (!Array.isArray(registry.plugins) || registry.plugins.length === 0) {
    showLoadError("Registry has no plugins.");
    return;
  }

  renderNav();

  window.addEventListener("hashchange", () => {
    const id = getHashId();
    if (id) mountPlugin(id);
    else {
      unmountCurrent();
      updateActiveNav(null);
    }
  });

  const initial = getHashId();
  if (initial) {
    await mountPlugin(initial);
  } else {
    updateActiveNav(null);
  }
}

init();
