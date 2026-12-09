import type { Test } from '@lvce-editor/test-with-playwright'

export const name = 'textmate.whitespace-only-lines'

export const test: Test = async ({ expect, Extension, FileSystem, Locator, Main, Workspace }) => {
  // arrange
  await Extension.addWebExtension(import.meta.resolve('../fixtures/textmate-basic'))
  const tmpDir = await FileSystem.getTmpDir()
  await FileSystem.writeFile(`${tmpDir}/test.tmbasic`, '  \n	\nif')
  await Workspace.setUri(tmpDir)

  // act
  await Main.openUri(`${tmpDir}/test.tmbasic`)

  // assert
  const rows = Locator('.EditorRow')
  await expect(rows.nth(2).locator('.Token.KeywordControl')).toHaveText('if')
}
