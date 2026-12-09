import type { Test } from '@lvce-editor/test-with-playwright'

export const name = 'textmate.block-comment-multi-line'

export const test: Test = async ({ expect, Extension, FileSystem, Locator, Main, Workspace }) => {
  // arrange
  await Extension.addWebExtension(import.meta.resolve('../fixtures/textmate-basic'))
  const tmpDir = await FileSystem.getTmpDir()
  await FileSystem.writeFile(`${tmpDir}/test.tmbasic`, '/* start\nif inside\nend */ if')
  await Workspace.setUri(tmpDir)

  // act
  await Main.openUri(`${tmpDir}/test.tmbasic`)

  // assert
  const rows = Locator('.EditorRow')
  await expect(rows.nth(0).locator('.Token.Comment')).toHaveText('/* start')
  await expect(rows.nth(1).locator('.Token.Comment')).toHaveText('if inside')
  await expect(rows.nth(1).locator('.Token.KeywordControl')).toHaveCount(0)
  await expect(rows.nth(2).locator('.Token.Comment')).toHaveText('end */ ')
  await expect(rows.nth(2).locator('.Token.KeywordControl')).toHaveText('if')
}
