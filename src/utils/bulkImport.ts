import type { NewTaskInput } from '../models/task'

export type BulkTaskGroup = {
  category: string
  tasks: NewTaskInput[]
}

const itemPattern = /^\s*(?:[-*•]|[0-9０-９]+\s*\S)\s*(.+)$/
const headingPattern =
  /^(待办|近期|中期|长期|今天|明天|本周|本月|以后|目标|想法|灵感|项目|视频|写作)(?:\s*[（(].*[）)])?$/

function cleanLine(line: string): string {
  return line.replace(/\s+/g, ' ').trim()
}

function cleanHeading(line: string): string {
  return cleanLine(line).replace(/[:：]$/, '')
}

function isHeading(line: string): boolean {
  const cleanedLine = cleanHeading(line)
  if (!cleanedLine) {
    return false
  }

  if (headingPattern.test(cleanedLine)) {
    return true
  }

  return cleanedLine.length <= 28 && !/[。！？；;,.，]/.test(cleanedLine)
}

function splitTitleAndNotes(text: string): Pick<NewTaskInput, 'title' | 'notes'> {
  const cleanedText = cleanLine(text)
  const parentheticalMatch = cleanedText.match(/^(.+?)[（(](.+)[）)]$/)
  if (parentheticalMatch) {
    return {
      title: cleanLine(parentheticalMatch[1]),
      notes: cleanLine(parentheticalMatch[2]),
    }
  }

  const commaIndex = cleanedText.search(/[，,；;]/)
  if (commaIndex > 12) {
    return {
      title: cleanLine(cleanedText.slice(0, commaIndex)),
      notes: cleanedText,
    }
  }

  if (cleanedText.length > 64) {
    return {
      title: `${cleanedText.slice(0, 60)}...`,
      notes: cleanedText,
    }
  }

  return {
    title: cleanedText,
  }
}

export function parseBulkTaskText(text: string): BulkTaskGroup[] {
  const groups = new Map<string, NewTaskInput[]>()
  let currentCategory = '未分类'
  let currentItem = ''
  let previousLineWasBlank = true

  function ensureGroup(category: string) {
    if (!groups.has(category)) {
      groups.set(category, [])
    }
  }

  function flushItem() {
    const cleanedItem = cleanLine(currentItem)
    if (!cleanedItem) {
      currentItem = ''
      return
    }

    ensureGroup(currentCategory)
    groups.get(currentCategory)?.push({
      ...splitTitleAndNotes(cleanedItem),
      category: currentCategory,
    })
    currentItem = ''
  }

  text.split(/\r?\n/).forEach((rawLine) => {
    const line = cleanLine(rawLine)
    if (!line) {
      flushItem()
      previousLineWasBlank = true
      return
    }

    const itemMatch = line.match(itemPattern)
    if (itemMatch) {
      flushItem()
      currentItem = itemMatch[1]
      previousLineWasBlank = false
      return
    }

    if (previousLineWasBlank || isHeading(line)) {
      flushItem()
      currentCategory = cleanHeading(line)
      ensureGroup(currentCategory)
      previousLineWasBlank = false
      return
    }

    currentItem = currentItem ? `${currentItem} ${line}` : line
    previousLineWasBlank = false
  })

  flushItem()

  return Array.from(groups.entries())
    .map(([category, tasks]) => ({
      category,
      tasks,
    }))
    .filter((group) => group.tasks.length > 0)
}
