import type { Test } from '@lvce-editor/test-with-playwright'

export const name = 'textmate.multiple-languages'

export const test: Test = async ({ expect, Extension, FileSystem, Locator, Main, Workspace }) => {
  // arrange
  await Extension.addWebExtension(import.meta.resolve('../fixtures/textmate-basic'))
  await Extension.addWebExtension(import.meta.resolve('../fixtures/textmate-plist'))
  const tmpDir = await FileSystem.getTmpDir()
  await FileSystem.writeFile(`${tmpDir}/test.tmbasic`, 'while x')
  await FileSystem.writeFile(`${tmpDir}/test.tmplist`, 'while loop')
  await Workspace.setUri(tmpDir)
  await Main.openUri(`${tmpDir}/test.tmbasic`)
  await expect(Locator('.EditorRow').nth(0).locator('.Token.KeywordControl')).toHaveText('while')

  // act
  await Main.openUri(`${tmpDir}/test.tmplist`)

  // assert
  const keyword = Locator('.EditorRow').nth(0).locator('.Token.KeywordControl')
  await expect(keyword).toHaveCount(1)
  await expect(keyword).toHaveText('loop')
}
