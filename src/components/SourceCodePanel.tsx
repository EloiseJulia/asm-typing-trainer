import { ClipboardCopy, FileCode2 } from 'lucide-react'

type SourceCodePanelProps = {
  sourceCode: string
  onCopySource: () => void
  copyMessage: string
}

export function SourceCodePanel({
  sourceCode,
  onCopySource,
  copyMessage,
}: SourceCodePanelProps) {
  return (
    <section className="code-panel" aria-labelledby="source-code-title">
      <div className="panel-header">
        <div className="panel-title-row">
          <FileCode2 className="panel-icon" aria-hidden="true" />
          <h2 id="source-code-title">目标汇编代码</h2>
        </div>
        <div className="panel-actions">
          <span className="copy-message" aria-live="polite">
            {copyMessage}
          </span>
          <button
            type="button"
            className="button"
            onClick={onCopySource}
            disabled={!sourceCode.trim()}
            title="复制目标代码"
          >
            <ClipboardCopy aria-hidden="true" />
            复制
          </button>
        </div>
      </div>

      <pre className="source-view">
        {sourceCode.trim().length > 0 ? (
          sourceCode
        ) : (
          <span className="empty-source">尚未加载目标代码。</span>
        )}
      </pre>
    </section>
  )
}
