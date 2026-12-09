import type { Test } from '@lvce-editor/test-with-playwright'

export const name = 'textmate.operator'

export const test: Test = async ({ expect, Extension, FileSystem, Locator, Main, Workspace }) => {
  // arrange
  await Extension.addWebExtension(import.meta.resolve('../fixtures/textmate-basic'))
  const tmpDir = await FileSystem.getTmpDir()
  await FileSystem.writeFile(`${tmpDir}/test.tmbasic`, 'a = b + c')
  await Workspace.setUri(tmpDir)

  // act
  await Main.openUri(`${tmpDir}/test.tmbasic`)

  // assert
  const operators = Locator('.EditorRow').nth(0).locator('.Token.KeywordOperator')
  await expect(operators).toHaveCount(2)
  await expect(operators.nth(0)).toHaveText('=')
  await expect(operators.nth(1)).toHaveText('+')
}
