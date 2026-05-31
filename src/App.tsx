import { useMemo, useState } from 'react'
import { CodeInputPanel } from './components/CodeInputPanel'
import { SourceCodePanel } from './components/SourceCodePanel'
import { TypingPanel } from './components/TypingPanel'
import { SAMPLE_ASM_CODE } from './data/sampleCode'
import { compareAssemblyInput } from './utils/compare'
import './App.css'

function App() {
  const [sourceCode, setSourceCode] = useState(SAMPLE_ASM_CODE)
  const [draftCode, setDraftCode] = useState(SAMPLE_ASM_CODE)
  const [userInput, setUserInput] = useState('')
  const [copyMessage, setCopyMessage] = useState('')

  const comparison = useMemo(
    () => compareAssemblyInput(userInput, sourceCode),
    [sourceCode, userInput],
  )

  const loadCode = (code: string) => {
    setSourceCode(code)
    setDraftCode(code)
    setUserInput('')
    setCopyMessage('')
  }

  const handleLoadDraft = () => {
    loadCode(draftCode)
  }

  const handleLoadExample = () => {
    loadCode(SAMPLE_ASM_CODE)
  }

  const handleCopySource = async () => {
    if (!sourceCode.trim()) {
      return
    }

    try {
      await navigator.clipboard.writeText(sourceCode)
      setCopyMessage('已复制')
    } catch {
      setCopyMessage('复制失败')
    }

    window.setTimeout(() => setCopyMessage(''), 1600)
  }

  return (
    <main className="app-shell">
      <header className="app-header">
        <div>
          <p className="eyebrow">Assembly Typing Trainer</p>
          <h1>汇编代码跟打练习</h1>
        </div>
        <div
          className={`completion-badge ${comparison.isComplete ? 'done' : ''}`}
          aria-live="polite"
        >
          {comparison.isComplete ? '已完成' : '练习中'}
        </div>
      </header>

      <CodeInputPanel
        draftCode={draftCode}
        onDraftChange={setDraftCode}
        onFileLoaded={loadCode}
        onLoadDraft={handleLoadDraft}
        onLoadExample={handleLoadExample}
      />

      <section className="workbench" aria-label="汇编代码跟打区域">
        <SourceCodePanel
          sourceCode={sourceCode}
          onCopySource={handleCopySource}
          copyMessage={copyMessage}
        />
        <TypingPanel
          value={userInput}
          onChange={setUserInput}
          onReset={() => setUserInput('')}
          sourceCode={sourceCode}
          comparison={comparison}
          hasSource={sourceCode.trim().length > 0}
        />
      </section>
    </main>
  )
}

export default App
