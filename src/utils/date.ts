import type { Task } from '../models/task'

export function toDateKey(date: Date): string {
  const year = date.getFullYear()
  const month = String(date.getMonth() + 1).padStart(2, '0')
  const day = String(date.getDate()).padStart(2, '0')

  return `${year}-${month}-${day}`
}

export function getTodayKey(): string {
  return toDateKey(new Date())
}

export function parseDateKey(dateKey: string): Date {
  const [year, month, day] = dateKey.split('-').map(Number)
  return new Date(year, month - 1, day)
}

export function addDays(date: Date, days: number): Date {
  const nextDate = new Date(date)
  nextDate.setDate(nextDate.getDate() + days)
  return nextDate
}

export function getWeekDateKeys(dateKey: string): string[] {
  const date = parseDateKey(dateKey)
  const day = date.getDay()
  const mondayOffset = day === 0 ? -6 : 1 - day
  const monday = addDays(date, mondayOffset)

  return Array.from({ length: 7 }, (_, index) => toDateKey(addDays(monday, index)))
}

export function getMonthDateKeys(dateKey: string): string[] {
  const date = parseDateKey(dateKey)
  const firstDay = new Date(date.getFullYear(), date.getMonth(), 1)
  const lastDay = new Date(date.getFullYear(), date.getMonth() + 1, 0)
  const daysInMonth = lastDay.getDate()

  return Array.from({ length: daysInMonth }, (_, index) =>
    toDateKey(addDays(firstDay, index)),
  )
}

export function formatMonthLabel(dateKey: string): string {
  const date = parseDateKey(dateKey)

  return `${date.getFullYear()}-${String(date.getMonth() + 1).padStart(2, '0')}`
}

export function formatShortDateLabel(dateKey: string): string {
  const date = parseDateKey(dateKey)
  const weekdayLabels = ['周日', '周一', '周二', '周三', '周四', '周五', '周六']

  return `${weekdayLabels[date.getDay()]} ${date.getMonth() + 1}/${date.getDate()}`
}

export function sortTasksByTime(tasks: Task[]): Task[] {
  return [...tasks].sort((firstTask, secondTask) => {
    const firstTime = firstTask.time || '99:99'
    const secondTime = secondTask.time || '99:99'

    return firstTime.localeCompare(secondTime)
  })
}
