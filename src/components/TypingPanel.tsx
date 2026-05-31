import { useMemo, useRef } from 'react'
import { RotateCcw, TerminalSquare } from 'lucide-react'
import type { ChangeEvent, KeyboardEvent, UIEvent } from 'react'
import type { ComparisonResult } from '../utils/compare'
import {
  getCompletableAssemblyLines,
  normalizeAssemblyCode,
} from '../utils/normalize'

type TypingPanelProps = {
  value: string
  onChange: (value: string) => void
  onReset: () => void
  sourceCode: string
  comparison: ComparisonResult
  hasSource: boolean
}

const visibleSpace = '\u00a0'
const tabIndent = '\t'
const lineCompletionShortcut = '...'

const getCurrentLineRange = (text: string, cursorPosition: number) => {
  const lineStart = text.lastIndexOf('\n', cursorPosition - 1) + 1
  const nextLineBreak = text.indexOf('\n', cursorPosition)
  const lineEnd = nextLineBreak === -1 ? text.length : nextLineBreak

  return { lineStart, lineEnd }
}

export function TypingPanel({
  value,
  onChange,
  onReset,
  sourceCode,
  comparison,
  hasSource,
}: TypingPanelProps) {
  const highlightRef = useRef<HTMLDivElement>(null)
  const textareaRef = useRef<HTMLTextAreaElement>(null)
  const completableLines = useMemo(
    () => getCompletableAssemblyLines(sourceCode),
    [sourceCode],
  )

  const syncScroll = (event: UIEvent<HTMLTextAreaElement>) => {
    if (!highlightRef.current) {
      return
    }

    highlightRef.current.scrollTop = event.currentTarget.scrollTop
    highlightRef.current.scrollLeft = event.currentTarget.scrollLeft
  }

  const handleKeyDown = (event: KeyboardEvent<HTMLTextAreaElement>) => {
    if (event.key === 'Tab') {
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

      return
    }

    if (event.key === 'Enter') {
      event.preventDefault()

      const textarea = event.currentTarget
      const { selectionStart, selectionEnd } = textarea
      const { lineStart } = getCurrentLineRange(value, selectionStart)
      const currentLinePrefix = value.slice(lineStart, selectionStart)
      const currentIndent = currentLinePrefix.match(/^[\t ]*/u)?.[0] ?? ''
      const insertedText = `\n${currentIndent}`
      const nextValue =
        value.slice(0, selectionStart) + insertedText + value.slice(selectionEnd)

      onChange(nextValue)

      requestAnimationFrame(() => {
        const nextCursorPosition = selectionStart + insertedText.length
        textarea.selectionStart = nextCursorPosition
        textarea.selectionEnd = nextCursorPosition
      })

      return
    }

    if (event.key === 'Backspace' || event.key === 'Delete') {
      const textarea = event.currentTarget
      const { selectionStart, selectionEnd } = textarea

      if (selectionStart !== selectionEnd) {
        return
      }

      const { lineStart, lineEnd } = getCurrentLineRange(value, selectionStart)
      const currentLine = value.slice(lineStart, lineEnd)
      const indentLength = currentLine.match(/^[\t ]*/u)?.[0].length ?? 0
      const firstContentIndex = lineStart + indentLength
      const isInsideIndent =
        indentLength > 0 &&
        selectionStart >= lineStart &&
        selectionStart <= firstContentIndex

      if (!isInsideIndent) {
        return
      }

      event.preventDefault()

      const nextValue = value.slice(0, lineStart) + value.slice(firstContentIndex)
      onChange(nextValue)

      requestAnimationFrame(() => {
        textarea.selectionStart = lineStart
        textarea.selectionEnd = lineStart
      })
    }
  }

  const completeLineShortcut = (nextValue: string, cursorPosition: number) => {
    const { lineStart, lineEnd } = getCurrentLineRange(nextValue, cursorPosition)
    const currentLine = nextValue.slice(lineStart, lineEnd)

    if (!currentLine.includes(lineCompletionShortcut)) {
      return null
    }

    const previousLines = nextValue.slice(0, lineStart).split(/\r?\n/u)
    const targetLineIndex = previousLines.filter(
      (line) => normalizeAssemblyCode(line).length > 0,
    ).length
    const targetLine = completableLines[targetLineIndex]

    if (!targetLine) {
      return null
    }

    const completedValue =
      nextValue.slice(0, lineStart) + targetLine + nextValue.slice(lineEnd)

    return {
      value: completedValue,
      cursorPosition: lineStart + targetLine.length,
    }
  }

  const handleChange = (event: ChangeEvent<HTMLTextAreaElement>) => {
    const nextValue = event.target.value
    const completedLine = completeLineShortcut(
      nextValue,
      event.target.selectionStart,
    )

    if (!completedLine) {
      onChange(nextValue)
      return
    }

    onChange(completedLine.value)

    requestAnimationFrame(() => {
      const textarea = textareaRef.current

      if (!textarea) {
        return
      }

      textarea.selectionStart = completedLine.cursorPosition
      textarea.selectionEnd = completedLine.cursorPosition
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
          onChange={handleChange}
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
