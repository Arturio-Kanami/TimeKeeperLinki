import { useEffect, useMemo, useState } from 'react'
import './App.css'
import { BulkImportPanel } from './components/BulkImportPanel'
import { FloatingTodoWidget } from './components/FloatingTodoWidget'
import { SettingsPanel } from './components/SettingsPanel'
import { TaskList } from './components/TaskList'
import { createSampleTasks } from './data/sampleTasks'
import type { NewTaskInput, Task, ViewMode } from './models/task'
import {
  hasSavedTasks,
  loadMainBackground,
  loadTasks,
  loadWidgetBackground,
  loadWidgetOpen,
  loadWidgetPosition,
  loadWidgetWindowOpacity,
  saveMainBackground,
  saveTasks,
  saveWidgetBackground,
  saveWidgetOpen,
  saveWidgetPosition,
  saveWidgetWindowOpacity,
  type WidgetBackground,
  type WidgetPosition,
} from './storage/taskStorage'
import { getTodayKey } from './utils/date'
import { DayView } from './views/DayView'
import { MonthView } from './views/MonthView'
import { WeekView } from './views/WeekView'

const windowMode = new URLSearchParams(window.location.search).get('window')
const isWidgetWindow = windowMode === 'widget'
const isDesktopMainWindow = windowMode === 'main'

const emptyInput: NewTaskInput = {
  title: '',
  date: '',
  time: '',
  notes: '',
  category: '',
}

function createTask(input: NewTaskInput): Task {
  const now = new Date().toISOString()

  return {
    id: window.crypto.randomUUID(),
    title: input.title.trim(),
    status: 'active',
    pinned: false,
    show_in_widget: true,
    category: input.category?.trim() || undefined,
    date: input.date || undefined,
    time: input.time || undefined,
    notes: input.notes?.trim() || undefined,
    createdAt: now,
    updatedAt: now,
  }
}

