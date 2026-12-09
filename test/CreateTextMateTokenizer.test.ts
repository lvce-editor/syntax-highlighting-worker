import { expect, test } from '@jest/globals'
import * as CreateTextMateTokenizer from '../src/parts/CreateTextMateTokenizer/CreateTextMateTokenizer.ts'
import * as TextMateTokenType from '../src/parts/TextMateTokenType/TextMateTokenType.ts'

const metadata = (colorId: number): number => {
  return colorId << 15
}

const tokenTypes = new Uint8Array([
  0,
  TextMateTokenType.TokenType.Text,
  TextMateTokenType.TokenType.Text,
  TextMateTokenType.TokenType.Keyword,
  TextMateTokenType.TokenType.String,
])

test('getTokens - converts start indices to lengths', () => {
  const binaryTokens = new Uint32Array([0, metadata(3), 2, metadata(1), 3, metadata(4)])
  expect(CreateTextMateTokenizer.getTokens(binaryTokens, 6, tokenTypes)).toEqual([
    TextMateTokenType.TokenType.Keyword,
    2,
    TextMateTokenType.TokenType.Text,
    1,
    TextMateTokenType.TokenType.String,
    3,
  ])
})

test('getTokens - merges adjacent tokens of the same type', () => {
  const binaryTokens = new Uint32Array([0, metadata(4), 1, metadata(4), 3, metadata(4)])
  expect(CreateTextMateTokenizer.getTokens(binaryTokens, 4, tokenTypes)).toEqual([TextMateTokenType.TokenType.String, 4])
})

test('getTokens - empty line', () => {
  const binaryTokens = new Uint32Array([0, metadata(1)])
  expect(CreateTextMateTokenizer.getTokens(binaryTokens, 0, tokenTypes)).toEqual([])
})

test('getTokens - ignores the line break which TextMate appends', () => {
  const binaryTokens = new Uint32Array([0, metadata(3), 2, metadata(1), 3, metadata(4)])
  expect(CreateTextMateTokenizer.getTokens(binaryTokens, 2, tokenTypes)).toEqual([TextMateTokenType.TokenType.Keyword, 2])
})

test('getTokens - unknown color id', () => {
  const binaryTokens = new Uint32Array([0, metadata(100)])
  expect(CreateTextMateTokenizer.getTokens(binaryTokens, 3, tokenTypes)).toEqual([TextMateTokenType.TokenType.Text, 3])
})

test('tokenizeLine - long lines are not tokenized and keep the state', () => {
  let calls = 0
  const grammar: any = {
    tokenizeLine2() {
      calls++
      return { tokens: new Uint32Array([0, metadata(3)]), ruleStack: { id: 'next' }, stoppedEarly: false }
    },
  }
  const tokenizer = CreateTextMateTokenizer.createTextMateTokenizer(grammar, { id: 'initial' } as any, tokenTypes)
  const line = 'a'.repeat(CreateTextMateTokenizer.maxLineLength + 1)
  const result = tokenizer.tokenizeLine(line, tokenizer.initialLineState)
  expect(result.tokens).toEqual([TextMateTokenType.TokenType.Text, line.length])
  expect(calls).toBe(0)
})

test('tokenizeLine - continues with the previous state when tokenization stopped early', () => {
  const ruleStacks: any[] = []
  const grammar: any = {
    tokenizeLine2(line: string, ruleStack: any) {
      ruleStacks.push(ruleStack)
      return { tokens: new Uint32Array([0, metadata(3)]), ruleStack: { id: line }, stoppedEarly: line === 'slow' }
    },
  }
  const initial: any = { id: 'initial' }
  const tokenizer = CreateTextMateTokenizer.createTextMateTokenizer(grammar, initial, tokenTypes)
  const first = tokenizer.tokenizeLine('fast', tokenizer.initialLineState)
  const second = tokenizer.tokenizeLine('slow', first)
  tokenizer.tokenizeLine('next', second)
  expect(ruleStacks).toEqual([initial, { id: 'fast' }, { id: 'fast' }])
})

test('tokenizeLine - the line state is structured cloneable', () => {
  const grammar: any = {
    tokenizeLine2() {
      return { tokens: new Uint32Array([0, metadata(3)]), ruleStack: { native: () => {} }, stoppedEarly: false }
    },
  }
  const tokenizer = CreateTextMateTokenizer.createTextMateTokenizer(grammar, {} as any, tokenTypes)
  const result = tokenizer.tokenizeLine('if', tokenizer.initialLineState)
  expect(structuredClone(result)).toEqual({ state: 1, tokens: [TextMateTokenType.TokenType.Keyword, 2] })
})

test('tokenizeLine - unknown line state starts from the initial state', () => {
  const ruleStacks: any[] = []
  const grammar: any = {
    tokenizeLine2(_line: string, ruleStack: any) {
      ruleStacks.push(ruleStack)
      return { tokens: new Uint32Array([0, metadata(3)]), ruleStack: {}, stoppedEarly: false }
    },
  }
  const initial: any = { id: 'initial' }
  const tokenizer = CreateTextMateTokenizer.createTextMateTokenizer(grammar, initial, tokenTypes)
  tokenizer.tokenizeLine('a', { state: 1 })
  tokenizer.tokenizeLine('a', undefined)
  expect(ruleStacks).toEqual([initial, initial])
})
