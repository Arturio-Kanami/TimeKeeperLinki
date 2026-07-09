const { contextBridge, ipcRenderer } = require('electron')

contextBridge.exposeInMainWorld('timeKeeper', {
  getAppInfo: () => ipcRenderer.invoke('app:get-info'),
  openPath: (pathKey) => ipcRenderer.invoke('app:open-path', pathKey),
  showWidget: () => ipcRenderer.invoke('widget:show'),
  closeWidget: () => ipcRenderer.invoke('widget:close'),
  setWidgetOpacity: (opacity) => ipcRenderer.invoke('widget:set-opacity', opacity),
})
