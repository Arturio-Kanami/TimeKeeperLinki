import { useMemo, useRef, useState, type PointerEvent as ReactPointerEvent } from 'react'
import type { Task } from '../models/task'
import type { WidgetBackground, WidgetPosition } from '../storage/taskStorage'
import { addDays, parseDateKey, sortTasksByTime, toDateKey } from '../utils/date'

type FloatingTodoWidgetProps = {
  isOpen: boolean
  standalone?: boolean
  position: WidgetPosition | null
  background: WidgetBackground
  windowOpacity: number
  today: string
  tasks: Task[]
  onClose: () => void
  onOpen: () => void
  onOpenSettings: () => void
  onPositionChange: (position: WidgetPosition) => void
  onAddTask: (title: string) => void
  onCompleteTask: (taskId: string) => void
  onOpenSchedule: (task: Task) => void
  onScheduleTask: (taskId: string, date: string, time: string) => void
}

function sortWidgetTasks(tasks: Task[]): Task[] {
  return sortTasksByTime(tasks).sort((firstTask, secondTask) => {
    if (firstTask.pinned === secondTask.pinned) {
      return 0
    }

    return firstTask.pinned ? -1 : 1
  })
}

function clamp(value: number, min: number, max: number): number {
  return Math.min(Math.max(value, min), max)
}

