import type { Test } from '@lvce-editor/test-with-playwright'

export const name = 'textmate.keyword-import'

export const test: Test = async ({ expect, Extension, FileSystem, Locator, Main, Workspace }) => {
  // arrange
  await Extension.addWebExtension(import.meta.resolve('../fixtures/textmate-basic'))
  const tmpDir = await FileSystem.getTmpDir()
  await FileSystem.writeFile(`${tmpDir}/test.tmbasic`, 'import a from b')
  await Workspace.setUri(tmpDir)

  // act
  await Main.openUri(`${tmpDir}/test.tmbasic`)

  // assert
  const keywords = Locator('.EditorRow').nth(0).locator('.Token.KeywordImport')
  await expect(keywords).toHaveCount(2)
  await expect(keywords.nth(0)).toHaveText('import')
  await expect(keywords.nth(1)).toHaveText('from')
}
