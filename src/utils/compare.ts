import { getIgnoredRawIndexes, normalizeAssemblyCodeWithMap } from './normalize'

export type CharacterStatus = 'correct' | 'incorrect' | 'ignored'

export type HighlightCharacter = {
  char: string
  status: CharacterStatus
}

export type ComparisonResult = {
  targetNormalized: string
  inputNormalized: string
  characters: HighlightCharacter[]
  matchedPrefixCount: number
  correctCharacterCount: number
  effectiveInputCount: number
  totalCharacterCount: number
  remainingCount: number
  errorCount: number
  progressPercent: number
  isComplete: boolean
}

export function compareAssemblyInput(
  userInput: string,
  targetCode: string,
): ComparisonResult {
  const target = normalizeAssemblyCodeWithMap(targetCode)
  const input = normalizeAssemblyCodeWithMap(userInput)
  const ignoredIndexes = getIgnoredRawIndexes(userInput)
  const statusByRawIndex = new Map<number, CharacterStatus>()

  input.characters.forEach((character, normalizedIndex) => {
    const targetChar = target.normalizedText[normalizedIndex]
    statusByRawIndex.set(
      character.rawIndex,
      targetChar !== undefined && character.normalizedChar === targetChar
        ? 'correct'
        : 'incorrect',
    )
  })

  let matchedPrefixCount = 0
  while (
    matchedPrefixCount < input.normalizedText.length &&
    matchedPrefixCount < target.normalizedText.length &&
    input.normalizedText[matchedPrefixCount] ===
      target.normalizedText[matchedPrefixCount]
  ) {
    matchedPrefixCount += 1
  }

  const isComplete =
    target.normalizedText.length > 0 &&
    input.normalizedText === target.normalizedText

  const correctCharacterCount = input.characters.filter(
    (character) => statusByRawIndex.get(character.rawIndex) === 'correct',
  ).length

  const characters: HighlightCharacter[] = []

  for (let index = 0; index < userInput.length; index += 1) {
    const char = userInput[index]
    characters.push({
      char,
      status: isComplete
        ? 'correct'
        : statusByRawIndex.get(index) ??
          (ignoredIndexes.has(index) ? 'ignored' : 'incorrect'),
    })
  }

  return {
    targetNormalized: target.normalizedText,
    inputNormalized: input.normalizedText,
    characters,
    matchedPrefixCount,
    correctCharacterCount,
    effectiveInputCount: input.normalizedText.length,
    totalCharacterCount: target.normalizedText.length,
    remainingCount: Math.max(
      target.normalizedText.length - matchedPrefixCount,
      0,
    ),
    errorCount: input.characters.length - correctCharacterCount,
    progressPercent:
      target.normalizedText.length === 0
        ? 0
        : Math.min(
            Math.round((matchedPrefixCount / target.normalizedText.length) * 100),
            100,
          ),
    isComplete,
  }
}
