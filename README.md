# Assembly Typing Trainer

A local React + Vite + TypeScript web app for practicing assembly code typing, correction, and real-time visual feedback.

## Features

- Upload `.asm` / `.txt` files or paste target assembly code directly
- Display the full original source code on the left, preserving indentation, blank lines, and comments
- Type on the right with real-time character highlighting: green for correct characters and red for incorrect ones
- Compare code while ignoring case, spaces, indentation, blank lines, and comments after `;` on each line
- Show continuous match progress, effective input length, correct character count, and completion status
- Includes sample code loading, input reset, and source code copy actions

## Project Structure

```text
asm-typing-trainer/
  src/
    components/
      CodeInputPanel.tsx
      SourceCodePanel.tsx
      TypingPanel.tsx
    data/
      sampleCode.ts
    utils/
      compare.ts
      normalize.ts
    App.tsx
    App.css
    index.css
    main.tsx
  package.json
  README.md
```

## Getting Started

```bash
npm install
npm run dev
```

After the dev server starts, open the localhost URL shown in the terminal. It is usually `http://localhost:5173/`.

## Build Check

```bash
npm run build
```
