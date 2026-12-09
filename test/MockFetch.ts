/// <reference types="node" />
import { readFile } from 'node:fs/promises'
import { join } from 'node:path'

const root = join(import.meta.dirname, '..')

const wasmPath = join(root, 'node_modules', 'vscode-textmate', 'release', 'wasm', 'vscode-textmate.wasm')

export const fixtureUrl = (name: string): string => {
  return `test://fixtures/${name}`
}

export const extraFiles: Record<string, string> = Object.create(null)

/**
 * Serves the bundled WebAssembly file and the grammar fixtures to `fetch`,
 * which can't read files in Node.js.
 */
export const mockFetch = (): void => {
  globalThis.fetch = (async (input: any) => {
    const url = String(input)
    if (url.endsWith('/vscode-textmate.wasm')) {
      const content = await readFile(wasmPath)
      return new Response(content)
    }
    if (url in extraFiles) {
      return new Response(extraFiles[url])
    }
    if (url.startsWith('test://fixtures/')) {
      try {
        const content = await readFile(join(root, 'test', 'fixtures', url.slice('test://fixtures/'.length)), 'utf8')
        return new Response(content)
      } catch {
        return new Response('not found', { status: 404, statusText: 'Not Found' })
      }
    }
    return new Response('not found', { status: 404, statusText: 'Not Found' })
  }) as typeof fetch
}
