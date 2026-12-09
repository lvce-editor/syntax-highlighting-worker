import type { Test } from '@lvce-editor/test-with-playwright'

export const name = 'textmate.many-lines'

export const test: Test = async ({ expect, Extension, FileSystem, Locator, Main, Workspace }) => {
  // arrange
  await Extension.addWebExtension(import.meta.resolve('../fixtures/textmate-basic'))
  const tmpDir = await FileSystem.getTmpDir()
  await FileSystem.writeFile(`${tmpDir}/test.tmbasic`, ['/*', ...Array.from({ length: 500 }, () => 'if 1'), '*/', 'if'].join('\n'))
  await Workspace.setUri(tmpDir)

  // act
  await Main.openUri(`${tmpDir}/test.tmbasic`)

  // assert
  const rows = Locator('.EditorRow')
  await expect(rows.nth(0).locator('.Token.Comment')).toHaveText('/*')
  await expect(rows.nth(1).locator('.Token.Comment')).toHaveText('if 1')
}
