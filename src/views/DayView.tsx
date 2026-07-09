import { TaskList } from '../components/TaskList'
import type { Task } from '../models/task'
import { sortTasksByTime } from '../utils/date'

type DayViewProps = {
  date: string
  tasks: Task[]
  onToggleComplete: (taskId: string) => void
  onEdit: (task: Task) => void
  onDelete: (taskId: string) => void
}

export function DayView({
  date,
  tasks,
  onToggleComplete,
  onEdit,
  onDelete,
}: DayViewProps) {
  const dayTasks = sortTasksByTime(tasks.filter((task) => task.date === date))

  return (
    <TaskList
      title="日视图"
      tasks={dayTasks}
      emptyMessage="这一天暂无已安排事项。"
      onToggleComplete={onToggleComplete}
      onEdit={onEdit}
      onDelete={onDelete}
    />
  )
}
