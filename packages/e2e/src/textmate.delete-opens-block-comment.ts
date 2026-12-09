import type { Test } from '@lvce-editor/test-with-playwright'

export const name = 'textmate.delete-opens-block-comment'

export const test: Test = async ({ Editor, expect, Extension, FileSystem, Locator, Main, Workspace }) => {
  // arrange
  await Extension.addWebExtension(import.meta.resolve('../fixtures/textmate-basic'))
  const tmpDir = await FileSystem.getTmpDir()
  await FileSystem.writeFile(`${tmpDir}/test.tmbasic`, '/*\nif\n*/')
  await Workspace.setUri(tmpDir)
  await Main.openUri(`${tmpDir}/test.tmbasic`)

  // act
  const rows = Locator('.EditorRow')
  await expect(rows.nth(1).locator('.Token.Comment')).toHaveText('if')
  await Editor.setCursor(0, 2)
  await Editor.deleteCharacterLeft()
  await Editor.deleteCharacterLeft()

  // assert
  await expect(rows.nth(1).locator('.Token.KeywordControl')).toHaveText('if')
}
