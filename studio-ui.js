(() => {
  "use strict";
  const $ = (id) => document.getElementById(id);
  const sendKey = (key) => window.dispatchEvent(new KeyboardEvent("keydown", { key, bubbles: true }));
  $("theme-toggle").addEventListener("click", () => sendKey("t"));
  $("replay").addEventListener("click", () => sendKey("r"));
  $("save").addEventListener("click", () => sendKey("s"));
  $("calibrate").addEventListener("click", () => sendKey("c"));
  const modeColour = $("mode-colour"), modeMono = $("mode-mono");
  const setMode = (mode) => {
    window.setPortraitColorMode(mode);
    modeColour.classList.toggle("active", mode === "image"); modeMono.classList.toggle("active", mode === "mono");
    modeColour.setAttribute("aria-pressed", String(mode === "image")); modeMono.setAttribute("aria-pressed", String(mode === "mono"));
  };
  setMode(localStorage.getItem("ascii-color-mode") || "image");
  modeColour.addEventListener("click", () => setMode("image"));
  modeMono.addEventListener("click", () => setMode("mono"));
  let zoom = 1;
  const zoomLabel = $("zoom-level");
  const paintZoom = (value) => { zoom = Math.max(0.5, Math.min(2, value)); window.setPortraitZoom(zoom); zoomLabel.textContent = `${Math.round(zoom * 100)}%`; };
  $("zoom-in").addEventListener("click", () => paintZoom(zoom + 0.1));
  $("zoom-out").addEventListener("click", () => paintZoom(zoom - 0.1));
  window.addEventListener("portraitzoom", (event) => { zoom = event.detail; zoomLabel.textContent = `${Math.round(zoom * 100)}%`; });
  document.querySelectorAll(".studio-dock button,.studio-dock label,.topbar button").forEach((el) => {
    el.addEventListener("pointerdown", (event) => event.stopPropagation());
    el.addEventListener("click", (event) => event.stopPropagation());
  });
  let dragDepth = 0;
  window.addEventListener("dragenter", (event) => { event.preventDefault(); dragDepth++; document.body.classList.add("dragging"); });
  window.addEventListener("dragleave", (event) => { event.preventDefault(); dragDepth = Math.max(0, dragDepth - 1); if (!dragDepth) document.body.classList.remove("dragging"); });
  window.addEventListener("drop", () => { dragDepth = 0; document.body.classList.remove("dragging"); });
  $("picker").addEventListener("change", (event) => {
    const file = event.target.files && event.target.files[0];
    if (file && !file.type.startsWith("image/")) {
      const toast = $("toast"); toast.textContent = "Please choose a supported image file."; toast.hidden = false;
    }
  });
  if (localStorage.getItem("ascii-theme") === "paper") document.body.dataset.theme = "paper";
})();