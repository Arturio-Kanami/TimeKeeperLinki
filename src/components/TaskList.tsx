import type { Task } from '../models/task'

type TaskListProps = {
  title: string
  tasks: Task[]
  emptyMessage: string
  onToggleComplete?: (taskId: string) => void
  onEdit?: (task: Task) => void
  onDelete?: (taskId: string) => void
}

function formatTaskTime(task: Task): string {
  if (task.date && task.time) {
    return `${task.date} ${task.time}`
  }

  if (task.date) {
    return task.date
  }

  if (task.time) {
    return task.time
  }

  return '未安排'
}

export function TaskList({
  title,
  tasks,
  emptyMessage,
  onToggleComplete,
  onEdit,
  onDelete,
}: TaskListProps) {
  return (
    <section className="task-section">
      <div className="section-header">
        <h2>{title}</h2>
        <span>{tasks.length}</span>
      </div>

      {tasks.length === 0 ? (
        <p className="empty-message">{emptyMessage}</p>
      ) : (
        <ul className="task-list">
          {tasks.map((task) => (
            <li className="task-item" key={task.id}>
              <label className="task-check">
                <input
                  type="checkbox"
                  checked={task.status === 'completed'}
                  onChange={() => onToggleComplete?.(task.id)}
                />
                <span>{task.title}</span>
              </label>

              <div className="task-meta">
                <span>{formatTaskTime(task)}</span>
                {task.category ? (
                  <span className="task-category">{task.category}</span>
                ) : null}
                <div className="task-actions">
                  {onEdit ? (
                    <button type="button" onClick={() => onEdit(task)}>
                      编辑
                    </button>
                  ) : null}
                  {onDelete ? (
                    <button type="button" onClick={() => onDelete(task.id)}>
                      删除
                    </button>
                  ) : null}
                </div>
              </div>
            </li>
          ))}
        </ul>
      )}
    </section>
  )
}
