const { app, BrowserWindow, Menu, ipcMain, shell } = require('electron')
const path = require('node:path')

const isDev = !app.isPackaged
let mainWindow = null
let widgetWindow = null

const preloadPath = path.join(__dirname, 'preload.cjs')
const iconPath = path.join(__dirname, 'assets', 'icon.ico')

function loadAppWindow(window, mode) {
  if (isDev) {
    window.loadURL(`http://127.0.0.1:5173?window=${mode}`)
    return
  }

  window.loadFile(path.join(__dirname, '..', 'dist', 'index.html'), {
    query: {
      window: mode,
    },
  })
}

function createMainWindow() {
  mainWindow = new BrowserWindow({
    width: 1180,
    height: 820,
    minWidth: 920,
    minHeight: 640,
    title: '司辰（Time-Keeper）',
    icon: iconPath,
    backgroundColor: '#fbfaf6',
    autoHideMenuBar: true,
    webPreferences: {
      preload: preloadPath,
      contextIsolation: true,
      nodeIntegration: false,
      sandbox: true,
    },
  })

  loadAppWindow(mainWindow, 'main')

  mainWindow.webContents.setWindowOpenHandler(({ url }) => {
    shell.openExternal(url)
    return { action: 'deny' }
  })

  mainWindow.on('minimize', () => {
    keepWidgetOnTop()
  })

  mainWindow.on('closed', () => {
    mainWindow = null
  })
}

function createWidgetWindow() {
  widgetWindow = new BrowserWindow({
    width: 390,
    height: 620,
    minWidth: 320,
    minHeight: 420,
    title: '待办事项列表',
    icon: iconPath,
    frame: false,
    resizable: true,
    alwaysOnTop: true,
    skipTaskbar: false,
    backgroundColor: '#fffefa',
    webPreferences: {
      preload: preloadPath,
      contextIsolation: true,
      nodeIntegration: false,
      sandbox: true,
    },
  })

  loadAppWindow(widgetWindow, 'widget')
  keepWidgetOnTop()

  widgetWindow.webContents.setWindowOpenHandler(({ url }) => {
    shell.openExternal(url)
    return { action: 'deny' }
  })

  widgetWindow.on('closed', () => {
    widgetWindow = null
  })
}

function showWidgetWindow() {
  if (!widgetWindow || widgetWindow.isDestroyed()) {
    createWidgetWindow()
    return
  }

  keepWidgetOnTop()
}

function closeWidgetWindow() {
  if (!widgetWindow || widgetWindow.isDestroyed()) {
    return
  }

  widgetWindow.close()
}

function setWidgetOpacity(opacity) {
  if (!widgetWindow || widgetWindow.isDestroyed()) {
    return
  }

  const safeOpacity = Number.isFinite(opacity)
    ? Math.min(Math.max(opacity, 0.35), 1)
    : 1

  widgetWindow.setOpacity(safeOpacity)
}

function keepWidgetOnTop() {
  if (!widgetWindow || widgetWindow.isDestroyed()) {
    return
  }

  widgetWindow.setAlwaysOnTop(true, 'screen-saver')
  widgetWindow.showInactive()
}

function getAppInfo() {
  const userDataPath = app.getPath('userData')

  return {
    appName: '司辰（Time-Keeper）',
    version: app.getVersion(),
    electronVersion: process.versions.electron,
    platform: process.platform,
    userDataPath,
    storagePath: path.join(userDataPath, 'Local Storage'),
    appPath: app.getAppPath(),
  }
}

function getOpenablePath(pathKey) {
  const info = getAppInfo()

  if (pathKey === 'storage') {
    return info.storagePath
  }

  if (pathKey === 'app') {
    return info.appPath
  }

  return info.userDataPath
}

ipcMain.handle('app:get-info', () => getAppInfo())

ipcMain.handle('app:open-path', async (_event, pathKey) => {
  const error = await shell.openPath(getOpenablePath(pathKey))

  return error ? { ok: false, error } : { ok: true }
})

ipcMain.handle('widget:show', () => {
  showWidgetWindow()
})

ipcMain.handle('widget:close', () => {
  closeWidgetWindow()
})

ipcMain.handle('widget:set-opacity', (_event, opacity) => {
  setWidgetOpacity(opacity)
})

app.whenReady().then(() => {
  Menu.setApplicationMenu(null)
  createMainWindow()
  createWidgetWindow()

  app.on('activate', () => {
    if (BrowserWindow.getAllWindows().length === 0) {
      createMainWindow()
      createWidgetWindow()
      return
    }

    if (!mainWindow || mainWindow.isDestroyed()) {
      createMainWindow()
    }

    if (!widgetWindow || widgetWindow.isDestroyed()) {
      createWidgetWindow()
    } else {
      keepWidgetOnTop()
    }
  })
})

app.on('window-all-closed', () => {
  if (process.platform !== 'darwin') {
    app.quit()
  }
})
