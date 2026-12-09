import type { Test } from '@lvce-editor/test-with-playwright'

export const name = 'textmate.set-text'

export const test: Test = async ({ Editor, expect, Extension, FileSystem, Locator, Main, Workspace }) => {
  // arrange
  await Extension.addWebExtension(import.meta.resolve('../fixtures/textmate-basic'))
  const tmpDir = await FileSystem.getTmpDir()
  await FileSystem.writeFile(`${tmpDir}/test.tmbasic`, 'x')
  await Workspace.setUri(tmpDir)
  await Main.openUri(`${tmpDir}/test.tmbasic`)

  // act
  await Editor.setText('// a\nwhile')

  // assert
  const rows = Locator('.EditorRow')
  await expect(rows.nth(0).locator('.Token.Comment')).toHaveText('// a')
  await expect(rows.nth(1).locator('.Token.KeywordControl')).toHaveText('while')
}
