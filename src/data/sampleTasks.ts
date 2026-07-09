import type { Task } from '../models/task'
import { addDays, getTodayKey, toDateKey } from '../utils/date'

export function createSampleTasks(): Task[] {
  const now = new Date().toISOString()
  const today = getTodayKey()
  const tomorrow = toDateKey(addDays(new Date(), 1))
  const nextWeek = toDateKey(addDays(new Date(), 6))

  return [
    {
      id: 'sample-1',
      title: '整理今天要做的三件事',
      status: 'active',
      pinned: true,
      show_in_widget: true,
      category: '待办',
      date: today,
      time: '09:30',
      createdAt: now,
      updatedAt: now,
    },
    {
      id: 'sample-2',
      title: '回顾本周安排',
      status: 'active',
      pinned: false,
      show_in_widget: true,
      category: '待办',
      date: tomorrow,
      time: '16:00',
      createdAt: now,
      updatedAt: now,
    },
    {
      id: 'sample-3',
      title: '准备下周资料',
      status: 'active',
      pinned: false,
      show_in_widget: true,
      category: '近期',
      date: nextWeek,
      createdAt: now,
      updatedAt: now,
    },
    {
      id: 'sample-4',
      title: '随手记一个还没安排的事项',
      status: 'active',
      pinned: false,
      show_in_widget: true,
      category: '未安排',
      createdAt: now,
      updatedAt: now,
    },
  ]
}
