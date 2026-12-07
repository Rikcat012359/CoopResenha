const { app, BrowserWindow, shell, ipcMain, Notification } = require("electron");
const path = require("node:path");

const APP_URL = "https://rikcat012359.github.io/CoopResenha/";
const APP_ID = "br.coopresenha.desktop";

function createWindow() {
  const win = new BrowserWindow({
    width: 1180,
    height: 780,
    minWidth: 360,
    minHeight: 560,
    title: "CoopResenha",
    autoHideMenuBar: true,
    backgroundColor: "#10131b",
    webPreferences: {
      preload: path.join(__dirname, "preload.js"),
      nodeIntegration: false,
      contextIsolation: true,
      sandbox: true
    }
  });

  win.loadURL(APP_URL);

  win.webContents.setWindowOpenHandler(({ url }) => {
    if (url.startsWith("https://") || url.startsWith("http://")) {
      shell.openExternal(url);
    }
    return { action: "deny" };
  });
}

ipcMain.handle("coopresenha:notify", async (event, payload = {}) => {
  const senderUrl = event.senderFrame && event.senderFrame.url || "";
  if (!senderUrl.startsWith(APP_URL)) {
    return { ok: false, error: "Origem não autorizada para notificações." };
  }

  if (!Notification.isSupported()) {
    return { ok: false, error: "Este Windows não oferece suporte a notificações nativas neste ambiente." };
  }

  const title = String(payload.title || "CoopResenha").slice(0, 90);
  const body = String(payload.body || "").slice(0, 240);

  try {
    const notice = new Notification({ title, body });
    notice.on("click", () => {
      const win = BrowserWindow.fromWebContents(event.sender);
      if (!win || win.isDestroyed()) return;
      if (win.isMinimized()) win.restore();
      win.show();
      win.focus();
    });
    notice.show();
    return { ok: true };
  } catch (error) {
    console.error("Falha ao criar notificação nativa:", error);
    return { ok: false, error: "O Windows não conseguiu exibir a notificação." };
  }
});

app.whenReady().then(() => {
  if (process.platform === "win32") app.setAppUserModelId(APP_ID);
  createWindow();
  app.on("activate", () => {
    if (BrowserWindow.getAllWindows().length === 0) createWindow();
  });
});

app.on("window-all-closed", () => {
  if (process.platform !== "darwin") app.quit();
});
