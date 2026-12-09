import { beforeAll, expect, jest, test } from '@jest/globals'
import * as GetLineInfos from '../src/parts/GetLineInfos/GetLineInfos.ts'
import * as GetTokensViewport from '../src/parts/GetTokensViewport/GetTokensViewport.ts'
import * as TextMateTokenType from '../src/parts/TextMateTokenType/TextMateTokenType.ts'
import * as TokenizeCodeBlock from '../src/parts/TokenizeCodeBlock/TokenizeCodeBlock.ts'
import * as TokenizeIncremental from '../src/parts/TokenizeIncremental/TokenizeIncremental.ts'
import * as Tokenizer from '../src/parts/Tokenizer/Tokenizer.ts'
import * as TokenizerMap from '../src/parts/TokenizerMap/TokenizerMap.ts'
import { extraFiles, fixtureUrl, mockFetch } from './MockFetch.ts'

const { Comment, Heading, Keyword, KeywordControl, Numeric, PunctuationString, PunctuationTag, String, Text } = TextMateTokenType.TokenType

beforeAll(async () => {
  mockFetch()
  await Tokenizer.loadTokenizer('unit-test', fixtureUrl('test.tmLanguage.json'))
})

const tokenizeLines = (languageId: string, lines: readonly string[]) => {
  const tokenizer = TokenizerMap.get(languageId)
  return GetLineInfos.getLineInfos(lines, tokenizer, languageId)
}

test('loadTokenizer returns the token map of TextMate tokenizers', async () => {
  const tokenMap = await Tokenizer.loadTokenizer('unit-test-2', fixtureUrl('test.tmLanguage.json'))
  expect(tokenMap).toBe(TextMateTokenType.TokenMap)
  expect(TokenizerMap.get('unit-test-2')).toBe(TokenizerMap.get('unit-test'))
})

test('keywords, numbers, constants and operators', () => {
  expect(tokenizeLines('unit-test', ['if x = 12 + true'])).toEqual([
    [
      'if',
      'Token KeywordControl',
      ' x ',
      'Token Text',
      '=',
      'Token KeywordOperator',
      ' ',
      'Token Text',
      '12',
      'Token Numeric',
      ' ',
      'Token Text',
      '+',
      'Token KeywordOperator',
      ' ',
      'Token Text',
      'true',
      'Token LanguageConstant',
    ],
  ])
})

test('storage types are keywords', () => {
  const tokenizer = TokenizerMap.get('unit-test')
  const result = tokenizer.tokenizeLine('let', tokenizer.initialLineState)
  expect(result.tokens).toEqual([Keyword, 3])
})

test('strings with punctuation and escapes', () => {
  const tokenizer = TokenizerMap.get('unit-test')
  const result = tokenizer.tokenizeLine('"a\\"b"', tokenizer.initialLineState)
  expect(result.tokens).toEqual([PunctuationString, 1, String, 4, PunctuationString, 1])
})

test('line comments', () => {
  const tokenizer = TokenizerMap.get('unit-test')
  const result = tokenizer.tokenizeLine('return // done', tokenizer.initialLineState)
  expect(result.tokens).toEqual([KeywordControl, 6, Text, 1, Comment, 7])
})

test('block comments across multiple lines and empty lines', () => {
  expect(tokenizeLines('unit-test', ['1 /* start', '', 'if', 'end */ 2'])).toEqual([
    ['1', 'Token Numeric', ' ', 'Token Text', '/* start', 'Token Comment'],
    [],
    ['if', 'Token Comment'],
    ['end */', 'Token Comment', ' ', 'Token Text', '2', 'Token Numeric'],
  ])
})

test('unicode characters use utf-16 offsets', () => {
  expect(tokenizeLines('unit-test', ['"😀你好" if'])).toEqual([
    ['"', 'Token PunctuationString', '😀你好', 'Token String', '"', 'Token PunctuationString', ' ', 'Token Text', 'if', 'Token KeywordControl'],
  ])
})

test('tokenizeCodeBlock', async () => {
  const lineInfos = await TokenizeCodeBlock.tokenizeCodeBlock('const a = 1\n/* x */', 'unit-test', fixtureUrl('test.tmLanguage.json'))
  expect(lineInfos).toEqual([
    ['const', 'Token Keyword', ' a ', 'Token Text', '=', 'Token KeywordOperator', ' ', 'Token Text', '1', 'Token Numeric'],
    ['/* x */', 'Token Comment'],
  ])
})

test('getTokensViewport keeps block comment state between viewports and after edits', () => {
  const editorId = 1001
  const lines = ['/*', 'a', 'b', '*/', 'if']
  const editor = { languageId: 'unit-test' }
  const first = GetTokensViewport.getTokensViewport(editor, 0, 2, true, editorId, lines)
  expect(first.tokens.map((line) => line.tokens)).toEqual([
    [Comment, 2],
    [Comment, 1],
  ])
  const second = GetTokensViewport.getTokensViewport(editor, 2, 5, false, editorId, [])
  expect(second.tokens.map((line) => line.tokens)).toEqual([
    [Comment, 1],
    [Comment, 2],
    [KeywordControl, 2],
  ])
  expect(structuredClone(second)).toEqual(second)

  // removing the start of the block comment
  const edited = GetTokensViewport.getTokensViewport(editor, 0, 5, true, editorId, ['//', 'a', 'b', '*/', 'if'])
  expect(edited.tokens.map((line) => line.tokens)).toEqual([
    [Comment, 2],
    [Text, 1],
    [Text, 1],
    [Text, 2],
    [KeywordControl, 2],
  ])
})

