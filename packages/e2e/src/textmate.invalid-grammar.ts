import type { Test } from '@lvce-editor/test-with-playwright'

export const name = 'textmate.invalid-grammar'

export const test: Test = async ({ expect, Extension, FileSystem, Locator, Main, Workspace }) => {
  // arrange
  await Extension.addWebExtension(import.meta.resolve('../fixtures/textmate-invalid'))
  const tmpDir = await FileSystem.getTmpDir()
  await FileSystem.writeFile(`${tmpDir}/test.tminvalid`, 'if x')
  await Workspace.setUri(tmpDir)

  // act
  await Main.openUri(`${tmpDir}/test.tminvalid`)

  // assert
  const row = Locator('.EditorRow').nth(0)
  await expect(row).toHaveText('if x')
  await expect(row.locator('.Token.KeywordControl')).toHaveCount(0)
}
