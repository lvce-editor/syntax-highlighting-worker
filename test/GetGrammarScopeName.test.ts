import { expect, test } from '@jest/globals'
import * as GetGrammarScopeName from '../src/parts/GetGrammarScopeName/GetGrammarScopeName.ts'

test('json grammar', () => {
  expect(GetGrammarScopeName.getGrammarScopeName('/test.tmLanguage.json', '{"scopeName":"source.test"}')).toBe('source.test')
})

test('json grammar without json file extension', () => {
  expect(GetGrammarScopeName.getGrammarScopeName('/test.tmLanguage', ' {"scopeName":"source.test"}')).toBe('source.test')
})

test('plist grammar', () => {
  const content = '<plist><dict><key>name</key><string>Test</string><key>scopeName</key>\n  <string> source.test </string></dict></plist>'
  expect(GetGrammarScopeName.getGrammarScopeName('/test.tmLanguage', content)).toBe('source.test')
})

test('error - json grammar without scope name', () => {
  expect(() => GetGrammarScopeName.getGrammarScopeName('/test.json', '{"patterns":[]}')).toThrow(
    new Error('grammar.scopeName should be a non-empty string in "/test.json"'),
  )
})

test('error - json grammar with invalid scope name', () => {
  expect(() => GetGrammarScopeName.getGrammarScopeName('/test.json', '{"scopeName":1}')).toThrow(
    new Error('grammar.scopeName should be a non-empty string in "/test.json"'),
  )
})

test('error - plist grammar without scope name', () => {
  expect(() => GetGrammarScopeName.getGrammarScopeName('/test.tmLanguage', '<plist><dict></dict></plist>')).toThrow(
    new Error('grammar.scopeName should be a non-empty string in "/test.tmLanguage"'),
  )
})

test('error - invalid json', () => {
  expect(() => GetGrammarScopeName.getGrammarScopeName('/test.json', '{')).toThrow(SyntaxError)
})
