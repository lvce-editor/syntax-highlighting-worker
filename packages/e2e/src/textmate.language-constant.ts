import type { Test } from '@lvce-editor/test-with-playwright'

export const name = 'textmate.language-constant'

export const test: Test = async ({ expect, Extension, FileSystem, Locator, Main, Workspace }) => {
  // arrange
  await Extension.addWebExtension(import.meta.resolve('../fixtures/textmate-basic'))
  const tmpDir = await FileSystem.getTmpDir()
  await FileSystem.writeFile(`${tmpDir}/test.tmbasic`, 'true false null')
  await Workspace.setUri(tmpDir)

  // act
  await Main.openUri(`${tmpDir}/test.tmbasic`)

  // assert
  const constants = Locator('.EditorRow').nth(0).locator('.Token.LanguageConstant')
  await expect(constants).toHaveCount(3)
  await expect(constants.nth(2)).toHaveText('null')
}
