import type { Test } from '@lvce-editor/test-with-playwright'

export const name = 'textmate.numeric'

export const test: Test = async ({ expect, Extension, FileSystem, Locator, Main, Workspace }) => {
  // arrange
  await Extension.addWebExtension(import.meta.resolve('../fixtures/textmate-basic'))
  const tmpDir = await FileSystem.getTmpDir()
  await FileSystem.writeFile(`${tmpDir}/test.tmbasic`, 'let a = 12 + 3.5')
  await Workspace.setUri(tmpDir)

  // act
  await Main.openUri(`${tmpDir}/test.tmbasic`)

  // assert
  const numbers = Locator('.EditorRow').nth(0).locator('.Token.Numeric')
  await expect(numbers).toHaveCount(2)
  await expect(numbers.nth(0)).toHaveText('12 ')
  await expect(numbers.nth(1)).toHaveText('3.5')
}
