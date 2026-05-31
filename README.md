# 汇编代码跟打练习工具

一个本地运行的 React + Vite + TypeScript 前端项目，用于汇编代码跟打、纠错和实时高亮练习。

## 功能

- 上传 `.asm` / `.txt` 文件，或直接粘贴目标汇编代码
- 左侧保留显示完整原始代码，包括缩进、空行和注释
- 右侧实时输入并按字符高亮：正确为绿色，错误为红色
- 比对时忽略大小写、空格、缩进、空行，以及每行 `;` 后的注释
- 显示连续匹配进度、有效输入字符数、正确字符数和完成状态
- 内置示例代码、重置输入、复制目标代码

## 目录结构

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

## 启动

```bash
npm install
npm run dev
```

启动后在浏览器打开终端里显示的 localhost 地址即可使用，通常是 `http://localhost:5173/`。

## 构建检查

```bash
npm run build
```
