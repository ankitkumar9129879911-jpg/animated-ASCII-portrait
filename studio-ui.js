(() => {
  "use strict";
  const $ = (id) => document.getElementById(id);
  const sendKey = (key) => window.dispatchEvent(new KeyboardEvent("keydown", { key, bubbles: true }));
  $("theme-toggle").addEventListener("click", () => sendKey("t"));
  $("replay").addEventListener("click", () => sendKey("r"));
  $("save").addEventListener("click", () => sendKey("s"));
  $("calibrate").addEventListener("click", () => sendKey("c"));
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