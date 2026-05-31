export type NormalizedCharacter = {
  rawIndex: number
  rawChar: string
  normalizedChar: string
}

export type NormalizedAssembly = {
  normalizedText: string
  characters: NormalizedCharacter[]
}

const isWhitespace = (char: string) => /\s/u.test(char)

export function normalizeAssemblyCodeWithMap(code: string): NormalizedAssembly {
  const characters: NormalizedCharacter[] = []
  let isInComment = false

  for (let index = 0; index < code.length; index += 1) {
    const rawChar = code[index]

    if (rawChar === '\n' || rawChar === '\r') {
      isInComment = false
      continue
    }

    if (isInComment) {
      continue
    }

    if (rawChar === ';') {
      isInComment = true
      continue
    }

    if (isWhitespace(rawChar)) {
      continue
    }

    characters.push({
      rawIndex: index,
      rawChar,
      normalizedChar: rawChar.toLowerCase(),
    })
  }

  return {
    normalizedText: characters
      .map((character) => character.normalizedChar)
      .join(''),
    characters,
  }
}

export function normalizeAssemblyCode(code: string): string {
  return normalizeAssemblyCodeWithMap(code).normalizedText
}

export function getCompletableAssemblyLines(code: string): string[] {
  return code
    .split(/\r?\n/u)
    .map((line) => line.split(';')[0].trimEnd())
    .filter((line) => normalizeAssemblyCode(line).length > 0)
}

export function getIgnoredRawIndexes(code: string): Set<number> {
  const effectiveIndexes = new Set(
    normalizeAssemblyCodeWithMap(code).characters.map((character) => character.rawIndex),
  )
  const ignoredIndexes = new Set<number>()

  for (let index = 0; index < code.length; index += 1) {
    if (!effectiveIndexes.has(index)) {
      ignoredIndexes.add(index)
    }
  }

  return ignoredIndexes
}
