const installButton = document.querySelector("#install-game");
const installDialog = document.querySelector("#install-dialog");
const installSteps = document.querySelector("#install-steps");
const installMessage = document.querySelector("#install-message");
const confirmInstall = document.querySelector("#confirm-install");
const closeInstall = document.querySelector("#close-install");

const isStandalone = window.matchMedia("(display-mode: standalone)").matches || window.navigator.standalone === true;
const isIos = /iphone|ipad|ipod/i.test(navigator.userAgent);
let deferredInstallPrompt = null;
let refreshing = false;

document.documentElement.classList.toggle("is-standalone", isStandalone);
if (installButton) installButton.hidden = isStandalone;

window.addEventListener("beforeinstallprompt", (event) => {
  event.preventDefault();
  deferredInstallPrompt = event;
  if (installButton) installButton.hidden = false;
});

installButton?.addEventListener("click", () => {
  const canPrompt = Boolean(deferredInstallPrompt);
  installSteps.hidden = canPrompt || !isIos;
  confirmInstall.hidden = !canPrompt;
  installMessage.textContent = canPrompt
    ? "Instalala para jugar a pantalla completa y abrirla desde su propio icono."
    : isIos
      ? "Tendras pantalla completa, icono propio y acceso incluso sin conexion."
      : "Abre el menu de tu navegador y elige Instalar aplicacion o Añadir a pantalla de inicio.";
  installDialog?.showModal();
});

confirmInstall?.addEventListener("click", async () => {
  if (!deferredInstallPrompt) return;
  deferredInstallPrompt.prompt();
  await deferredInstallPrompt.userChoice;
  deferredInstallPrompt = null;
  installDialog?.close();
});

closeInstall?.addEventListener("click", () => installDialog?.close());

window.addEventListener("appinstalled", () => {
  deferredInstallPrompt = null;
  if (installButton) installButton.hidden = true;
  installDialog?.close();
});

if ("serviceWorker" in navigator) {
  window.addEventListener("load", async () => {
    try {
      const registration = await navigator.serviceWorker.register("/sw.js?v=7");

      const activateWaitingWorker = () => registration.waiting?.postMessage({ type: "SKIP_WAITING" });
      activateWaitingWorker();

      registration.addEventListener("updatefound", () => {
        const worker = registration.installing;
        worker?.addEventListener("statechange", () => {
          if (worker.state === "installed" && navigator.serviceWorker.controller) activateWaitingWorker();
        });
      });

      document.addEventListener("visibilitychange", () => {
        if (document.visibilityState === "visible") registration.update();
      });
    } catch (error) {
      console.warn("No se pudo registrar el service worker de Fruit Merge.", error);
    }
  });

  navigator.serviceWorker.addEventListener("controllerchange", () => {
    if (refreshing) return;
    refreshing = true;
    window.location.reload();
  });
}
