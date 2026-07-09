import { useEffect, useState } from 'react'
import type { WidgetBackground } from '../storage/taskStorage'

type SettingsPanelProps = {
  mainBackground: WidgetBackground
  widgetBackground: WidgetBackground
  widgetWindowOpacity: number
  onMainBackgroundChange: (background: WidgetBackground) => void
  onWidgetBackgroundChange: (background: WidgetBackground) => void
  onWidgetWindowOpacityChange: (opacity: number) => void
  onClose: () => void
}

type BackgroundControlProps = {
  title: string
  background: WidgetBackground
  onChange: (background: WidgetBackground) => void
}

function BackgroundControl({ title, background, onChange }: BackgroundControlProps) {
  function handleFileChange(file: File | undefined) {
    if (!file) {
      return
    }

    const reader = new FileReader()
    reader.onload = () => {
      if (typeof reader.result !== 'string') {
        return
      }

      onChange({
        ...background,
        imageDataUrl: reader.result,
      })
    }
    reader.readAsDataURL(file)
  }

  return (
    <section className="settings-card">
      <div className="settings-card-header">
        <h3>{title}</h3>
        {background.imageDataUrl ? (
          <button
            type="button"
            className="secondary-button compact-button"
            onClick={() =>
              onChange({
                ...background,
                imageDataUrl: null,
              })
            }
          >
            移除背景
          </button>
        ) : null}
      </div>

      <div className="settings-controls">
        <label>
          背景图片
          <input
            type="file"
            accept="image/*"
            onChange={(event) => {
              handleFileChange(event.target.files?.[0])
              event.target.value = ''
            }}
          />
        </label>

        <label>
          透明度 {Math.round(background.opacity * 100)}%
          <input
            type="range"
            min="0"
            max="1"
            step="0.05"
            value={background.opacity}
            onChange={(event) =>
              onChange({
                ...background,
                opacity: Number(event.target.value),
              })
            }
          />
        </label>
      </div>
    </section>
  )
}

function InfoRow({
  label,
  value,
  pathKey,
}: {
  label: string
  value: string
  pathKey?: TimeKeeperPathKey
}) {
  const canOpen = Boolean(pathKey && window.timeKeeper)

  return (
    <div className="settings-info-row">
      <div>
        <span>{label}</span>
        <code>{value || '不可用'}</code>
      </div>
      {pathKey ? (
        <button
          type="button"
          className="secondary-button compact-button"
          disabled={!canOpen}
          onClick={() => {
            void window.timeKeeper?.openPath(pathKey)
          }}
        >
          打开位置
        </button>
      ) : null}
    </div>
  )
}

export function SettingsPanel({
  mainBackground,
  widgetBackground,
  widgetWindowOpacity,
  onMainBackgroundChange,
  onWidgetBackgroundChange,
  onWidgetWindowOpacityChange,
  onClose,
}: SettingsPanelProps) {
  const [appInfo, setAppInfo] = useState<TimeKeeperAppInfo | null>(null)

  useEffect(() => {
    let isMounted = true

    if (!window.timeKeeper) {
      return
    }

    void window.timeKeeper.getAppInfo().then((info) => {
      if (isMounted) {
        setAppInfo(info)
      }
    })

    return () => {
      isMounted = false
    }
  }, [])

  return (
    <section className="settings-page" aria-label="设置">
      <div className="settings-page-header">
        <div>
          <h2>设置</h2>
          <p>背景、存储位置和程序信息。</p>
        </div>
        <button type="button" className="secondary-button" onClick={onClose}>
          关闭
        </button>
      </div>

      <BackgroundControl
        title="主页面背景"
        background={mainBackground}
        onChange={onMainBackgroundChange}
      />

      <BackgroundControl
        title="弹窗背景"
        background={widgetBackground}
        onChange={onWidgetBackgroundChange}
      />

      <section className="settings-card">
        <div className="settings-card-header">
          <h3>弹窗透明度</h3>
        </div>

        <div className="settings-controls single-control">
          <label>
            小窗透明度 {Math.round(widgetWindowOpacity * 100)}%
            <input
              type="range"
              min="0.35"
              max="1"
              step="0.05"
              value={widgetWindowOpacity}
              onChange={(event) =>
                onWidgetWindowOpacityChange(Number(event.target.value))
              }
            />
          </label>
        </div>
      </section>

      <section className="settings-card">
        <div className="settings-card-header">
          <h3>存储与程序信息</h3>
        </div>

        <div className="settings-info-list">
          <InfoRow
            label="数据目录"
            value={appInfo?.userDataPath || '桌面版运行时可查看'}
            pathKey="userData"
          />
          <InfoRow
            label="localStorage 目录"
            value={appInfo?.storagePath || '桌面版运行时可查看'}
            pathKey="storage"
          />
          <InfoRow
            label="程序目录"
            value={appInfo?.appPath || '桌面版运行时可查看'}
            pathKey="app"
          />
          <InfoRow label="应用名称" value={appInfo?.appName || '司辰（Time-Keeper）'} />
          <InfoRow label="应用版本" value={appInfo?.version || '0.0.0'} />
          <InfoRow label="Electron" value={appInfo?.electronVersion || '开发网页预览'} />
          <InfoRow label="平台" value={appInfo?.platform || navigator.platform} />
        </div>
      </section>

      <p className="settings-footer-note">
        开发者为“林祭Linki”，不得用于商业途径
      </p>
    </section>
  )
}
