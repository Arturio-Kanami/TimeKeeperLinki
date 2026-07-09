import { useMemo, useState } from 'react'
import type { NewTaskInput } from '../models/task'
import { parseBulkTaskText } from '../utils/bulkImport'

type BulkImportPanelProps = {
  onImport: (tasks: NewTaskInput[]) => void
}

export function BulkImportPanel({ onImport }: BulkImportPanelProps) {
  const [rawText, setRawText] = useState('')
  const groups = useMemo(() => parseBulkTaskText(rawText), [rawText])
  const taskCount = groups.reduce((count, group) => count + group.tasks.length, 0)

  function handleImport() {
    if (taskCount === 0) {
      return
    }

    onImport(groups.flatMap((group) => group.tasks))
    setRawText('')
  }

  return (
    <section className="bulk-import" aria-label="批量整理文本">
      <div className="section-header">
        <h2>批量整理文本</h2>
        <span>
          {groups.length} 类 / {taskCount} 条
        </span>
      </div>

      <textarea
        className="bulk-import-input"
        placeholder="粘贴大段文本，例如：待办、近期、中期下面的编号事项。系统会按标题分组，并把编号列表转成事项。"
        value={rawText}
        onChange={(event) => setRawText(event.target.value)}
      />

      {taskCount > 0 ? (
        <div className="bulk-import-preview">
          {groups.map((group) => (
            <div className="bulk-import-group" key={group.category}>
              <h3>{group.category}</h3>
              <ul>
                {group.tasks.map((task, index) => (
                  <li key={`${group.category}-${index}`}>{task.title}</li>
                ))}
              </ul>
            </div>
          ))}
        </div>
      ) : (
        <p className="empty-message">粘贴文本后会在这里预览分类结果。</p>
      )}

      <div className="bulk-import-actions">
        <button type="button" onClick={handleImport} disabled={taskCount === 0}>
          导入事项
        </button>
        <button
          type="button"
          className="secondary-button"
          onClick={() => setRawText('')}
          disabled={!rawText.trim()}
        >
          清空
        </button>
      </div>
    </section>
  )
}
