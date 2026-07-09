import { TaskList } from '../components/TaskList'
import type { Task } from '../models/task'
import {
  formatMonthLabel,
  formatShortDateLabel,
  getMonthDateKeys,
  sortTasksByTime,
} from '../utils/date'

type MonthViewProps = {
  date: string
  tasks: Task[]
  onToggleComplete: (taskId: string) => void
  onEdit: (task: Task) => void
  onDelete: (taskId: string) => void
}

export function MonthView({
  date,
  tasks,
  onToggleComplete,
  onEdit,
  onDelete,
}: MonthViewProps) {
  const monthDateKeys = getMonthDateKeys(date)
  const scheduledDateKeys = monthDateKeys.filter((dateKey) =>
    tasks.some((task) => task.date === dateKey),
  )

  return (
    <section className="calendar-view">
      <div className="section-header">
        <h2>月视图</h2>
        <span>{formatMonthLabel(date)}</span>
      </div>

      {scheduledDateKeys.length === 0 ? (
        <p className="empty-message">这个月暂无已安排事项。</p>
      ) : (
        <div className="day-group-list">
          {scheduledDateKeys.map((dateKey) => (
            <TaskList
              key={dateKey}
              title={formatShortDateLabel(dateKey)}
              tasks={sortTasksByTime(tasks.filter((task) => task.date === dateKey))}
              emptyMessage="无安排"
              onToggleComplete={onToggleComplete}
              onEdit={onEdit}
              onDelete={onDelete}
            />
          ))}
        </div>
      )}
    </section>
  )
}
