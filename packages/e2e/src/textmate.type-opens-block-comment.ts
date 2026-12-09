import type { Test } from '@lvce-editor/test-with-playwright'

export const name = 'textmate.type-opens-block-comment'

export const test: Test = async ({ Editor, expect, Extension, FileSystem, Locator, Main, Workspace }) => {
  // arrange
  await Extension.addWebExtension(import.meta.resolve('../fixtures/textmate-basic'))
  const tmpDir = await FileSystem.getTmpDir()
  await FileSystem.writeFile(`${tmpDir}/test.tmbasic`, 'a\nif\nb')
  await Workspace.setUri(tmpDir)
  await Main.openUri(`${tmpDir}/test.tmbasic`)

  // act
  const rows = Locator('.EditorRow')
  await expect(rows.nth(1).locator('.Token.KeywordControl')).toHaveText('if')
  await Editor.setCursor(0, 0)
  await Editor.type('/*')

  // assert
  await expect(rows.nth(1).locator('.Token.Comment')).toHaveText('if')
  await expect(rows.nth(1).locator('.Token.KeywordControl')).toHaveCount(0)
}
