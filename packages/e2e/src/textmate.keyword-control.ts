import type { Test } from '@lvce-editor/test-with-playwright'

export const name = 'textmate.keyword-control'

export const test: Test = async ({ expect, Extension, FileSystem, Locator, Main, Workspace }) => {
  // arrange
  await Extension.addWebExtension(import.meta.resolve('../fixtures/textmate-basic'))
  const tmpDir = await FileSystem.getTmpDir()
  await FileSystem.writeFile(`${tmpDir}/test.tmbasic`, 'if x')
  await Workspace.setUri(tmpDir)

  // act
  await Main.openUri(`${tmpDir}/test.tmbasic`)

  // assert
  const keyword = Locator('.EditorRow').nth(0).locator('.Token.KeywordControl')
  await expect(keyword).toHaveText('if')
}