function App() {
  const [tasks, setTasks] = useState<Task[]>(() =>
    hasSavedTasks() ? loadTasks() : createSampleTasks(),
  )
  const [input, setInput] = useState<NewTaskInput>(emptyInput)
  const [editingTaskId, setEditingTaskId] = useState<string | null>(null)
  const [selectedDate, setSelectedDate] = useState(() => getTodayKey())
  const [viewMode, setViewMode] = useState<ViewMode>('day')
  const [isWidgetOpen, setIsWidgetOpen] = useState(() => loadWidgetOpen())
  const [widgetPosition, setWidgetPosition] = useState<WidgetPosition | null>(() =>
    loadWidgetPosition(),
  )
  const [widgetBackground, setWidgetBackground] = useState<WidgetBackground>(() =>
    loadWidgetBackground(),
  )
  const [mainBackground, setMainBackground] = useState<WidgetBackground>(() =>
    loadMainBackground(),
  )
  const [widgetWindowOpacity, setWidgetWindowOpacity] = useState(() =>
    loadWidgetWindowOpacity(),
  )
  const [isSettingsOpen, setIsSettingsOpen] = useState(false)

  useEffect(() => {
    document.title = isWidgetWindow ? '待办事项列表' : '司辰（Time-Keeper）'
  }, [])

  useEffect(() => {
    saveTasks(tasks)
  }, [tasks])

  useEffect(() => {
    saveWidgetOpen(isWidgetOpen)
  }, [isWidgetOpen])

  useEffect(() => {
    saveWidgetPosition(widgetPosition)
  }, [widgetPosition])

  useEffect(() => {
    saveWidgetBackground(widgetBackground)
  }, [widgetBackground])

  useEffect(() => {
    saveMainBackground(mainBackground)
  }, [mainBackground])

  useEffect(() => {
    saveWidgetWindowOpacity(widgetWindowOpacity)
    void window.timeKeeper?.setWidgetOpacity(widgetWindowOpacity)
  }, [widgetWindowOpacity])

  useEffect(() => {
    function syncFromStorage(event: StorageEvent) {
      if (event.key && !event.key.startsWith('minimal-time-tool.')) {
        return
      }

      setTasks(loadTasks())
      setIsWidgetOpen(loadWidgetOpen())
      setWidgetPosition(loadWidgetPosition())
      setWidgetBackground(loadWidgetBackground())
      setMainBackground(loadMainBackground())
      setWidgetWindowOpacity(loadWidgetWindowOpacity())
    }

    window.addEventListener('storage', syncFromStorage)
    return () => window.removeEventListener('storage', syncFromStorage)
  }, [])

  const activeTasks = useMemo(
    () => tasks.filter((task) => task.status === 'active'),
    [tasks],
  )

  const unscheduledTasks = useMemo(
    () => activeTasks.filter((task) => !task.date),
    [activeTasks],
  )

  function resetInput() {
    setInput(emptyInput)
    setEditingTaskId(null)
  }

  function handleSubmit() {
    const title = input.title.trim()
    if (!title) {
      return
    }

    if (editingTaskId) {
      setTasks((currentTasks) =>
        currentTasks.map((task) =>
          task.id === editingTaskId
            ? {
                ...task,
                title,
                category: input.category?.trim() || undefined,
                date: input.date || undefined,
                time: input.time || undefined,
                notes: input.notes?.trim() || undefined,
                updatedAt: new Date().toISOString(),
              }
            : task,
        ),
      )
    } else {
      setTasks((currentTasks) => [createTask({ ...input, title }), ...currentTasks])
    }

    resetInput()
  }

  function handleBulkImport(importedTasks: NewTaskInput[]) {
    setTasks((currentTasks) => [
      ...importedTasks.map((task) => createTask(task)),
      ...currentTasks,
    ])
  }

  function handleEdit(task: Task) {
    setEditingTaskId(task.id)
    setInput({
      title: task.title,
      category: task.category || '',
      date: task.date || '',
      time: task.time || '',
      notes: task.notes || '',
    })
  }

  function handleDelete(taskId: string) {
    setTasks((currentTasks) => currentTasks.filter((task) => task.id !== taskId))
    if (editingTaskId === taskId) {
      resetInput()
    }
  }

  function completeTask(taskId: string) {
    const completedAt = new Date().toISOString()

    setTasks((currentTasks) =>
      currentTasks.map((task) =>
        task.id === taskId
          ? {
              ...task,
              status: 'completed',
              completedAt,
              updatedAt: completedAt,
            }
          : task,
      ),
    )

    if (editingTaskId === taskId) {
      resetInput()
    }
  }

  function handleToggleComplete(taskId: string) {
    setTasks((currentTasks) =>
      currentTasks.map((task) => {
        if (task.id !== taskId) {
          return task
        }

        const isCompleted = task.status === 'completed'
        return {
          ...task,
          status: isCompleted ? 'active' : 'completed',
          completedAt: isCompleted ? undefined : new Date().toISOString(),
          updatedAt: new Date().toISOString(),
        }
      }),
    )

    if (editingTaskId === taskId) {
      resetInput()
    }
  }

  function handleWidgetAddTask(title: string) {
    const today = getTodayKey()
    const task = createTask({ title, date: today, category: '待办' })

    setTasks((currentTasks) => [task, ...currentTasks])
    setSelectedDate(today)
  }

  function handleOpenSchedule(task: Task) {
    setSelectedDate(task.date || getTodayKey())
    setViewMode('day')
    handleEdit(task)
  }

  function handleScheduleTask(taskId: string, date: string, time: string) {
    setTasks((currentTasks) =>
      currentTasks.map((task) =>
        task.id === taskId
          ? {
              ...task,
              date: date || undefined,
              time: time || undefined,
              updatedAt: new Date().toISOString(),
            }
          : task,
      ),
    )
  }

  function handleShowWidget() {
    setIsWidgetOpen(true)
    void window.timeKeeper?.showWidget()
  }

  function handleCloseWidget() {
    if (isWidgetWindow) {
      void window.timeKeeper?.closeWidget()
      return
    }

    setIsWidgetOpen(false)
  }

  const widget = (
    <FloatingTodoWidget
      isOpen={isWidgetOpen}
      standalone={isWidgetWindow}
      position={widgetPosition}
      background={widgetBackground}
      windowOpacity={widgetWindowOpacity}
      today={getTodayKey()}
      tasks={tasks}
      onClose={handleCloseWidget}
      onOpen={handleShowWidget}
      onOpenSettings={() => setIsSettingsOpen(true)}
      onPositionChange={setWidgetPosition}
      onAddTask={handleWidgetAddTask}
      onCompleteTask={completeTask}
      onOpenSchedule={handleOpenSchedule}
      onScheduleTask={handleScheduleTask}
    />
  )

  if (isWidgetWindow) {
    return (
      <main className="widget-window-shell">
        {isSettingsOpen ? (
          <SettingsPanel
            mainBackground={mainBackground}
            widgetBackground={widgetBackground}
            widgetWindowOpacity={widgetWindowOpacity}
            onMainBackgroundChange={setMainBackground}
            onWidgetBackgroundChange={setWidgetBackground}
            onWidgetWindowOpacityChange={setWidgetWindowOpacity}
            onClose={() => setIsSettingsOpen(false)}
          />
        ) : (
          widget
        )}
      </main>
    )
  }

  return (
    <>
      {mainBackground.imageDataUrl ? (
        <div
          className="main-page-background"
          style={{
            backgroundImage: `url(${mainBackground.imageDataUrl})`,
            opacity: mainBackground.opacity,
          }}
        />
      ) : null}

      <main className="app-shell">
        <header className="app-header">
          <div>
            <h1>司辰（Time-Keeper）</h1>
            <p>记录事项，安排日期，完成后隐藏。</p>
          </div>

          <div className="app-header-actions" aria-label="主页面操作">
            <button type="button" className="secondary-button" onClick={handleShowWidget}>
              弹窗
            </button>
            <button
              type="button"
              className="icon-button secondary-button"
              onClick={() => setIsSettingsOpen(true)}
              aria-label="打开设置"
              title="设置"
            >
              ⚙
            </button>
          </div>
        </header>

        {isSettingsOpen ? (
          <SettingsPanel
            mainBackground={mainBackground}
            widgetBackground={widgetBackground}
            widgetWindowOpacity={widgetWindowOpacity}
            onMainBackgroundChange={setMainBackground}
            onWidgetBackgroundChange={setWidgetBackground}
            onWidgetWindowOpacityChange={setWidgetWindowOpacity}
            onClose={() => setIsSettingsOpen(false)}
          />
        ) : null}

        <section className="quick-entry" aria-label="新增事项">
          <input
            autoFocus
            className="title-input"
            placeholder="输入事项，回车保存"
            value={input.title}
            onChange={(event) =>
              setInput((currentInput) => ({
                ...currentInput,
                title: event.target.value,
              }))
            }
            onKeyDown={(event) => {
              if (event.key === 'Enter') {
                handleSubmit()
              }
            }}
          />

          <div className="entry-row">
            <input
              type="date"
              value={input.date}
              onChange={(event) =>
                setInput((currentInput) => ({
                  ...currentInput,
                  date: event.target.value,
                }))
              }
            />
            <input
              type="time"
              value={input.time}
              onChange={(event) =>
                setInput((currentInput) => ({
                  ...currentInput,
                  time: event.target.value,
                }))
              }
            />
            <input
              type="text"
              placeholder="分类（可选）"
              value={input.category}
              onChange={(event) =>
                setInput((currentInput) => ({
                  ...currentInput,
                  category: event.target.value,
                }))
              }
            />
            <button type="button" onClick={handleSubmit}>
              {editingTaskId ? '保存修改' : '保存'}
            </button>
            {editingTaskId ? (
              <button type="button" className="secondary-button" onClick={resetInput}>
                取消
              </button>
            ) : null}
          </div>
        </section>

        <BulkImportPanel onImport={handleBulkImport} />

        <section className="view-toolbar" aria-label="视图设置">
          <div className="view-tabs" role="tablist" aria-label="切换视图">
            <button
              type="button"
              className={viewMode === 'day' ? 'active-tab' : ''}
              onClick={() => setViewMode('day')}
            >
              日
            </button>
            <button
              type="button"
              className={viewMode === 'week' ? 'active-tab' : ''}
              onClick={() => setViewMode('week')}
            >
              周
            </button>
            <button
              type="button"
              className={viewMode === 'month' ? 'active-tab' : ''}
              onClick={() => setViewMode('month')}
            >
              月
            </button>
          </div>
          <label>
            日期
            <input
              type="date"
              value={selectedDate}
              onChange={(event) => setSelectedDate(event.target.value)}
            />
          </label>
        </section>

        {viewMode === 'day' ? (
          <DayView
            date={selectedDate}
            tasks={activeTasks}
            onToggleComplete={handleToggleComplete}
            onEdit={handleEdit}
            onDelete={handleDelete}
          />
        ) : null}

        {viewMode === 'week' ? (
          <WeekView
            date={selectedDate}
            tasks={activeTasks}
            onToggleComplete={handleToggleComplete}
            onEdit={handleEdit}
            onDelete={handleDelete}
          />
        ) : null}

        {viewMode === 'month' ? (
          <MonthView
            date={selectedDate}
            tasks={activeTasks}
            onToggleComplete={handleToggleComplete}
            onEdit={handleEdit}
            onDelete={handleDelete}
          />
        ) : null}

        <TaskList
          title="未安排"
          tasks={unscheduledTasks}
          emptyMessage="暂无未安排事项。"
          onToggleComplete={handleToggleComplete}
          onEdit={handleEdit}
          onDelete={handleDelete}
        />
      </main>

      {isDesktopMainWindow ? null : widget}
    </>
  )
}

export default App
