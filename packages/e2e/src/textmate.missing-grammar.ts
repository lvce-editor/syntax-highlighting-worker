import type { Test } from '@lvce-editor/test-with-playwright'

export const name = 'textmate.missing-grammar'

export const test: Test = async ({ expect, Extension, FileSystem, Locator, Main, Workspace }) => {
  // arrange
  await Extension.addWebExtension(import.meta.resolve('../fixtures/textmate-missing'))
  const tmpDir = await FileSystem.getTmpDir()
  await FileSystem.writeFile(`${tmpDir}/test.tmmissing`, 'if x')
  await Workspace.setUri(tmpDir)

  // act
  await Main.openUri(`${tmpDir}/test.tmmissing`)

  // assert
  const row = Locator('.EditorRow').nth(0)
  await expect(row).toHaveText('if x')
  await expect(row.locator('.Token.KeywordControl')).toHaveCount(0)
}
