import { beforeEach, expect, test } from '@jest/globals'
import * as TextDocument from '../src/parts/TextDocument/TextDocument.ts'
import { tokenizeIncremental } from '../src/parts/TokenizeIncremental/TokenizeIncremental.ts'
import * as TokenizerMap from '../src/parts/TokenizerMap/TokenizerMap.ts'

const editorId = 1
const languageId = 'test'

beforeEach(() => {
  TextDocument.dispose(editorId)
  TokenizerMap.set(languageId, {
    hasArrayReturn: true,
    initialLineState: { state: 1 },
    tokenizeLine: (line: string) => ({ state: 1, tokens: [0, line.length] }),
  })
})

test('returns the changed token', () => {
  TextDocument.setLines(editorId, ['abc'])
  expect(tokenizeIncremental(editorId, languageId, 'abc', 'abcx', 0, 0)).toEqual([{ columnIndex: 0, rowIndex: 0, text: 'abcx' }])
})

test('returns no incremental edits for a document that was never sent', () => {
  expect(tokenizeIncremental(editorId, languageId, 'abc', 'abcx', 0, 0)).toBeUndefined()
})
