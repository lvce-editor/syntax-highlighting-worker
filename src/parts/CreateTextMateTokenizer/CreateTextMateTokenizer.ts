import type { IGrammar, StateStack } from 'vscode-textmate'
import * as TextMateTokenType from '../TextMateTokenType/TextMateTokenType.ts'

const FOREGROUND_MASK = 0b0000_0000_1111_1111_1000_0000_0000_0000
const FOREGROUND_OFFSET = 15

/**
 * Like VS Code, very long lines are not tokenized.
 */
export const maxLineLength = 20_000

/**
 * The maximum time in milliseconds to tokenize one line.
 */
const timeLimit = 500

/**
 * The line state which the worker caches and sends to the editor worker must
 * be structured cloneable, so the native TextMate rule stacks are kept here.
 */
const ruleStacks = new WeakMap<object, StateStack>()

const pushToken = (tokens: number[], tokenType: number, length: number): void => {
  if (length <= 0) {
    return
  }
  const lastIndex = tokens.length - 2
  if (lastIndex >= 0 && tokens[lastIndex] === tokenType) {
    tokens[lastIndex + 1] += length
    return
  }
  tokens.push(tokenType, length)
}

/**
 * Converts binary TextMate tokens (start index, metadata) into the
 * [tokenType, length] pairs of the syntax highlighting worker.
 */
export const getTokens = (binaryTokens: Uint32Array, lineLength: number, tokenTypes: Uint8Array): number[] => {
  const tokens: number[] = []
  for (let i = 0; i < binaryTokens.length; i += 2) {
    const startIndex = Math.min(binaryTokens[i], lineLength)
    const endIndex = i + 2 < binaryTokens.length ? Math.min(binaryTokens[i + 2], lineLength) : lineLength
    const colorId = (binaryTokens[i + 1] & FOREGROUND_MASK) >>> FOREGROUND_OFFSET
    const tokenType = tokenTypes[colorId] || TextMateTokenType.TokenType.Text
    pushToken(tokens, tokenType, endIndex - startIndex)
  }
  return tokens
}

export const createTextMateTokenizer = (grammar: IGrammar, initialRuleStack: StateStack, tokenTypes: Uint8Array) => {
  const getRuleStack = (lineState: any): StateStack => {
    return (lineState && ruleStacks.get(lineState)) || initialRuleStack
  }

  const tokenizeLine = (line: string, lineState: any) => {
    const ruleStack = getRuleStack(lineState)
    if (line.length > maxLineLength) {
      const result = {
        tokens: [TextMateTokenType.TokenType.Text, line.length],
        state: 1,
      }
      ruleStacks.set(result, ruleStack)
      return result
    }
    const { tokens: binaryTokens, ruleStack: nextRuleStack, stoppedEarly } = grammar.tokenizeLine2(line, ruleStack, timeLimit)
    const result = {
      tokens: getTokens(binaryTokens, line.length, tokenTypes),
      state: 1,
    }
    // Like VS Code, continue with the previous state when tokenizing the line took too long.
    ruleStacks.set(result, stoppedEarly ? ruleStack : nextRuleStack)
    return result
  }

  return {
    hasArrayReturn: true,
    initialLineState: {
      state: 1,
    },
    tokenizeLine,
    TokenMap: TextMateTokenType.TokenMap,
  }
}
