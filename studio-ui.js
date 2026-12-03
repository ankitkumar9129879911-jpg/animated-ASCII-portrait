(() => {
  "use strict";
  const $ = (id) => document.getElementById(id);
  const sendKey = (key) => window.dispatchEvent(new KeyboardEvent("keydown", { key, bubbles: true }));
  $("theme-toggle").addEventListener("click", () => sendKey("t"));
  $("replay").addEventListener("click", () => sendKey("r"));
  $("save").addEventListener("click", () => sendKey("s"));
  $("calibrate").addEventListener("click", () => sendKey("c"));
  const modeColour = $("mode-colour"), modeMono = $("mode-mono"), modeCustom = $("mode-custom");
  const customPicker = $("custom-colour");
  const DEFAULT_CUSTOM_COLOR = "#d6fa72";
  customPicker.value = localStorage.getItem("ascii-custom-color") || DEFAULT_CUSTOM_COLOR;
  const setMode = (mode) => {
    window.setPortraitColorMode(mode);
    [[modeColour, "image"], [modeMono, "mono"], [modeCustom, "custom"]].forEach(([button, value]) => {
      button.classList.toggle("active", mode === value);
      button.setAttribute("aria-pressed", String(mode === value));
    });
  };
  setMode(localStorage.getItem("ascii-color-mode") || "image");
  modeColour.addEventListener("click", () => setMode("image"));
  modeMono.addEventListener("click", () => setMode("mono"));
  modeCustom.addEventListener("click", () => setMode("custom"));
  customPicker.addEventListener("input", () => window.setPortraitCustomColor(customPicker.value));
  let zoom = 1;
  const zoomLabel = $("zoom-level");
  const paintZoom = (value) => { zoom = Math.max(0.5, Math.min(2, value)); window.setPortraitZoom(zoom); zoomLabel.textContent = `${Math.round(zoom * 100)}%`; };
  $("zoom-in").addEventListener("click", () => paintZoom(zoom + 0.1));

  const animationModal = $("animation-modal");
  const animationWheel = $("animation-wheel");
  const selectedAnimationName = $("selected-animation-name");
  const landingStyles = [
    ["face","Face first","👤"], ["top","Top down","⬇️"], ["bottom","Bottom up","⬆️"],
    ["left","Left sweep","⬅️"], ["right","Right sweep","➡️"], ["center","Center burst","💥"],
    ["spiral","Spiral","🌀"], ["scatter","Scatter","✳️"], ["scan","Scan lines","📡"],
    ["wave","Wave","〰️"], ["zoom","Zoom reveal","🔍"], ["curtain","Curtain","🎭"],
    ["fade","Soft fade","🌫️"], ["matrix","Matrix rain","💻"], ["diagonal","Diagonal","📐"]
  ];
  let selectedAnimation = localStorage.getItem("ascii-landing-animation") || "face";
  const styleName = (id) => (landingStyles.find(([key]) => key === id) || landingStyles[0])[1];
  const renderWheel = () => {
    animationWheel.querySelectorAll(".wheel-choice").forEach((node) => node.remove());
    const small = window.matchMedia("(max-width: 520px)").matches;
    const radius = small ? 111 : 137;
    landingStyles.forEach(([id, name, icon], index) => {
      const angle = (index / landingStyles.length) * Math.PI * 2 - Math.PI / 2;
      const button = document.createElement("button");
      button.type = "button"; button.className = "wheel-choice";
      button.innerHTML = `<span class="wheel-icon">${icon}</span><small>${String(index + 1).padStart(2, "0")}</small>`;
      button.title = name; button.setAttribute("aria-label", name);
      button.setAttribute("aria-pressed", String(selectedAnimation === id));
      button.classList.toggle("active", selectedAnimation === id);
      button.style.left = `calc(50% + ${Math.cos(angle) * radius}px)`;
      button.style.top = `calc(50% + ${Math.sin(angle) * radius}px)`;
      button.addEventListener("click", () => {
        selectedAnimation = id;
        selectedAnimationName.textContent = `${icon} ${name}`;
        window.setLandingAnimation(id);
        renderWheel();
      });
      animationWheel.appendChild(button);
    });
    selectedAnimationName.textContent = `${(landingStyles.find(([key]) => key === selectedAnimation) || landingStyles[0])[2]} ${styleName(selectedAnimation)}`;
  };
  const openAnimationWheel = () => { renderWheel(); animationModal.hidden = false; };
  const closeAnimationWheel = () => { animationModal.hidden = true; };
  $("landing-picker").addEventListener("click", openAnimationWheel);
  $("animation-close").addEventListener("click", closeAnimationWheel);
  $("animation-done").addEventListener("click", closeAnimationWheel);
  $("animation-preview").addEventListener("click", () => {
    window.setLandingAnimation(selectedAnimation);
    closeAnimationWheel();
  });
  animationModal.addEventListener("click", (event) => { if (event.target === animationModal) closeAnimationWheel(); });
  window.addEventListener("resize", () => { if (!animationModal.hidden) renderWheel(); });
  window.addEventListener("keydown", (event) => { if (event.key === "Escape" && !animationModal.hidden) closeAnimationWheel(); });
  $("zoom-out").addEventListener("click", () => paintZoom(zoom - 0.1));
  window.addEventListener("portraitzoom", (event) => { zoom = event.detail; zoomLabel.textContent = `${Math.round(zoom * 100)}%`; });

  // Restore every user-adjustable studio control without reloading or losing the photo.
  const resetButton = document.createElement("button");
  resetButton.className = "mini-button";
  resetButton.id = "reset-settings";
  resetButton.type = "button";
  resetButton.textContent = "↺ Reset";
  resetButton.title = "Restore all studio settings and effects to their defaults";
  $("save").insertAdjacentElement("afterend", resetButton);
  resetButton.addEventListener("click", () => {
    if (localStorage.getItem("ascii-theme") === "paper") sendKey("t");
    localStorage.setItem("ascii-theme", "dark");
    customPicker.value = DEFAULT_CUSTOM_COLOR;
    window.setPortraitCustomColor(DEFAULT_CUSTOM_COLOR);
    setMode("image");
    paintZoom(1);
    selectedAnimation = "face";
    window.setLandingAnimation("face");
    renderWheel();
    closeAnimationWheel();
    sendKey("r");
    const toast = $("toast");
    toast.textContent = "All settings and effects restored to defaults.";
    toast.hidden = false;
    clearTimeout(resetButton._toastTimer);
    resetButton._toastTimer = setTimeout(() => { toast.hidden = true; }, 2600);
  });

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