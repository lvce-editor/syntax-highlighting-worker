import type { IRawTheme } from 'vscode-textmate'
import * as TextMateTokenType from '../TextMateTokenType/TextMateTokenType.ts'

/**
 * Each token type is encoded as a unique placeholder foreground color, so that
 * vscode-textmate's theme matching computes the token type of every token.
 */
export const getColor = (tokenType: number): string => {
  return `#${tokenType.toString(16).padStart(6, '0').toUpperCase()}`
}

export const theme: IRawTheme = {
  name: 'lvce-token-types',
  settings: [
    {
      settings: {
        foreground: getColor(TextMateTokenType.TokenType.Text),
        background: '#FFFFFF',
      },
    },
    ...TextMateTokenType.scopeRules.map((rule) => {
      return {
        scope: [...rule.scope],
        settings: {
          foreground: getColor(rule.tokenType),
        },
      }
    }),
  ],
}

/**
 * Converts the color map of a registry into a lookup table from color id to token type.
 */
export const getTokenTypes = (colorMap: readonly string[]): Uint8Array => {
  const tokenTypes = new Uint8Array(colorMap.length)
  for (let colorId = 0; colorId < colorMap.length; colorId++) {
    const color = colorMap[colorId]
    const tokenType = color ? Number.parseInt(color.slice(1), 16) : 0
    tokenTypes[colorId] = tokenType in TextMateTokenType.TokenMap ? tokenType : TextMateTokenType.TokenType.Text
  }
  return tokenTypes
}
