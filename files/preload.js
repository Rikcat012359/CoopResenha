const { contextBridge, ipcRenderer } = require("electron");

contextBridge.exposeInMainWorld("coopResenhaDesktop", Object.freeze({
  notify: (title, body) => ipcRenderer.invoke("coopresenha:notify", {
    title: String(title || "CoopResenha"),
    body: String(body || "")
  }),
  selectScreenSource: () => ipcRenderer.invoke("coopresenha:select-screen-source"),
  setFullscreen: enabled => ipcRenderer.invoke("coopresenha:set-fullscreen", Boolean(enabled)),
  onFullscreenChanged: callback => {
    if (typeof callback !== "function") return () => {};
    const listener = (_event, isFullscreen) => callback(Boolean(isFullscreen));
    ipcRenderer.on("coopresenha:fullscreen-changed", listener);
    return () => ipcRenderer.removeListener("coopresenha:fullscreen-changed", listener);
  }
}));
