const { app, BrowserWindow, shell, ipcMain, Notification, desktopCapturer, dialog, session } = require("electron");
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

  win.on("enter-full-screen", () => {
    if (!win.isDestroyed() && !win.webContents.isDestroyed()) {
      win.webContents.send("coopresenha:fullscreen-changed", true);
    }
  });
  win.on("leave-full-screen", () => {
    if (!win.isDestroyed() && !win.webContents.isDestroyed()) {
      win.webContents.send("coopresenha:fullscreen-changed", false);
    }
  });

  win.webContents.on("before-input-event", (event, input) => {
    if (input.type !== "keyDown" || input.isAutoRepeat) return;
    const isFullscreenShortcut = input.key === "F11"
      || (input.alt && (input.key === "Enter" || input.key === "Return"));
    if (!isFullscreenShortcut) return;
    event.preventDefault();
    win.setFullScreen(!win.isFullScreen());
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

function isTrustedAppMediaRequest(webContents, requestingUrl) {
  try {
    const expected = new URL(APP_URL);
    const currentUrl = new URL(webContents && webContents.getURL ? webContents.getURL() : "");
    const requestedUrl = new URL(requestingUrl || currentUrl.href);
    return currentUrl.origin === expected.origin && currentUrl.pathname.startsWith(expected.pathname)
      && requestedUrl.origin === expected.origin && requestedUrl.pathname.startsWith(expected.pathname);
  } catch (error) {
    return false;
  }
}

ipcMain.handle("coopresenha:set-fullscreen", async (event, enabled) => {
  const senderUrl = event.senderFrame && event.senderFrame.url || "";
  if (!isTrustedAppMediaRequest(event.sender, senderUrl)) {
    return { ok: false, error: "Origem não autorizada para controlar a janela." };
  }
  if (typeof enabled !== "boolean") {
    return { ok: false, error: "Estado de tela cheia inválido." };
  }
  const win = BrowserWindow.fromWebContents(event.sender);
  if (!win || win.isDestroyed()) {
    return { ok: false, error: "A janela do CoopResenha não está disponível." };
  }
  try {
    win.setFullScreen(enabled);
    return { ok: true, isFullScreen: win.isFullScreen() };
  } catch (error) {
    console.error("Falha ao alternar a tela cheia:", error);
    return { ok: false, error: "O Windows não conseguiu alterar o modo de tela cheia." };
  }
});

ipcMain.handle("coopresenha:select-screen-source", async (event) => {
  const senderUrl = event.senderFrame && event.senderFrame.url || "";
  if (!isTrustedAppMediaRequest(event.sender, senderUrl)) {
    return { ok: false, error: "Origem não autorizada para compartilhar a tela." };
  }

  try {
    const sources = await desktopCapturer.getSources({
      types: ["screen", "window"],
      thumbnailSize: { width: 0, height: 0 }
    });
    if (!sources.length) {
      return { ok: false, error: "O Windows não encontrou telas ou janelas para compartilhar." };
    }

    const buttons = sources.map((source, index) =>
      `${index + 1}. ${String(source.name || "Janela").slice(0, 55)}`
    );
    const cancelId = buttons.length;
    buttons.push("Cancelar");
    const options = {
      type: "question",
      title: "Compartilhar tela",
      message: "Escolha a tela ou janela que deseja compartilhar.",
      detail: "A captura só começa depois que você selecionar uma opção.",
      buttons,
      defaultId: cancelId,
      cancelId
    };
    const parent = BrowserWindow.fromWebContents(event.sender);
    const choice = parent && !parent.isDestroyed()
      ? await dialog.showMessageBox(parent, options)
      : await dialog.showMessageBox(options);

    if (choice.response < 0 || choice.response >= sources.length) {
      return { ok: false, cancelled: true };
    }
    const selected = sources[choice.response];
    return { ok: true, sourceId: selected.id, sourceName: String(selected.name || "Tela") };
  } catch (error) {
    console.error("Falha ao selecionar uma tela para compartilhar:", error);
    return { ok: false, error: "Não foi possível abrir o seletor de tela do Windows." };
  }
});

function configureMediaPermissions() {
  session.defaultSession.setPermissionCheckHandler((webContents, permission, requestingOrigin, details = {}) => {
    const trustedUrl = details.requestingUrl || (webContents && webContents.getURL ? webContents.getURL() : "");
    const trusted = isTrustedAppMediaRequest(webContents, trustedUrl)
      && requestingOrigin === new URL(APP_URL).origin;
    return trusted && ["media", "display-capture"].includes(permission);
  });

  session.defaultSession.setPermissionRequestHandler((webContents, permission, callback, details = {}) => {
    const requestingUrl = details.requestingUrl || (webContents && webContents.getURL ? webContents.getURL() : "");
    if (!isTrustedAppMediaRequest(webContents, requestingUrl)) return callback(false);
    if (permission === "media" || permission === "display-capture") return callback(true);
    return callback(false);
  });
}

function configureScreenCapture() {
  session.defaultSession.setDisplayMediaRequestHandler(async (request, callback) => {
    try {
      if (request.securityOrigin !== new URL(APP_URL).origin || request.userGesture !== true) {
        callback(null);
        return;
      }
      const sources = await desktopCapturer.getSources({
        types: ["screen", "window"],
        thumbnailSize: { width: 0, height: 0 }
      });
      if (!sources.length) {
        callback(null);
        return;
      }
      const buttons = sources.map((source, index) => `${index + 1}. ${String(source.name || "Janela").slice(0, 55)}`);
      const cancelId = buttons.length;
      buttons.push("Cancelar");
      const choice = await dialog.showMessageBox({
        type: "question",
        title: "Compartilhar tela",
        message: "Escolha a tela ou janela que deseja compartilhar.",
        detail: "A captura só começa depois que você selecionar uma opção.",
        buttons,
        defaultId: cancelId,
        cancelId
      });
      if (choice.response < 0 || choice.response >= sources.length) {
        callback(null);
        return;
      }
      callback({ video: sources[choice.response] });
    } catch (error) {
      console.error("Falha ao selecionar uma tela para compartilhar:", error);
      callback(null);
    }
  });
}

app.whenReady().then(() => {
  if (process.platform === "win32") app.setAppUserModelId(APP_ID);
  configureMediaPermissions();
  configureScreenCapture();
  createWindow();
  app.on("activate", () => {
    if (BrowserWindow.getAllWindows().length === 0) createWindow();
  });
});

app.on("window-all-closed", () => {
  if (process.platform !== "darwin") app.quit();
});
