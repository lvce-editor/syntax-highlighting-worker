import type { Test } from '@lvce-editor/test-with-playwright'

export const name = 'textmate.scroll-keeps-state'

export const test: Test = async ({ Editor, expect, Extension, FileSystem, Locator, Main, Workspace }) => {
  // arrange
  await Extension.addWebExtension(import.meta.resolve('../fixtures/textmate-basic'))
  const tmpDir = await FileSystem.getTmpDir()
  await FileSystem.writeFile(
    `${tmpDir}/test.tmbasic`,
    ['/*', ...Array.from({ length: 300 }, (_, index) => `inside ${index}`), '*/', 'return 1'].join('\n'),
  )
  await Workspace.setUri(tmpDir)
  await Main.openUri(`${tmpDir}/test.tmbasic`)

  // act
  await Editor.setDeltaY(100_000)

  // assert
  const lastRow = Locator('.EditorRow', { hasText: 'return 1' })
  await expect(lastRow.locator('.Token.KeywordControl')).toHaveText('return ')
  const commentRow = Locator('.EditorRow', { hasText: 'inside 299' })
  await expect(commentRow.locator('.Token.Comment')).toHaveText('inside 299')
}
