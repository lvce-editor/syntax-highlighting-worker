import type { Test } from '@lvce-editor/test-with-playwright'

export const name = 'textmate.template-expression'

export const test: Test = async ({ expect, Extension, FileSystem, Locator, Main, Workspace }) => {
  // arrange
  await Extension.addWebExtension(import.meta.resolve('../fixtures/textmate-basic'))
  const tmpDir = await FileSystem.getTmpDir()
  await FileSystem.writeFile(`${tmpDir}/test.tmbasic`, '`a ${if 1} b`')
  await Workspace.setUri(tmpDir)

  // act
  await Main.openUri(`${tmpDir}/test.tmbasic`)

  // assert
  const row = Locator('.EditorRow').nth(0)
  await expect(row.locator('.Token.KeywordControl')).toHaveText('if ')
  await expect(row.locator('.Token.Numeric')).toHaveText('1')
  await expect(row.locator('.Token.String').first()).toHaveText('a ')
}