export function FloatingTodoWidget({
  isOpen,
  standalone = false,
  position,
  background,
  windowOpacity,
  today,
  tasks,
  onClose,
  onOpen,
  onOpenSettings,
  onPositionChange,
  onAddTask,
  onCompleteTask,
  onOpenSchedule,
  onScheduleTask,
}: FloatingTodoWidgetProps) {
  const widgetRef = useRef<HTMLElement | null>(null)
  const [isAdding, setIsAdding] = useState(false)
  const [newTaskTitle, setNewTaskTitle] = useState('')
  const [isCompletedOpen, setIsCompletedOpen] = useState(false)
  const [isDragging, setIsDragging] = useState(false)
  const [schedulingTaskId, setSchedulingTaskId] = useState<string | null>(null)
  const [scheduleDate, setScheduleDate] = useState(today)
  const [scheduleTime, setScheduleTime] = useState('')

  const nearWeekEnd = useMemo(
    () => toDateKey(addDays(parseDateKey(today), 7)),
    [today],
  )

  const visibleWidgetTasks = useMemo(
    () =>
      tasks.filter(
        (task) =>
          task.show_in_widget &&
          (!task.date || (task.date >= today && task.date <= nearWeekEnd)),
      ),
    [nearWeekEnd, tasks, today],
  )

  const activeWidgetTasks = useMemo(
    () =>
      visibleWidgetTasks.filter((task) => task.status === 'active'),
    [visibleWidgetTasks],
  )

  const unscheduledTasks = useMemo(
    () => sortWidgetTasks(activeWidgetTasks.filter((task) => !task.date)),
    [activeWidgetTasks],
  )

  const todayTasks = useMemo(
    () => sortWidgetTasks(activeWidgetTasks.filter((task) => task.date === today)),
    [activeWidgetTasks, today],
  )

  const nearWeekTasks = useMemo(
    () =>
      sortWidgetTasks(
        activeWidgetTasks.filter(
          (task) => task.date && task.date > today && task.date <= nearWeekEnd,
        ),
      ),
    [activeWidgetTasks, nearWeekEnd, today],
  )

  const completedTasks = useMemo(
    () => sortWidgetTasks(tasks.filter((task) => task.show_in_widget && task.status === 'completed')),
    [tasks],
  )

  function submitNewTask() {
    const title = newTaskTitle.trim()
    if (!title) {
      return
    }

    onAddTask(title)
    setNewTaskTitle('')
    setIsAdding(false)
  }

  function startDrag(event: ReactPointerEvent<HTMLDivElement>) {
    if (!widgetRef.current) {
      return
    }

    event.preventDefault()
    const rect = widgetRef.current.getBoundingClientRect()
    const offsetX = event.clientX - rect.left
    const offsetY = event.clientY - rect.top
    const widgetWidth = rect.width
    const widgetHeight = rect.height

    setIsDragging(true)

    function moveWidget(pointerEvent: globalThis.PointerEvent) {
      const maxX = window.innerWidth - widgetWidth - 8
      const maxY = window.innerHeight - widgetHeight - 8

      onPositionChange({
        x: clamp(pointerEvent.clientX - offsetX, 8, Math.max(8, maxX)),
        y: clamp(pointerEvent.clientY - offsetY, 8, Math.max(8, maxY)),
      })
    }

    function stopDrag() {
      setIsDragging(false)
      window.removeEventListener('pointermove', moveWidget)
      window.removeEventListener('pointerup', stopDrag)
      window.removeEventListener('pointercancel', stopDrag)
    }

    window.addEventListener('pointermove', moveWidget)
    window.addEventListener('pointerup', stopDrag)
    window.addEventListener('pointercancel', stopDrag)
  }

  function startSchedule(task: Task) {
    setSchedulingTaskId(task.id)
    setScheduleDate(task.date || today)
    setScheduleTime(task.time || '')
    onOpenSchedule(task)
  }

  function submitSchedule() {
    if (!schedulingTaskId) {
      return
    }

    onScheduleTask(schedulingTaskId, scheduleDate, scheduleTime)
    setSchedulingTaskId(null)
  }

  function renderTaskItem(task: Task) {
    const isScheduling = schedulingTaskId === task.id

    return (
      <li key={task.id} className="todo-widget-item">
        <div className="todo-widget-item-row">
          <button
            type="button"
            className="todo-widget-check"
            onClick={() => onCompleteTask(task.id)}
            aria-label={`完成 ${task.title}`}
          />
          <span>{task.title}</span>
          <button
            type="button"
            className="todo-widget-calendar"
            onClick={() => startSchedule(task)}
            aria-label={`安排 ${task.title}`}
          >
            日历
          </button>
        </div>

        {isScheduling ? (
          <div className="todo-widget-schedule-form">
            <input
              type="date"
              value={scheduleDate}
              onChange={(event) => setScheduleDate(event.target.value)}
            />
            <input
              type="time"
              value={scheduleTime}
              onChange={(event) => setScheduleTime(event.target.value)}
            />
            <button type="button" onClick={submitSchedule}>
              保存
            </button>
            <button
              type="button"
              className="secondary-button"
              onClick={() => setSchedulingTaskId(null)}
            >
              取消
            </button>
          </div>
        ) : null}
      </li>
    )
  }

  function renderTaskSection(title: string, sectionTasks: Task[]) {
    if (sectionTasks.length === 0) {
      return null
    }

    return (
      <section className="todo-widget-task-section">
        <div className="todo-widget-section-title">
          <h3>{title}</h3>
          <span>{sectionTasks.length}</span>
        </div>
        <ul className="todo-widget-list">{sectionTasks.map(renderTaskItem)}</ul>
      </section>
    )
  }

  if (!isOpen) {
    return (
      <button
        type="button"
        className={`todo-widget-reopen${standalone ? ' standalone-reopen' : ''}`}
        onClick={onOpen}
        aria-label="打开待办事项列表"
      >
        待办
      </button>
    )
  }

  return (
    <aside
      ref={widgetRef}
      className={`todo-widget${isDragging ? ' is-dragging' : ''}${standalone ? ' desktop-widget' : ''}`}
      style={
        !standalone
          ? {
              ...(position ? { left: position.x, top: position.y, right: 'auto' } : {}),
              opacity: windowOpacity,
            }
          : undefined
      }
      aria-label="待办事项列表"
    >
      {background.imageDataUrl ? (
        <div
          className="todo-widget-background"
          style={{
            backgroundImage: `url(${background.imageDataUrl})`,
            opacity: background.opacity,
          }}
        />
      ) : null}

      <div className="todo-widget-header">
        <div
          className="todo-widget-drag-handle"
          onPointerDown={startDrag}
          title="拖动小窗"
        >
          <h2>待办事项列表</h2>
          <span>
            待办 {activeWidgetTasks.length}/{visibleWidgetTasks.length}
          </span>
        </div>
        <div className="todo-widget-header-actions">
          <button
            type="button"
            className="icon-button"
            onClick={onOpenSettings}
            aria-label="打开设置"
            title="设置"
          >
            ⚙
          </button>
          <button type="button" onClick={onClose} aria-label="关闭待办事项列表">
            关闭
          </button>
        </div>
      </div>

      <div className="todo-widget-actions">
        {isAdding ? (
          <div className="todo-widget-form">
            <input
              autoFocus
              placeholder="输入新任务，回车保存"
              value={newTaskTitle}
              onChange={(event) => setNewTaskTitle(event.target.value)}
              onKeyDown={(event) => {
                if (event.key === 'Enter') {
                  submitNewTask()
                }
                if (event.key === 'Escape') {
                  setIsAdding(false)
                  setNewTaskTitle('')
                }
              }}
            />
            <button type="button" onClick={submitNewTask}>
              保存
            </button>
          </div>
        ) : (
          <button type="button" onClick={() => setIsAdding(true)}>
            + 新任务
          </button>
        )}
      </div>

      {activeWidgetTasks.length === 0 ? (
        <p className="todo-widget-empty">暂无待办。</p>
      ) : (
        <div className="todo-widget-section-list">
          {renderTaskSection('未标注时间', unscheduledTasks)}
          {renderTaskSection('今日', todayTasks)}
          {renderTaskSection('近一周', nearWeekTasks)}
        </div>
      )}

      <section className="todo-widget-completed">
        <button
          type="button"
          className="todo-widget-completed-toggle"
          onClick={() => setIsCompletedOpen((currentValue) => !currentValue)}
          aria-expanded={isCompletedOpen}
        >
          已完成 ({completedTasks.length})
        </button>

        {isCompletedOpen ? (
          completedTasks.length === 0 ? (
            <p className="todo-widget-empty">暂无已完成任务。</p>
          ) : (
            <ul className="todo-widget-list completed-list">
              {completedTasks.map((task) => (
                <li key={task.id} className="todo-widget-item completed-item">
                  <span>{task.title}</span>
                </li>
              ))}
            </ul>
          )
        ) : null}
      </section>

    </aside>
  )
}
