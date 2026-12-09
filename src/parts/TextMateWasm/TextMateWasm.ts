import type { ITextMateWasm } from 'vscode-textmate/wasm'
import TextMateWasmModule from 'vscode-textmate/wasm'

const getWasmUrl = (): string => {
  // The build copies vscode-textmate.wasm next to the bundled worker.
  return new URL('vscode-textmate.wasm', import.meta.url).toString()
}

const loadWasmBytes = async (url: string): Promise<ArrayBuffer> => {
  const response = await fetch(url)
  if (!response.ok) {
    throw new Error(`Failed to load "${url}": ${response.status} ${response.statusText}`)
  }
  return response.arrayBuffer()
}

export const loadTextMateWasm = async (): Promise<ITextMateWasm> => {
  const bytes = await loadWasmBytes(getWasmUrl())
  return TextMateWasmModule.loadWASM(bytes)
}
