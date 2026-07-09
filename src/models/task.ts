export type TaskId = string

export type Task = {
  id: TaskId
  title: string
  status: 'active' | 'completed'
  pinned: boolean
  show_in_widget: boolean
  category?: string
  notes?: string
  date?: string
  time?: string
  completedAt?: string
  createdAt: string
  updatedAt: string
}

export type NewTaskInput = {
  title: string
  category?: string
  date?: string
  time?: string
  notes?: string
}

export type TaskUpdateInput = Partial<
  Pick<
    Task,
    | 'title'
    | 'status'
    | 'pinned'
    | 'show_in_widget'
    | 'category'
    | 'notes'
    | 'date'
    | 'time'
    | 'completedAt'
  >
>

export type ViewMode = 'day' | 'week' | 'month'
