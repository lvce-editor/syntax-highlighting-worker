import type { Test } from '@lvce-editor/test-with-playwright'

export const name = 'textmate.embedded-grammar'

export const test: Test = async ({ expect, Extension, FileSystem, Locator, Main, Workspace }) => {
  // arrange
  await Extension.addWebExtension(import.meta.resolve('../fixtures/textmate-embedded'))
  const tmpDir = await FileSystem.getTmpDir()
  await FileSystem.writeFile(`${tmpDir}/test.tminner`, 'if 1')
  await FileSystem.writeFile(`${tmpDir}/test.tmouter`, '# Title\n```\nif 2\n```\nif 3')
  await Workspace.setUri(tmpDir)
  // loads the embedded grammar
  await Main.openUri(`${tmpDir}/test.tminner`)
  await expect(Locator('.EditorRow').nth(0).locator('.Token.KeywordControl')).toHaveText('if ')

  // act
  await Main.openUri(`${tmpDir}/test.tmouter`)

  // assert
  const rows = Locator('.EditorRow')
  await expect(rows.nth(0).locator('.Token.Heading')).toHaveText('# Title')
  await expect(rows.nth(1).locator('.Token.PunctuationTag')).toHaveText('```')
  await expect(rows.nth(2).locator('.Token.KeywordControl')).toHaveText('if ')
  await expect(rows.nth(2).locator('.Token.Numeric')).toHaveText('2')
  await expect(rows.nth(4)).toHaveText('if 3')
  await expect(rows.nth(4).locator('.Token.KeywordControl')).toHaveCount(0)
}
