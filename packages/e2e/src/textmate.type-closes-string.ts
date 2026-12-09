import type { Test } from '@lvce-editor/test-with-playwright'

export const name = 'textmate.type-closes-string'

export const test: Test = async ({ Editor, expect, Extension, FileSystem, Locator, Main, Workspace }) => {
  // arrange
  await Extension.addWebExtension(import.meta.resolve('../fixtures/textmate-basic'))
  const tmpDir = await FileSystem.getTmpDir()
  await FileSystem.writeFile(`${tmpDir}/test.tmbasic`, '"abc')
  await Workspace.setUri(tmpDir)
  await Main.openUri(`${tmpDir}/test.tmbasic`)

  // act
  await Editor.setCursor(0, 4)
  await Editor.type('" if')

  // assert
  const row = Locator('.EditorRow').nth(0)
  await expect(row.locator('.Token.KeywordControl')).toHaveText('if')
}
