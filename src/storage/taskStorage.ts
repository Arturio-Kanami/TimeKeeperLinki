import type { Task } from '../models/task'

const STORAGE_KEY = 'minimal-time-tool.tasks.v1'
const WIDGET_OPEN_KEY = 'minimal-time-tool.widgetOpen.v1'
const WIDGET_POSITION_KEY = 'minimal-time-tool.widgetPosition.v1'
const WIDGET_BACKGROUND_KEY = 'minimal-time-tool.widgetBackground.v1'
const MAIN_BACKGROUND_KEY = 'minimal-time-tool.mainBackground.v1'
const WIDGET_WINDOW_OPACITY_KEY = 'minimal-time-tool.widgetWindowOpacity.v1'

export type WidgetPosition = {
  x: number
  y: number
}

export type WidgetBackground = {
  imageDataUrl: string | null
  opacity: number
}

function isTask(value: unknown): value is Task {
  if (!value || typeof value !== 'object') {
    return false
  }

  const task = value as Partial<Task>
  return (
    typeof task.id === 'string' &&
    typeof task.title === 'string' &&
    typeof task.createdAt === 'string' &&
    typeof task.updatedAt === 'string'
  )
}

function normalizeTask(task: Task): Task {
  const isCompleted = task.status === 'completed' || Boolean(task.completedAt)

  return {
    ...task,
    status: isCompleted ? 'completed' : 'active',
    pinned: Boolean(task.pinned),
    category:
      typeof task.category === 'string' && task.category.trim()
        ? task.category.trim()
        : undefined,
    show_in_widget:
      typeof task.show_in_widget === 'boolean' ? task.show_in_widget : true,
  }
}

export function loadTasks(): Task[] {
  try {
    const rawValue = window.localStorage.getItem(STORAGE_KEY)
    if (!rawValue) {
      return []
    }

    const parsedValue: unknown = JSON.parse(rawValue)
    if (!Array.isArray(parsedValue)) {
      return []
    }

    return parsedValue.filter(isTask).map(normalizeTask)
  } catch {
    return []
  }
}

export function saveTasks(tasks: Task[]): void {
  window.localStorage.setItem(STORAGE_KEY, JSON.stringify(tasks))
}

export function hasSavedTasks(): boolean {
  return window.localStorage.getItem(STORAGE_KEY) !== null
}

export function loadWidgetOpen(): boolean {
  const rawValue = window.localStorage.getItem(WIDGET_OPEN_KEY)

  return rawValue === null ? true : rawValue === 'true'
}

export function saveWidgetOpen(isOpen: boolean): void {
  window.localStorage.setItem(WIDGET_OPEN_KEY, String(isOpen))
}

export function loadWidgetPosition(): WidgetPosition | null {
  try {
    const rawValue = window.localStorage.getItem(WIDGET_POSITION_KEY)
    if (!rawValue) {
      return null
    }

    const parsedValue: unknown = JSON.parse(rawValue)
    if (!parsedValue || typeof parsedValue !== 'object') {
      return null
    }

    const position = parsedValue as Partial<WidgetPosition>
    if (typeof position.x !== 'number' || typeof position.y !== 'number') {
      return null
    }

    return {
      x: position.x,
      y: position.y,
    }
  } catch {
    return null
  }
}

export function saveWidgetPosition(position: WidgetPosition | null): void {
  if (!position) {
    window.localStorage.removeItem(WIDGET_POSITION_KEY)
    return
  }

  window.localStorage.setItem(WIDGET_POSITION_KEY, JSON.stringify(position))
}

export function loadWidgetBackground(): WidgetBackground {
  try {
    const rawValue = window.localStorage.getItem(WIDGET_BACKGROUND_KEY)
    if (!rawValue) {
      return {
        imageDataUrl: null,
        opacity: 0.2,
      }
    }

    const parsedValue: unknown = JSON.parse(rawValue)
    if (!parsedValue || typeof parsedValue !== 'object') {
      return {
        imageDataUrl: null,
        opacity: 0.2,
      }
    }

    const background = parsedValue as Partial<WidgetBackground>
    return {
      imageDataUrl:
        typeof background.imageDataUrl === 'string'
          ? background.imageDataUrl
          : null,
      opacity:
        typeof background.opacity === 'number'
          ? Math.min(Math.max(background.opacity, 0), 1)
          : 0.2,
    }
  } catch {
    return {
      imageDataUrl: null,
      opacity: 0.2,
    }
  }
}

export function saveWidgetBackground(background: WidgetBackground): void {
  window.localStorage.setItem(WIDGET_BACKGROUND_KEY, JSON.stringify(background))
}

export function loadMainBackground(): WidgetBackground {
  try {
    const rawValue = window.localStorage.getItem(MAIN_BACKGROUND_KEY)
    if (!rawValue) {
      return {
        imageDataUrl: null,
        opacity: 0.18,
      }
    }

    const parsedValue: unknown = JSON.parse(rawValue)
    if (!parsedValue || typeof parsedValue !== 'object') {
      return {
        imageDataUrl: null,
        opacity: 0.18,
      }
    }

    const background = parsedValue as Partial<WidgetBackground>
    return {
      imageDataUrl:
        typeof background.imageDataUrl === 'string'
          ? background.imageDataUrl
          : null,
      opacity:
        typeof background.opacity === 'number'
          ? Math.min(Math.max(background.opacity, 0), 1)
          : 0.18,
    }
  } catch {
    return {
      imageDataUrl: null,
      opacity: 0.18,
    }
  }
}

export function saveMainBackground(background: WidgetBackground): void {
  window.localStorage.setItem(MAIN_BACKGROUND_KEY, JSON.stringify(background))
}

export function loadWidgetWindowOpacity(): number {
  const rawValue = window.localStorage.getItem(WIDGET_WINDOW_OPACITY_KEY)
  const opacity = rawValue === null ? 1 : Number(rawValue)

  return Number.isFinite(opacity) ? Math.min(Math.max(opacity, 0.35), 1) : 1
}

export function saveWidgetWindowOpacity(opacity: number): void {
  window.localStorage.setItem(
    WIDGET_WINDOW_OPACITY_KEY,
    String(Math.min(Math.max(opacity, 0.35), 1)),
  )
}
