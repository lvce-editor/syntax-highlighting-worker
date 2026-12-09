import type { Test } from '@lvce-editor/test-with-playwright'

export const name = 'textmate.long-line'

export const test: Test = async ({ expect, Extension, FileSystem, Locator, Main, Workspace }) => {
  // arrange
  await Extension.addWebExtension(import.meta.resolve('../fixtures/textmate-basic'))
  const tmpDir = await FileSystem.getTmpDir()
  await FileSystem.writeFile(`${tmpDir}/test.tmbasic`, `if ${'a'.repeat(20_001)}\nif x`)
  await Workspace.setUri(tmpDir)

  // act
  await Main.openUri(`${tmpDir}/test.tmbasic`)

  // assert
  const rows = Locator('.EditorRow')
  await expect(rows.nth(1).locator('.Token.KeywordControl')).toHaveText('if')
  await expect(rows.nth(0).locator('.Token.KeywordControl')).toHaveCount(0)
}
