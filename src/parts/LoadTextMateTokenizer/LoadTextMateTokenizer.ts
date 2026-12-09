import * as CreateTextMateTokenizer from '../CreateTextMateTokenizer/CreateTextMateTokenizer.ts'
import * as FetchText from '../FetchText/FetchText.ts'
import * as GetGrammarScopeName from '../GetGrammarScopeName/GetGrammarScopeName.ts'
import * as TextMateRegistry from '../TextMateRegistry/TextMateRegistry.ts'

type TextMateTokenizer = ReturnType<typeof CreateTextMateTokenizer.createTextMateTokenizer>

const tokenizers = new Map<string, Promise<TextMateTokenizer>>()

const loadTextMateTokenizerUncached = async (grammarPath: string): Promise<TextMateTokenizer> => {
  const content = await FetchText.fetchText(grammarPath)
  const scopeName = GetGrammarScopeName.getGrammarScopeName(grammarPath, content)
  const isJson = GetGrammarScopeName.isJsonGrammar(grammarPath, content)
  const { grammar, initialState, tokenTypes } = await TextMateRegistry.loadGrammar(scopeName, content, grammarPath, isJson)
  return CreateTextMateTokenizer.createTextMateTokenizer(grammar, initialState, tokenTypes)
}

export const loadTextMateTokenizer = (grammarPath: string): Promise<TextMateTokenizer> => {
  let promise = tokenizers.get(grammarPath)
  if (!promise) {
    promise = loadTextMateTokenizerUncached(grammarPath)
    tokenizers.set(grammarPath, promise)
    promise.catch(() => {
      tokenizers.delete(grammarPath)
    })
  }
  return promise
}
