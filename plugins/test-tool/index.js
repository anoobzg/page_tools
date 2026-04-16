/**
 * Test plugin — verifies the shell can load a module and run UI logic.
 */

function createPanel() {
  const root = document.createElement("div");
  root.className = "plugin-panel";
  root.innerHTML = `
    <h2>Test Tool</h2>
    <p>Enter any non-empty text and click Verify. This plugin only checks that the shell loads and runs plugin code.</p>
    <div class="plugin-field">
      <label for="test-input">Value</label>
      <input id="test-input" class="plugin-input" type="text" placeholder="Type something…" autocomplete="off" />
      <button type="button" class="plugin-btn" id="test-verify">Verify</button>
    </div>
    <div id="test-result" class="plugin-result" hidden></div>
  `;

  const input = root.querySelector("#test-input");
  const btn = root.querySelector("#test-verify");
  const result = root.querySelector("#test-result");

  function showResult(ok, text) {
    result.hidden = false;
    result.className = `plugin-result ${ok ? "ok" : "fail"}`;
    result.textContent = text;
  }

  btn.addEventListener("click", () => {
    const v = input.value.trim();
    if (v.length > 0) {
      showResult(true, `OK — non-empty value (${v.length} characters).`);
    } else {
      showResult(false, "Failed — value must not be empty.");
    }
  });

  return root;
}

let panel = null;

export default {
  id: "test-tool",

  mount(container) {
    panel = createPanel();
    container.appendChild(panel);
  },

  unmount(container) {
    if (panel && panel.parentNode === container) {
      container.removeChild(panel);
    }
    panel = null;
  },
};
