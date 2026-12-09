import type { Test } from '@lvce-editor/test-with-playwright'

export const name = 'textmate.insert-line-break-in-block-comment'

export const test: Test = async ({ Editor, expect, Extension, FileSystem, Locator, Main, Workspace }) => {
  // arrange
  await Extension.addWebExtension(import.meta.resolve('../fixtures/textmate-basic'))
  const tmpDir = await FileSystem.getTmpDir()
  await FileSystem.writeFile(`${tmpDir}/test.tmbasic`, '/* a if */')
  await Workspace.setUri(tmpDir)
  await Main.openUri(`${tmpDir}/test.tmbasic`)

  // act
  await Editor.setCursor(0, 5)
  await Editor.insertLineBreak()

  // assert
  const rows = Locator('.EditorRow')
  await expect(rows.nth(1).locator('.Token.Comment')).toHaveText('if */')
}
