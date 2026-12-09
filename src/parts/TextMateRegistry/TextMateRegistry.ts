import type { IGrammar, IRawGrammar } from 'vscode-textmate'
import type { ITextMateWasm, Registry } from 'vscode-textmate/wasm'
import * as TextMateTheme from '../TextMateTheme/TextMateTheme.ts'
import * as TextMateWasm from '../TextMateWasm/TextMateWasm.ts'

interface TextMateRegistry {
  readonly registry: Registry
  readonly textMate: ITextMateWasm
  readonly tokenTypes: Uint8Array
}

const rawGrammars = new Map<string, IRawGrammar>()

let registryPromise: Promise<TextMateRegistry> | undefined

const createRegistry = async (): Promise<TextMateRegistry> => {
  const textMate = await TextMateWasm.loadTextMateWasm()
  const registry = new textMate.Registry({
    theme: TextMateTheme.theme,
    async loadGrammar(scopeName) {
      return rawGrammars.get(scopeName)
    },
  })
  const tokenTypes = TextMateTheme.getTokenTypes(registry.getColorMap())
  return {
    registry,
    textMate,
    tokenTypes,
  }
}

const getRegistry = (): Promise<TextMateRegistry> => {
  if (!registryPromise) {
    registryPromise = createRegistry()
    registryPromise.catch(() => {
      // allow loading the WebAssembly module again, e.g. after a network error
      registryPromise = undefined
    })
  }
  return registryPromise
}

export interface LoadedGrammar {
  readonly grammar: IGrammar
  readonly initialState: any
  readonly tokenTypes: Uint8Array
}

export const loadGrammar = async (scopeName: string, content: string, path: string, isJson: boolean): Promise<LoadedGrammar> => {
  const { registry, textMate, tokenTypes } = await getRegistry()
  // vscode-textmate chooses the format by file extension, which a url with a query string doesn't have
  rawGrammars.set(scopeName, textMate.parseRawGrammar(content, isJson ? 'grammar.json' : 'grammar.tmLanguage'))
  const grammar = await registry.loadGrammar(scopeName)
  if (!grammar) {
    throw new Error(`Failed to load grammar ${scopeName} from "${path}"`)
  }
  return {
    grammar,
    initialState: textMate.INITIAL,
    tokenTypes,
  }
}
