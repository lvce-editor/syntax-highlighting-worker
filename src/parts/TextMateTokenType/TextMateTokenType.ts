/**
 * Token types of TextMate based tokenizers. The values are stable, because the
 * editor worker caches the TokenMap which is returned when a tokenizer loads.
 */
export const TokenType = {
  Text: 1,
  Comment: 2,
  String: 3,
  PunctuationString: 4,
  Regex: 5,
  Numeric: 6,
  LanguageConstant: 7,
  Keyword: 8,
  KeywordControl: 9,
  KeywordImport: 10,
  KeywordOperator: 11,
  KeywordThis: 12,
  StorageModifier: 13,
  Function: 14,
  Class: 15,
  Type: 16,
  TypePrimitive: 17,
  VariableName: 18,
  Parameter: 19,
  PropertyName: 20,
  TagName: 21,
  AttributeName: 22,
  PunctuationTag: 23,
  Punctuation: 24,
  Heading: 25,
  Macro: 26,
  Error: 27,
} as const

export const TokenMap: Readonly<Record<number, string>> = {
  [TokenType.Text]: 'Text',
  [TokenType.Comment]: 'Comment',
  [TokenType.String]: 'String',
  [TokenType.PunctuationString]: 'PunctuationString',
  [TokenType.Regex]: 'Regex',
  [TokenType.Numeric]: 'Numeric',
  [TokenType.LanguageConstant]: 'LanguageConstant',
  [TokenType.Keyword]: 'Keyword',
  [TokenType.KeywordControl]: 'KeywordControl',
  [TokenType.KeywordImport]: 'KeywordImport',
  [TokenType.KeywordOperator]: 'KeywordOperator',
  [TokenType.KeywordThis]: 'KeywordThis',
  [TokenType.StorageModifier]: 'StorageModifier',
  [TokenType.Function]: 'Function',
  [TokenType.Class]: 'Class',
  [TokenType.Type]: 'Type',
  [TokenType.TypePrimitive]: 'TypePrimitive',
  [TokenType.VariableName]: 'VariableName',
  [TokenType.Parameter]: 'Parameter',
  [TokenType.PropertyName]: 'PropertyName',
  [TokenType.TagName]: 'TagName',
  [TokenType.AttributeName]: 'AttributeName',
  [TokenType.PunctuationTag]: 'PunctuationTag',
  [TokenType.Punctuation]: 'Punctuation',
  [TokenType.Heading]: 'Heading',
  [TokenType.Macro]: 'Macro',
  [TokenType.Error]: 'Error',
}

interface ScopeRule {
  readonly scope: readonly string[]
  readonly tokenType: number
}

/**
 * Maps TextMate scopes to the token classes which color themes style. The
 * most specific matching selector wins, like in a TextMate color theme.
 */
export const scopeRules: readonly ScopeRule[] = [
  { scope: ['comment', 'punctuation.definition.comment'], tokenType: TokenType.Comment },
  { scope: ['string', 'markup.inline.raw', 'markup.fenced_code'], tokenType: TokenType.String },
  { scope: ['punctuation.definition.string'], tokenType: TokenType.PunctuationString },
  { scope: ['string.regexp'], tokenType: TokenType.Regex },
  { scope: ['constant.numeric'], tokenType: TokenType.Numeric },
  { scope: ['constant.language', 'support.constant', 'variable.other.constant'], tokenType: TokenType.LanguageConstant },
  { scope: ['keyword', 'storage.type'], tokenType: TokenType.Keyword },
  { scope: ['keyword.control'], tokenType: TokenType.KeywordControl },
  { scope: ['keyword.control.import', 'keyword.control.export', 'keyword.control.from', 'keyword.other.import'], tokenType: TokenType.KeywordImport },
  { scope: ['keyword.operator'], tokenType: TokenType.KeywordOperator },
  { scope: ['variable.language.this', 'variable.language.self', 'variable.language.super'], tokenType: TokenType.KeywordThis },
  { scope: ['storage.modifier'], tokenType: TokenType.StorageModifier },
  { scope: ['entity.name.function', 'support.function', 'meta.function-call.generic'], tokenType: TokenType.Function },
  { scope: ['entity.name.type.class', 'entity.name.class', 'entity.other.inherited-class'], tokenType: TokenType.Class },
  { scope: ['entity.name.type', 'support.type', 'support.class', 'entity.name.namespace'], tokenType: TokenType.Type },
  {
    scope: ['support.type.primitive', 'support.type.builtin', 'storage.type.primitive', 'storage.type.built-in'],
    tokenType: TokenType.TypePrimitive,
  },
  { scope: ['variable'], tokenType: TokenType.VariableName },
  { scope: ['variable.parameter'], tokenType: TokenType.Parameter },
  {
    scope: [
      'variable.other.property',
      'variable.other.object.property',
      'support.variable.property',
      'meta.object-literal.key',
      'support.type.property-name',
    ],
    tokenType: TokenType.PropertyName,
  },
  { scope: ['entity.name.tag'], tokenType: TokenType.TagName },
  { scope: ['entity.other.attribute-name'], tokenType: TokenType.AttributeName },
  { scope: ['punctuation'], tokenType: TokenType.Punctuation },
  { scope: ['punctuation.definition.tag'], tokenType: TokenType.PunctuationTag },
  { scope: ['markup.heading', 'entity.name.section'], tokenType: TokenType.Heading },
  { scope: ['meta.preprocessor', 'entity.name.function.preprocessor', 'entity.name.function.macro'], tokenType: TokenType.Macro },
  { scope: ['invalid'], tokenType: TokenType.Error },
]
