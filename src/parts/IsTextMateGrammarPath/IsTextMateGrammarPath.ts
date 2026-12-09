const RE_QUERY_OR_HASH = /[?#].*$/s

const grammarExtensions = ['.json', '.tmlanguage', '.plist']

/**
 * Tokenizer paths which point to a TextMate grammar file instead of a JavaScript tokenizer module.
 */
export const isTextMateGrammarPath = (path: string): boolean => {
  const lowerCasePath = path.replace(RE_QUERY_OR_HASH, '').toLowerCase()
  return grammarExtensions.some((extension) => lowerCasePath.endsWith(extension))
}
