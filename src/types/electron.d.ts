type TimeKeeperAppInfo = {
  appName: string
  version: string
  electronVersion: string
  platform: string
  userDataPath: string
  storagePath: string
  appPath: string
}

type TimeKeeperPathKey = 'userData' | 'storage' | 'app'

type TimeKeeperBridge = {
  getAppInfo: () => Promise<TimeKeeperAppInfo>
  openPath: (pathKey: TimeKeeperPathKey) => Promise<{ ok: boolean; error?: string }>
  showWidget: () => Promise<void>
  closeWidget: () => Promise<void>
  setWidgetOpacity: (opacity: number) => Promise<void>
}

interface Window {
  timeKeeper?: TimeKeeperBridge
}
