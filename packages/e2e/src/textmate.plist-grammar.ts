import type { Test } from '@lvce-editor/test-with-playwright'

export const name = 'textmate.plist-grammar'

export const test: Test = async ({ expect, Extension, FileSystem, Locator, Main, Workspace }) => {
  // arrange
  await Extension.addWebExtension(import.meta.resolve('../fixtures/textmate-plist'))
  const tmpDir = await FileSystem.getTmpDir()
  await FileSystem.writeFile(`${tmpDir}/test.tmplist`, 'loop x until # done')
  await Workspace.setUri(tmpDir)

  // act
  await Main.openUri(`${tmpDir}/test.tmplist`)

  // assert
  const row = Locator('.EditorRow').nth(0)
  const keywords = row.locator('.Token.KeywordControl')
  await expect(keywords).toHaveCount(2)
  await expect(keywords.nth(0)).toHaveText('loop')
  await expect(row.locator('.Token.Comment')).toHaveText('# done')
}
