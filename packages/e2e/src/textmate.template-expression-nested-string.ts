import type { Test } from '@lvce-editor/test-with-playwright'

export const name = 'textmate.template-expression-nested-string'

export const test: Test = async ({ expect, Extension, FileSystem, Locator, Main, Workspace }) => {
  // arrange
  await Extension.addWebExtension(import.meta.resolve('../fixtures/textmate-basic'))
  const tmpDir = await FileSystem.getTmpDir()
  await FileSystem.writeFile(`${tmpDir}/test.tmbasic`, '`${"x"}`')
  await Workspace.setUri(tmpDir)

  // act
  await Main.openUri(`${tmpDir}/test.tmbasic`)

  // assert
  const row = Locator('.EditorRow').nth(0)
  await expect(row.locator('.Token.String')).toHaveText('x')
}
