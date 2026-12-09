import type { Test } from '@lvce-editor/test-with-playwright'

export const name = 'textmate.reopen-file'

export const test: Test = async ({ expect, Extension, FileSystem, Locator, Main, Workspace }) => {
  // arrange
  await Extension.addWebExtension(import.meta.resolve('../fixtures/textmate-basic'))
  const tmpDir = await FileSystem.getTmpDir()
  await FileSystem.writeFile(`${tmpDir}/test.tmbasic`, 'if x')
  await Workspace.setUri(tmpDir)
  await Main.openUri(`${tmpDir}/test.tmbasic`)
  await expect(Locator('.EditorRow').nth(0).locator('.Token.KeywordControl')).toHaveText('if')
  await Main.closeAllEditors()

  // act
  await Main.openUri(`${tmpDir}/test.tmbasic`)

  // assert
  await expect(Locator('.EditorRow').nth(0).locator('.Token.KeywordControl')).toHaveText('if')
}
