import { expect, test } from '@jest/globals'
import * as IsTextMateGrammarPath from '../src/parts/IsTextMateGrammarPath/IsTextMateGrammarPath.ts'

test.each([
  ['/extensions/a/syntaxes/test.tmLanguage.json', true],
  ['/extensions/a/syntaxes/test.json', true],
  ['/extensions/a/syntaxes/test.tmLanguage', true],
  ['/extensions/a/syntaxes/TEST.TMLANGUAGE', true],
  ['/extensions/a/syntaxes/test.plist', true],
  ['https://example.com/test.tmLanguage.json?v=1', true],
  ['https://example.com/test.tmLanguage.json#hash', true],
  ['/extensions/a/src/tokenizeTest.js', false],
  ['/extensions/a/src/tokenizeJson.js', false],
  ['https://example.com/tokenize.js?file=a.json', false],
])('%s', (path, expected) => {
  expect(IsTextMateGrammarPath.isTextMateGrammarPath(path)).toBe(expected)
})