test('tokenizeIncremental', () => {
  const editorId = 1002
  GetTokensViewport.getTokensViewport({ languageId: 'unit-test' }, 0, 1, true, editorId, ['"ab" if'])
  expect(TokenizeIncremental.tokenizeIncremental(editorId, 'unit-test', '"ab" if', '"abc" if', 0, 0)).toEqual([
    {
      columnIndex: 1,
      rowIndex: 0,
      text: 'abc',
    },
  ])
})

test('tokenizeIncremental uses the state of the previous line', () => {
  const editorId = 1003
  GetTokensViewport.getTokensViewport({ languageId: 'unit-test' }, 0, 2, true, editorId, ['/*', 'ab'])
  expect(TokenizeIncremental.tokenizeIncremental(editorId, 'unit-test', 'ab', 'abc', 1, 0)).toEqual([
    {
      columnIndex: 0,
      rowIndex: 1,
      text: 'abc',
    },
  ])
})

test('plist grammar', async () => {
  const tokenMap = await Tokenizer.loadTokenizer('plist-unit-test', fixtureUrl('test.tmLanguage'))
  expect(tokenMap).toBe(TextMateTokenType.TokenMap)
  expect(tokenizeLines('plist-unit-test', ['while 1'])).toEqual([['while', 'Token KeywordControl', ' 1', 'Token Text']])
})

test('grammars can include other loaded grammars', async () => {
  await Tokenizer.loadTokenizer('embedding-unit-test', fixtureUrl('embedding.tmLanguage.json'))
  const tokenizer = TokenizerMap.get('embedding-unit-test')
  let state = tokenizer.initialLineState
  const tokens: number[][] = []
  for (const line of ['# Title', '```', 'if 1', '```', 'if']) {
    const result = tokenizer.tokenizeLine(line, state)
    tokens.push(result.tokens)
    state = result
  }
  expect(tokens).toEqual([
    [Heading, 7],
    [PunctuationTag, 3],
    [KeywordControl, 2, Text, 1, Numeric, 1],
    [PunctuationTag, 3],
    [Text, 2],
  ])
})

test('error - grammar file not found', async () => {
  const spy = jest.spyOn(console, 'error').mockImplementation(() => {})
  const tokenMap = await Tokenizer.loadTokenizer('missing-unit-test', fixtureUrl('missing.tmLanguage.json'))
  expect(tokenMap).toBeUndefined()
  expect(spy).toHaveBeenCalledWith(new Error('Failed to load "test://fixtures/missing.tmLanguage.json": 404 Not Found'))
  spy.mockRestore()
  expect(TokenizerMap.get('missing-unit-test').TokenMap).toEqual({ 1: 'Text' })
})

test('error - grammar without scope name', async () => {
  const url = 'test://extra/no-scope.tmLanguage.json'
  extraFiles[url] = '{"patterns":[]}'
  const spy = jest.spyOn(console, 'error').mockImplementation(() => {})
  const tokenMap = await Tokenizer.loadTokenizer('no-scope-unit-test', url)
  expect(tokenMap).toBeUndefined()
  expect(spy).toHaveBeenCalledWith(new Error(`grammar.scopeName should be a non-empty string in "${url}"`))
  spy.mockRestore()
})

test('error - invalid grammar json', async () => {
  const url = 'test://extra/invalid.tmLanguage.json'
  extraFiles[url] = '{'
  const spy = jest.spyOn(console, 'error').mockImplementation(() => {})
  const tokenMap = await Tokenizer.loadTokenizer('invalid-unit-test', url)
  expect(tokenMap).toBeUndefined()
  expect(spy).toHaveBeenCalledTimes(1)
  spy.mockRestore()
})

test('error - invalid regular expression in grammar', async () => {
  const url = 'test://extra/invalid-regex.tmLanguage.json'
  extraFiles[url] = JSON.stringify({ scopeName: 'source.invalid-regex', patterns: [{ name: 'keyword', match: '(' }] })
  const errorSpy = jest.spyOn(console, 'error').mockImplementation(() => {})
  await Tokenizer.loadTokenizer('invalid-regex-unit-test', url)
  const tokenizer = TokenizerMap.get('invalid-regex-unit-test')
  const result = GetLineInfos.getLineInfos(['abc'], tokenizer, 'invalid-regex-unit-test')
  expect(result).toHaveLength(1)
  errorSpy.mockRestore()
})

test('grammar url with query string', async () => {
  const url = 'test://extra/query.tmLanguage.json?version=1'
  extraFiles[url] = JSON.stringify({ scopeName: 'source.query', patterns: [{ name: 'keyword.control', match: 'do' }] })
  expect(await Tokenizer.loadTokenizer('query-unit-test', url)).toBe(TextMateTokenType.TokenMap)
  expect(tokenizeLines('query-unit-test', ['do x'])).toEqual([['do', 'Token KeywordControl', ' x', 'Token Text']])
})

test('a failed grammar load can be retried', async () => {
  const url = 'test://extra/later.tmLanguage.json'
  const spy = jest.spyOn(console, 'error').mockImplementation(() => {})
  expect(await Tokenizer.loadTokenizer('later-unit-test', url)).toBeUndefined()
  spy.mockRestore()
  extraFiles[url] = JSON.stringify({ scopeName: 'source.later', patterns: [{ name: 'comment.line', match: '#.*' }] })
  expect(await Tokenizer.loadTokenizer('later-unit-test', url)).toBe(TextMateTokenType.TokenMap)
  expect(tokenizeLines('later-unit-test', ['a # b'])).toEqual([['a ', 'Token Text', '# b', 'Token Comment']])
})
