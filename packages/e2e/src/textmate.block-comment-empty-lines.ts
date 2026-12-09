import type { Test } from '@lvce-editor/test-with-playwright'

export const name = 'textmate.block-comment-empty-lines'

export const test: Test = async ({ expect, Extension, FileSystem, Locator, Main, Workspace }) => {
  // arrange
  await Extension.addWebExtension(import.meta.resolve('../fixtures/textmate-basic'))
  const tmpDir = await FileSystem.getTmpDir()
  await FileSystem.writeFile(`${tmpDir}/test.tmbasic`, '/*\n\n\nreturn\n*/\nreturn')
  await Workspace.setUri(tmpDir)

  // act
  await Main.openUri(`${tmpDir}/test.tmbasic`)

  // assert
  const rows = Locator('.EditorRow')
  await expect(rows.nth(3).locator('.Token.Comment')).toHaveText('return')
  await expect(rows.nth(5).locator('.Token.KeywordControl')).toHaveText('return')
}
