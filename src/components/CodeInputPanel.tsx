import { FileUp, Play, RotateCcw } from 'lucide-react'
import type { ChangeEvent, FormEvent, KeyboardEvent } from 'react'

type CodeInputPanelProps = {
  draftCode: string
  onDraftChange: (code: string) => void
  onFileLoaded: (code: string) => void
  onLoadDraft: () => void
  onLoadExample: () => void
}

const acceptedFileTypes = '.asm,.txt,text/plain'

export function CodeInputPanel({
  draftCode,
  onDraftChange,
  onFileLoaded,
  onLoadDraft,
  onLoadExample,
}: CodeInputPanelProps) {
  const handleFileChange = async (event: ChangeEvent<HTMLInputElement>) => {
    const file = event.target.files?.[0]

    if (!file) {
      return
    }

    const text = await file.text()
    onFileLoaded(text)
    event.target.value = ''
  }

  const handleSubmit = (event: FormEvent<HTMLFormElement>) => {
    event.preventDefault()
    onLoadDraft()
  }

  const handleDraftKeyDown = (event: KeyboardEvent<HTMLTextAreaElement>) => {
    if (event.key === 'Enter' && (event.ctrlKey || event.metaKey)) {
      event.preventDefault()
      onLoadDraft()
    }
  }

  return (
    <section className="setup-panel" aria-labelledby="load-code-title">
      <form onSubmit={handleSubmit}>
        <div className="setup-header">
          <div className="panel-title-row">
            <FileUp className="panel-icon" aria-hidden="true" />
            <h2 id="load-code-title">加载练习代码</h2>
          </div>
          <div className="panel-actions">
            <label className="file-button" title="上传 .asm 或 .txt 文件">
              <FileUp aria-hidden="true" />
              上传文件
              <input
                type="file"
                accept={acceptedFileTypes}
                onChange={handleFileChange}
              />
            </label>
            <button type="button" className="button" onClick={onLoadExample}>
              <RotateCcw aria-hidden="true" />
              加载示例
            </button>
            <button type="submit" className="button primary">
              <Play aria-hidden="true" />
              加载代码
            </button>
          </div>
        </div>

        <textarea
          className="source-draft"
          value={draftCode}
          onChange={(event) => onDraftChange(event.target.value)}
          onKeyDown={handleDraftKeyDown}
          spellCheck={false}
          placeholder="在这里粘贴目标汇编代码，然后点击加载代码。"
          aria-label="粘贴目标汇编代码"
        />
      </form>
    </section>
  )
}
