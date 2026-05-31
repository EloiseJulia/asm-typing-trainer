import { useRef } from 'react'
import { RotateCcw, TerminalSquare } from 'lucide-react'
import type { KeyboardEvent, UIEvent } from 'react'
import type { ComparisonResult } from '../utils/compare'

type TypingPanelProps = {
  value: string
  onChange: (value: string) => void
  onReset: () => void
  comparison: ComparisonResult
  hasSource: boolean
}

const visibleSpace = '\u00a0'
const tabIndent = '\t'

export function TypingPanel({
  value,
  onChange,
  onReset,
  comparison,
  hasSource,
}: TypingPanelProps) {
  const highlightRef = useRef<HTMLDivElement>(null)
  const textareaRef = useRef<HTMLTextAreaElement>(null)

  const syncScroll = (event: UIEvent<HTMLTextAreaElement>) => {
    if (!highlightRef.current) {
      return
    }

    highlightRef.current.scrollTop = event.currentTarget.scrollTop
    highlightRef.current.scrollLeft = event.currentTarget.scrollLeft
  }

  const handleKeyDown = (event: KeyboardEvent<HTMLTextAreaElement>) => {
    if (event.key !== 'Tab') {
      return
    }

    event.preventDefault()

    const textarea = event.currentTarget
    const { selectionStart, selectionEnd } = textarea
    const nextValue =
      value.slice(0, selectionStart) + tabIndent + value.slice(selectionEnd)

    onChange(nextValue)

    requestAnimationFrame(() => {
      const nextCursorPosition = selectionStart + tabIndent.length
      textarea.selectionStart = nextCursorPosition
      textarea.selectionEnd = nextCursorPosition
    })
  }

  return (
    <section className="typing-panel" aria-labelledby="typing-code-title">
      <div className="panel-header">
        <div className="panel-title-row">
          <TerminalSquare className="panel-icon" aria-hidden="true" />
          <h2 id="typing-code-title">我的输入</h2>
        </div>
        <button type="button" className="button" onClick={onReset}>
          <RotateCcw aria-hidden="true" />
          重置
        </button>
      </div>

      <div className="typing-stats" aria-label="当前练习进度">
        <Stat label="进度" value={`${comparison.progressPercent}%`} />
        <Stat
          label="连续匹配"
          value={`${comparison.matchedPrefixCount}/${comparison.totalCharacterCount}`}
        />
        <Stat label="有效输入" value={comparison.effectiveInputCount.toString()} />
        <Stat label="错误" value={comparison.errorCount.toString()} />
      </div>

      <div className="progress-track" aria-hidden="true">
        <div
          className="progress-fill"
          style={{ width: `${comparison.progressPercent}%` }}
        />
      </div>

      {comparison.isComplete && (
        <div className="success-message" role="status">
          ✅ 已完全匹配目标代码
        </div>
      )}

      <div className="typing-editor">
        <div ref={highlightRef} className="typing-highlight" aria-hidden="true">
          {comparison.characters.length > 0 ? (
            comparison.characters.map((character, index) => (
              <span
                key={`${index}-${character.char}`}
                className={`char-${character.status}`}
              >
                {character.char === ' ' ? visibleSpace : character.char}
              </span>
            ))
          ) : (
            <span className="char-ignored">
              在这里输入你记忆或抄写的汇编代码...
            </span>
          )}
        </div>
        <textarea
          ref={textareaRef}
          className="typing-textarea"
          value={value}
          onChange={(event) => onChange(event.target.value)}
          onKeyDown={handleKeyDown}
          onScroll={syncScroll}
          disabled={!hasSource}
          spellCheck={false}
          aria-label="我的输入"
        />
      </div>
    </section>
  )
}

function Stat({ label, value }: { label: string; value: string }) {
  return (
    <div className="stat-card">
      <span className="stat-label">{label}</span>
      <span className="stat-value">{value}</span>
    </div>
  )
}
