import { TaskList } from '../components/TaskList'
import type { Task } from '../models/task'
import { formatShortDateLabel, getWeekDateKeys, sortTasksByTime } from '../utils/date'

type WeekViewProps = {
  date: string
  tasks: Task[]
  onToggleComplete: (taskId: string) => void
  onEdit: (task: Task) => void
  onDelete: (taskId: string) => void
}

export function WeekView({
  date,
  tasks,
  onToggleComplete,
  onEdit,
  onDelete,
}: WeekViewProps) {
  const weekDateKeys = getWeekDateKeys(date)

  return (
    <section className="calendar-view">
      <div className="section-header">
        <h2>周视图</h2>
        <span>{weekDateKeys[0]} - {weekDateKeys[6]}</span>
      </div>

      <div className="day-group-list">
        {weekDateKeys.map((dateKey) => (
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
    </section>
  )
}
