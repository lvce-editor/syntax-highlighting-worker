import type { Test } from '@lvce-editor/test-with-playwright'

export const name = 'textmate.punctuation'

export const test: Test = async ({ expect, Extension, FileSystem, Locator, Main, Workspace }) => {
  // arrange
  await Extension.addWebExtension(import.meta.resolve('../fixtures/textmate-basic'))
  const tmpDir = await FileSystem.getTmpDir()
  await FileSystem.writeFile(`${tmpDir}/test.tmbasic`, 'return 1;')
  await Workspace.setUri(tmpDir)

  // act
  await Main.openUri(`${tmpDir}/test.tmbasic`)

  // assert
  const row = Locator('.EditorRow').nth(0)
  await expect(row.locator('.Token.Punctuation')).toHaveText(';')
}
