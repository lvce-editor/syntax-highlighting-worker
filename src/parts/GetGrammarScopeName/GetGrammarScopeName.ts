const RE_PLIST_SCOPE_NAME = /<key>\s*scopeName\s*<\/key>\s*<string>\s*([^<]+?)\s*<\/string>/

export const isJsonGrammar = (path: string, content: string): boolean => {
  return path.toLowerCase().split(/[?#]/)[0].endsWith('.json') || content.trimStart().startsWith('{')
}

export const getGrammarScopeName = (path: string, content: string): string => {
  if (isJsonGrammar(path, content)) {
    const grammar = JSON.parse(content)
    if (!grammar || typeof grammar.scopeName !== 'string' || !grammar.scopeName) {
      throw new Error(`grammar.scopeName should be a non-empty string in "${path}"`)
    }
    return grammar.scopeName
  }
  const match = content.match(RE_PLIST_SCOPE_NAME)
  if (!match) {
    throw new Error(`grammar.scopeName should be a non-empty string in "${path}"`)
  }
  return match[1]
}
