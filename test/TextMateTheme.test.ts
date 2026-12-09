import { expect, test } from '@jest/globals'
import * as TextMateTheme from '../src/parts/TextMateTheme/TextMateTheme.ts'
import * as TextMateTokenType from '../src/parts/TextMateTokenType/TextMateTokenType.ts'

test('getColor', () => {
  expect(TextMateTheme.getColor(TextMateTokenType.TokenType.Comment)).toBe('#000002')
  expect(TextMateTheme.getColor(26)).toBe('#00001A')
})

test('getTokenTypes', () => {
  const colorMap = ['', '#000001', '#FFFFFF', '#000002', '#00001A', '#ABCDEF']
  expect([...TextMateTheme.getTokenTypes(colorMap)]).toEqual([
    TextMateTokenType.TokenType.Text,
    TextMateTokenType.TokenType.Text,
    TextMateTokenType.TokenType.Text,
    TextMateTokenType.TokenType.Comment,
    TextMateTokenType.TokenType.Macro,
    TextMateTokenType.TokenType.Text,
  ])
})

test('every scope rule maps to a token class', () => {
  for (const rule of TextMateTokenType.scopeRules) {
    expect(TextMateTokenType.TokenMap[rule.tokenType]).toEqual(expect.any(String))
  }
})

test('the theme has a default rule and one rule per scope rule', () => {
  expect(TextMateTheme.theme.settings).toHaveLength(TextMateTokenType.scopeRules.length + 1)
  expect(TextMateTheme.theme.settings[0].scope).toBeUndefined()
})
