const { contextBridge, ipcRenderer } = require("electron");

contextBridge.exposeInMainWorld("coopResenhaDesktop", Object.freeze({
  notify: (title, body) => ipcRenderer.invoke("coopresenha:notify", {
    title: String(title || "CoopResenha"),
    body: String(body || "")
  }),
  selectScreenSource: () => ipcRenderer.invoke("coopresenha:select-screen-source")
}));
