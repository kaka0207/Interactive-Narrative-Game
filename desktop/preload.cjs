const { contextBridge } = require("electron");

function markDesktopDocument() {
  document.documentElement.dataset.desktopApp = "true";
}

if (document.readyState === "loading") {
  window.addEventListener("DOMContentLoaded", markDesktopDocument, { once: true });
} else {
  markDesktopDocument();
}

contextBridge.exposeInMainWorld("desktopApp", {
  isDesktop: true,
});
