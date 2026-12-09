import type { Test } from '@lvce-editor/test-with-playwright'

export const name = 'textmate.keyword-storage-type'

export const test: Test = async ({ expect, Extension, FileSystem, Locator, Main, Workspace }) => {
  // arrange
  await Extension.addWebExtension(import.meta.resolve('../fixtures/textmate-basic'))
  const tmpDir = await FileSystem.getTmpDir()
  await FileSystem.writeFile(`${tmpDir}/test.tmbasic`, 'let a')
  await Workspace.setUri(tmpDir)

  // act
  await Main.openUri(`${tmpDir}/test.tmbasic`)

  // assert
  const keyword = Locator('.EditorRow').nth(0).locator('.Token.Keyword')
  await expect(keyword).toHaveText('let')
}
