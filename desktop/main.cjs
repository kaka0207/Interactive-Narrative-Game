const { app, BrowserWindow, dialog, session } = require("electron");
const { spawn } = require("node:child_process");

app.disableHardwareAcceleration();
app.commandLine.appendSwitch("disable-gpu");
const fs = require("node:fs");
const path = require("node:path");

const projectRoot = path.resolve(__dirname, "..");
const appIcon = path.join(projectRoot, "desktop", "oran-chronicle.ico");
const gamePort = Number(process.env.GAME_PORT || 3010);
const asrPort = Number(process.env.ASR_PORT || 8080);
const gameUrl = `http://127.0.0.1:${gamePort}/`;

let mainWindow = null;
let gameProcess = null;

function delay(milliseconds) {
  return new Promise((resolve) => setTimeout(resolve, milliseconds));
}

async function isReady(url) {
  try {
    const response = await fetch(url, { signal: AbortSignal.timeout(2000) });
    return response.ok;
  } catch {
    return false;
  }
}

async function waitForReady(url, timeoutMilliseconds) {
  const deadline = Date.now() + timeoutMilliseconds;
  while (Date.now() < deadline) {
    if (await isReady(url)) return;
    await delay(500);
  }
  throw new Error(`服务未在预期时间内启动：${url}`);
}

function spawnHidden(command, args, options = {}) {
  return spawn(command, args, {
    cwd: projectRoot,
    env: process.env,
    windowsHide: true,
    stdio: "ignore",
    ...options,
  });
}

async function ensureAsrServer() {
  const healthUrl = `http://127.0.0.1:${asrPort}/health`;
  if (await isReady(healthUrl)) return;

  const script = path.join(projectRoot, "scripts", "start-asr.ps1");
  if (!fs.existsSync(script)) throw new Error(`找不到本地 ASR 启动脚本：${script}`);

  await new Promise((resolve, reject) => {
    const child = spawnHidden("powershell.exe", [
      "-NoProfile",
      "-ExecutionPolicy",
      "Bypass",
      "-File",
      script,
    ]);
    child.once("error", reject);
    child.once("exit", (code) => {
      if (code === 0) resolve();
      else reject(new Error(`本地 ASR 服务启动失败，退出码：${code}`));
    });
  });

  await waitForReady(healthUrl, 30000);
}

async function ensureGameServer() {
  if (await isReady(gameUrl)) return;

  const hasBuild = fs.existsSync(path.join(projectRoot, ".next", "BUILD_ID"));
  const command = process.platform === "win32" ? "npm.cmd" : "npm";
  const args = hasBuild
    ? ["run", "start", "--", "--hostname", "127.0.0.1", "--port", String(gamePort)]
    : ["run", "dev", "--", "--hostname", "127.0.0.1", "--port", String(gamePort)];
  gameProcess = spawnHidden(command, args, { shell: process.platform === "win32" });
  gameProcess.once("error", (error) => {
    console.error("无法启动 Next.js 服务", error);
  });
  await waitForReady(gameUrl, 30000);
}

function createWindow() {
  session.defaultSession.setPermissionRequestHandler((_webContents, permission, callback) => {
    callback(permission === "media");
  });

  mainWindow = new BrowserWindow({
    width: 1280,
    height: 900,
    minWidth: 960,
    minHeight: 680,
    title: "?????????",
    icon: appIcon,
    backgroundColor: "#171716",
    titleBarStyle: "hidden",
    titleBarOverlay: {
      color: "#171816",
      symbolColor: "#e8dfd1",
      height: 32,
    },
    autoHideMenuBar: true,
    webPreferences: {
      contextIsolation: true,
      nodeIntegration: false,
      preload: path.join(__dirname, "preload.cjs"),
    },
  });

  mainWindow.loadURL(gameUrl);
  mainWindow.webContents.on("render-process-gone", (_event, details) => {
    console.error("Electron renderer exited", details);
  });

  mainWindow.on("closed", () => {
    mainWindow = null;
  });
}

async function boot() {
  await ensureAsrServer();
  await ensureGameServer();
  createWindow();
}

const hasLock = app.requestSingleInstanceLock();
if (!hasLock) {
  app.quit();
} else {
  app.on("second-instance", () => {
    if (!mainWindow) return;
    if (mainWindow.isMinimized()) mainWindow.restore();
    mainWindow.show();
    mainWindow.focus();
  });

  app.whenReady().then(() => boot()).catch((error) => {
    console.error(error);
    dialog.showErrorBox("Oran Chronicle 启动失败", error instanceof Error ? error.message : String(error));
    app.quit();
  });

  app.on("window-all-closed", () => {
    app.quit();
  });

  app.on("before-quit", () => {
    if (gameProcess && !gameProcess.killed) gameProcess.kill();
  });
}
