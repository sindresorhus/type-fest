import {expectTypeOf} from 'nz';
import type {Words} from '../source/words.d.ts';
import type {Tagged} from '../source/tagged.d.ts';
import type {StringRepeat} from '../source/string-repeat.d.ts';
import type {TupleOf} from '../source/tuple-of.d.ts';
import type {AsciiPunctuationCharacter, DigitCharacter, WhitespaceCharacter} from '../index.d.ts';

expectTypeOf<Words<''>>().toBe<[]>();
expectTypeOf<Words<'a'>>().toBe<['a']>();
expectTypeOf<Words<'B'>>().toBe<['B']>();
expectTypeOf<Words<'aa'>>().toBe<['aa']>();
expectTypeOf<Words<'aB'>>().toBe<['a', 'B']>();
expectTypeOf<Words<'Ba'>>().toBe<['Ba']>();
expectTypeOf<Words<'BB'>>().toBe<['BB']>();
expectTypeOf<Words<'aaa'>>().toBe<['aaa']>();
expectTypeOf<Words<'aaB'>>().toBe<['aa', 'B']>();
expectTypeOf<Words<'aBa'>>().toBe<['a', 'Ba']>();
expectTypeOf<Words<'aBB'>>().toBe<['a', 'BB']>();
expectTypeOf<Words<'Baa'>>().toBe<['Baa']>();
expectTypeOf<Words<'BaB'>>().toBe<['Ba', 'B']>();
expectTypeOf<Words<'BBa'>>().toBe<['B', 'Ba']>();
expectTypeOf<Words<'BBB'>>().toBe<['BBB']>();
expectTypeOf<Words<'aaaa'>>().toBe<['aaaa']>();
expectTypeOf<Words<'aaaB'>>().toBe<['aaa', 'B']>();
expectTypeOf<Words<'aaBa'>>().toBe<['aa', 'Ba']>();
expectTypeOf<Words<'aaBB'>>().toBe<['aa', 'BB']>();
expectTypeOf<Words<'aBaa'>>().toBe<['a', 'Baa']>();
expectTypeOf<Words<'aBaB'>>().toBe<['a', 'Ba', 'B']>();
expectTypeOf<Words<'aBBa'>>().toBe<['a', 'B', 'Ba']>();
expectTypeOf<Words<'aBBB'>>().toBe<['a', 'BBB']>();
expectTypeOf<Words<'Baaa'>>().toBe<['Baaa']>();
expectTypeOf<Words<'BaaB'>>().toBe<['Baa', 'B']>();
expectTypeOf<Words<'BaBa'>>().toBe<['Ba', 'Ba']>();
expectTypeOf<Words<'BaBB'>>().toBe<['Ba', 'BB']>();
expectTypeOf<Words<'BBaa'>>().toBe<['B', 'Baa']>();
expectTypeOf<Words<'BBaB'>>().toBe<['B', 'Ba', 'B']>();
expectTypeOf<Words<'BBBa'>>().toBe<['BB', 'Ba']>();
expectTypeOf<Words<'BBBB'>>().toBe<['BBBB']>();
expectTypeOf<Words<'aaaaa'>>().toBe<['aaaaa']>();
expectTypeOf<Words<'aaaaB'>>().toBe<['aaaa', 'B']>();
expectTypeOf<Words<'aaaBa'>>().toBe<['aaa', 'Ba']>();
expectTypeOf<Words<'aaaBB'>>().toBe<['aaa', 'BB']>();
expectTypeOf<Words<'aaBaa'>>().toBe<['aa', 'Baa']>();
expectTypeOf<Words<'aaBaB'>>().toBe<['aa', 'Ba', 'B']>();
expectTypeOf<Words<'aaBBa'>>().toBe<['aa', 'B', 'Ba']>();
expectTypeOf<Words<'aaBBB'>>().toBe<['aa', 'BBB']>();
expectTypeOf<Words<'aBaaa'>>().toBe<['a', 'Baaa']>();
expectTypeOf<Words<'aBaaB'>>().toBe<['a', 'Baa', 'B']>();
expectTypeOf<Words<'aBaBa'>>().toBe<['a', 'Ba', 'Ba']>();
expectTypeOf<Words<'aBaBB'>>().toBe<['a', 'Ba', 'BB']>();
expectTypeOf<Words<'aBBaa'>>().toBe<['a', 'B', 'Baa']>();
expectTypeOf<Words<'aBBaB'>>().toBe<['a', 'B', 'Ba', 'B']>();
expectTypeOf<Words<'aBBBa'>>().toBe<['a', 'BB', 'Ba']>();
expectTypeOf<Words<'aBBBB'>>().toBe<['a', 'BBBB']>();
expectTypeOf<Words<'Baaaa'>>().toBe<['Baaaa']>();
expectTypeOf<Words<'BaaaB'>>().toBe<['Baaa', 'B']>();
expectTypeOf<Words<'BaaBa'>>().toBe<['Baa', 'Ba']>();
expectTypeOf<Words<'BaaBB'>>().toBe<['Baa', 'BB']>();
expectTypeOf<Words<'BaBaa'>>().toBe<['Ba', 'Baa']>();
expectTypeOf<Words<'BaBaB'>>().toBe<['Ba', 'Ba', 'B']>();
expectTypeOf<Words<'BaBBa'>>().toBe<['Ba', 'B', 'Ba']>();
expectTypeOf<Words<'BaBBB'>>().toBe<['Ba', 'BBB']>();
expectTypeOf<Words<'BBaaa'>>().toBe<['B', 'Baaa']>();
expectTypeOf<Words<'BBaaB'>>().toBe<['B', 'Baa', 'B']>();
expectTypeOf<Words<'BBaBa'>>().toBe<['B', 'Ba', 'Ba']>();
expectTypeOf<Words<'BBaBB'>>().toBe<['B', 'Ba', 'BB']>();
expectTypeOf<Words<'BBBaa'>>().toBe<['BB', 'Baa']>();
expectTypeOf<Words<'BBBaB'>>().toBe<['BB', 'Ba', 'B']>();
expectTypeOf<Words<'BBBBa'>>().toBe<['BBB', 'Ba']>();
expectTypeOf<Words<'BBBBB'>>().toBe<['BBBBB']>();

expectTypeOf<Words<'hello world'>>().toBe<['hello', 'world']>();
expectTypeOf<Words<'Hello-world'>>().toBe<['Hello', 'world']>();
expectTypeOf<Words<'hello_world'>>().toBe<['hello', 'world']>();
expectTypeOf<Words<'hello  world'>>().toBe<['hello', 'world']>();
expectTypeOf<Words<'Hello--world'>>().toBe<['Hello', 'world']>();
expectTypeOf<Words<'hello__world'>>().toBe<['hello', 'world']>();
expectTypeOf<Words<'   hello  world'>>().toBe<['hello', 'world']>();
expectTypeOf<Words<'---Hello--world'>>().toBe<['Hello', 'world']>();
expectTypeOf<Words<'___hello__world'>>().toBe<['hello', 'world']>();
expectTypeOf<Words<'hello  world   '>>().toBe<['hello', 'world']>();
expectTypeOf<Words<'hello\tworld'>>().toBe<['hello', 'world']>();
expectTypeOf<Words<'Hello--world--'>>().toBe<['Hello', 'world']>();
expectTypeOf<Words<'hello__world___'>>().toBe<['hello', 'world']>();
expectTypeOf<Words<'___ hello -__  _world'>>().toBe<['hello', 'world']>();
expectTypeOf<Words<'__HelloWorld-HELLOWorld helloWORLD'>>().toBe<['Hello', 'World', 'HELLO', 'World', 'hello', 'WORLD']>();
expectTypeOf<Words<'hello WORLD lowercase'>>().toBe<['hello', 'WORLD', 'lowercase']>();
expectTypeOf<Words<'hello WORLD-lowercase'>>().toBe<['hello', 'WORLD', 'lowercase']>();
expectTypeOf<Words<'hello WORLD Uppercase'>>().toBe<['hello', 'WORLD', 'Uppercase']>();

expectTypeOf<Words<'item0'>>().toBe<['item', '0']>();
expectTypeOf<Words<'item01'>>().toBe<['item', '01']>();
expectTypeOf<Words<'item10'>>().toBe<['item', '10']>();
expectTypeOf<Words<'item010'>>().toBe<['item', '010']>();
expectTypeOf<Words<'0item0'>>().toBe<['0', 'item', '0']>();
expectTypeOf<Words<'01item01'>>().toBe<['01', 'item', '01']>();
expectTypeOf<Words<'10item10'>>().toBe<['10', 'item', '10']>();
expectTypeOf<Words<'010item010'>>().toBe<['010', 'item', '010']>();
expectTypeOf<Words<'item0_item_1 item -2'>>().toBe<['item', '0', 'item', '1', 'item', '2']>();

// Numeric boundaries use individual ASCII digits, rather than parsing number syntax.
expectTypeOf<{[Digit in DigitCharacter]: Words<`a${Digit}b`>}>().toBe<{[Digit in DigitCharacter]: ['a', Digit, 'b']}>();
expectTypeOf<{[Digit in DigitCharacter]: Words<`a${Digit}b`, {splitOnNumbers: false}>}>().toBe<{[Digit in DigitCharacter]: [`a${Digit}b`]}>();
expectTypeOf<{[Text in '１２' | '١٢' | '²' | '½']: Words<`a${Text}b`>}>().toBe<{[Text in '１２' | '١٢' | '²' | '½']: [`a${Text}b`]}>();
expectTypeOf<Words<'v1e3'>>().toBe<['v', '1', 'e', '3']>();

// SplitOnPunctuation

// With `splitOnPunctuation: false`, punctuation is not a word boundary, so it stays inside the word. Splitting on it there was a side effect of punctuation matching both case predicates, which also made every non-ASCII character start a new word.
expectTypeOf<Words<':', {splitOnPunctuation: false}>>().toBe<[':']>();
expectTypeOf<Words<'::', {splitOnPunctuation: false}>>().toBe<['::']>();
expectTypeOf<Words<'hello::', {splitOnPunctuation: false}>>().toBe<['hello::']>();
expectTypeOf<Words<'hello:world', {splitOnPunctuation: false}>>().toBe<['hello:world']>();
expectTypeOf<Words<'hello::world', {splitOnPunctuation: false}>>().toBe<['hello::world']>();
expectTypeOf<Words<'hello-braveNew:world', {splitOnPunctuation: false}>>().toBe<['hello', 'brave', 'New:world']>();

// A character with no case at all, such as a Han character or an emoji, is part of the surrounding word.
expectTypeOf<Words<'日本語テキスト'>>().toBe<['日本語テキスト']>();
expectTypeOf<Words<'a日b'>>().toBe<['a日b']>();
expectTypeOf<Words<'Hello世界'>>().toBe<['Hello世界']>();

// An acronym keeps its last capital when the next character is not a lowercase letter, such as punctuation or a character with no case.
expectTypeOf<Words<'FOO:bar', {splitOnPunctuation: false}>>().toBe<['FOO:bar']>();
expectTypeOf<Words<'FOO:bar'>>().toBe<['FOO', 'bar']>();
expectTypeOf<Words<'HELLO世界'>>().toBe<['HELLO世界']>();
expectTypeOf<Words<'parseJSON😀'>>().toBe<['parse', 'JSON😀']>();
expectTypeOf<Words<'userID?', {splitOnPunctuation: false}>>().toBe<['user', 'ID?']>();

// Punctuation is a word boundary by default.
expectTypeOf<Words<':'>>().toBe<[]>();
expectTypeOf<Words<'::'>>().toBe<[]>();
expectTypeOf<Words<'hello::'>>().toBe<['hello']>();
expectTypeOf<Words<'hello:world'>>().toBe<['hello', 'world']>();
expectTypeOf<Words<'hello::world', {splitOnPunctuation: true}>>().toBe<['hello', 'world']>();
expectTypeOf<Words<'hello-braveNew:world'>>().toBe<['hello', 'brave', 'New', 'world']>();
expectTypeOf<Words<'item::01', {splitOnPunctuation: true; splitOnNumbers: false}>>().toBe<['item', '01']>();
expectTypeOf<Words<'item::01', {splitOnPunctuation: true; splitOnNumbers: true}>>().toBe<['item', '01']>();

// A string type with an infinite set of possible values cannot be split, so it yields `string[]`, like the other string utilities do.
expectTypeOf([] as string[]).toBe<Words<string>>();
expectTypeOf([] as string[]).toBe<Words<Uppercase<string>>>();
expectTypeOf([] as string[]).toBe<Words<Lowercase<string>>>();
expectTypeOf([] as string[]).toBe<Words<`${string}b`>>();
expectTypeOf([] as string[]).toBe<Words<`a${string}b`>>();
expectTypeOf([] as string[]).toBe<Words<`${string}-${string}`>>();

// A union distributes, so the infinite member widens the result while the literal members are still split. The infinite member must not be `string`, because `'a-b' | string` collapses to `string`.
expectTypeOf<Words<'a-b' | `x${string}`>>().toBe<string[] | ['a', 'b']>();

// A branded or tagged string is still a finite string literal, so it is walked like any other.
expectTypeOf<Words<Tagged<'a-b', 'x'>>>().toBe<['a', 'b']>();
expectTypeOf<Words<Tagged<'helloWorld', 'x'>>>().toBe<['hello', 'World']>();
expectTypeOf<Words<'a-b' & {readonly __brand: 'x'}>>().toBe<['a', 'b']>();

// A capital letter starts a new word whatever script it is in. A character with no case at all, such as a Han character or an emoji, is its own lowercase form, so it is not a capital and does not split.
expectTypeOf<Words<'aÄb'>>().toBe<['a', 'Äb']>();
expectTypeOf<Words<'a😀b'>>().toBe<['a😀b']>();
expectTypeOf<Words<'aÉB'>>().toBe<['a', 'ÉB']>();
expectTypeOf<Words<'XMLHttp'>>().toBe<['XML', 'Http']>();
expectTypeOf<Words<'aÉb'>>().toBe<['a', 'Éb']>();
expectTypeOf<Words<'aÖb'>>().toBe<['a', 'Öb']>();
expectTypeOf<Words<'aЖб'>>().toBe<['a', 'Жб']>();
expectTypeOf<Words<'aΑβ'>>().toBe<['a', 'Αβ']>();
expectTypeOf<Words<'aБв'>>().toBe<['a', 'Бв']>();

// A script with no case distinction is not a capital, so it does not start a word. Hebrew consonants, Japanese, Hangul, Devanagari and Arabic are all caseless in the sense that matters here: none of them is the uppercase form of another.
expectTypeOf<Words<'aאב'>>().toBe<['aאב']>();
expectTypeOf<Words<'aあb'>>().toBe<['aあb']>();
expectTypeOf<Words<'a한b'>>().toBe<['a한b']>();
expectTypeOf<Words<'aअb'>>().toBe<['aअb']>();
expectTypeOf<Words<'aبb'>>().toBe<['aبb']>();

// `U+0085` (next line) is kept by `String.prototype.trim()`, but it still separates words.
expectTypeOf<Words<'a\u{85}b'>>().toBe<['a', 'b']>();

// Repeated tags are removed before reading characters and word boundaries.
expectTypeOf<Words<Tagged<Tagged<'helloWorld', 'Text'>, 'Validated'>>>().toBe<['hello', 'World']>();
expectTypeOf<Words<Tagged<Tagged<'hello:world', 'Text'>, 'Validated'>, {splitOnPunctuation: true}>>().toBe<['hello', 'world']>();

// A long sentence does not hit the recursion limit.
expectTypeOf<Words<StringRepeat<'ab ', 200>>>().toBe<TupleOf<200, 'ab'>>();
expectTypeOf<Words<StringRepeat<'Ab', 200>>>().toBe<TupleOf<200, 'Ab'>>();
expectTypeOf<Words<StringRepeat<'aB', 499>>>().toBe<['a', ...TupleOf<498, 'Ba'>, 'B']>();
expectTypeOf<Words<StringRepeat<'field_', 250>>>().toBe<TupleOf<250, 'field'>>();
expectTypeOf<Words<'__café__straße_世界__'>>().toBe<['café', 'straße', '世界']>();

// Sentinel options use the defaults; non-literal inputs retain their existing open-ended result.
expectTypeOf<Words<'a1b', never>>().toBe<['a', '1', 'b']>();
expectTypeOf<Words<'a1b', any>>().toBe<['a', '1', 'b']>();
type WordStrategies = {splitOnNumbers: true; splitOnPunctuation: false} | {splitOnNumbers: false; splitOnPunctuation: true};
expectTypeOf<Words<string, WordStrategies>>().toBe<string[]>();
expectTypeOf<Words<any, WordStrategies>>().toBe<string[]>();
expectTypeOf<Words<never, WordStrategies>>().toBe<never>();
// @ts-expect-error - Only strings can be split into words.
expectTypeOf<Words<unknown, WordStrategies>>();
// @ts-expect-error - Options must describe word splitting.
expectTypeOf<Words<'a1b', unknown>>();

// Both directions of a numeric boundary honor the same splitting option.
expectTypeOf<Words<'42HTTP2Server99'>>().toBe<['42', 'HTTP', '2', 'Server', '99']>();
expectTypeOf<Words<'42HTTP2Server99', {splitOnNumbers: false}>>().toBe<['42HTTP2', 'Server99']>();
expectTypeOf<Words<'猫42犬'>>().toBe<['猫', '42', '犬']>();
expectTypeOf<Words<'猫42犬', {splitOnNumbers: false}>>().toBe<['猫42犬']>();
expectTypeOf<Words<'version2.0', {splitOnPunctuation: false}>>().toBe<['version', '2', '.', '0']>();
expectTypeOf<Words<'version2.0', {splitOnNumbers: false; splitOnPunctuation: false}>>().toBe<['version2.0']>();
expectTypeOf<Words<'version2.0'>>().toBe<['version', '2', '0']>();
expectTypeOf<Words<'version2.0', {splitOnNumbers: false; splitOnPunctuation: true}>>().toBe<['version2', '0']>();

// Numeric transitions remain independent for each string in a union.
expectTypeOf<Words<'v2' | '3DModel'>>().toBe<['v', '2'] | ['3', 'D', 'Model']>();
expectTypeOf<Words<'v2' | '3DModel', {splitOnNumbers: false}>>().toBe<['v2'] | ['3D', 'Model']>();

function _readWordList<Input extends string>(words: Words<Input>): string[] {
	return words;
}

// Constrained generic inputs retain their exact output, not only an array constraint.
function _readNumericBoundary<Input extends 'a1' | '1a'>(words: Words<Input>): ['a', '1'] | ['1', 'a'] {
	return words;
}

function _readJoinedNumericBoundary<Input extends 'a1' | '1a'>(words: Words<Input, {splitOnNumbers: false}>): ['a1'] | ['1a'] {
	return words;
}

function _readNumericOption<Options extends {splitOnNumbers: true}>(words: Words<'api_key_2e', Options>): ['api', 'key', '2', 'e'] {
	return words;
}

function _readHyphenatedNumericOption<Options extends {splitOnNumbers: true}>(words: Words<'api-key-2e', Options>): ['api', 'key', '2', 'e'] {
	return words;
}

// Normalizing one union member does not collapse the others or brand the words.
expectTypeOf<Words<'plainText' | Tagged<'api2Value', 'Text'>>>().toBe<['plain', 'Text'] | ['api', '2', 'Value']>();
expectTypeOf<Words<Tagged<'apiValue' | `prefix${string}`, 'Text'>>>().toBe<['api', 'Value'] | string[]>();
expectTypeOf<Words<('apiValue' | 'plainText') & {}>>().toBe<['api', 'Value'] | ['plain', 'Text']>();

function _readBrandedWordList<Input extends string>(words: Words<Tagged<Input, 'Text'>>): string[] {
	return words;
}

// String enum members are split by their values, also when tagged.
enum FieldName {
	DisplayName = 'display_name',
	ApiKey = 'apiKey',
}

expectTypeOf<Words<FieldName>>().toBe<['display', 'name'] | ['api', 'Key']>();
expectTypeOf<Words<Tagged<FieldName.ApiKey, 'Field'>>>().toBe<['api', 'Key']>();

// All whitespace members are separators, including when they are the entire input or either boundary.
expectTypeOf<{[Character in WhitespaceCharacter]: Words<Character>}>().toBe<{[Character in WhitespaceCharacter]: []}>();
expectTypeOf<{[Character in WhitespaceCharacter]: Words<`first${Character}second`>}>().toBe<{[Character in WhitespaceCharacter]: ['first', 'second']}>();
expectTypeOf<{[Character in WhitespaceCharacter]: Words<`${Character}value${Character}`>}>().toBe<{[Character in WhitespaceCharacter]: ['value']}>();
expectTypeOf<Words<'\u{FEFF}first\u{A0}\u{3000}second\r\nthird\u{2028}fourth\u{2029}'>>().toBe<['first', 'second', 'third', 'fourth']>();
expectTypeOf<Words<'\r\n\t\u{FEFF}'>>().toBe<[]>();
expectTypeOf<Words<'HTTP\u{A0}Server'>>().toBe<['HTTP', 'Server']>();
expectTypeOf<Words<'foo\u{3000}XMLHttp'>>().toBe<['foo', 'XML', 'Http']>();
expectTypeOf<Words<'api2\u{2028}version3'>>().toBe<['api', '2', 'version', '3']>();
expectTypeOf<Words<'api2\u{2028}version3', {splitOnNumbers: false}>>().toBe<['api2', 'version3']>();
expectTypeOf<Words<'a:\u{A0}b', {splitOnPunctuation: true}>>().toBe<['a', 'b']>();
expectTypeOf<Words<'a:\u{A0}b', {splitOnPunctuation: false}>>().toBe<['a:', 'b']>();
expectTypeOf<Words<'a\u{3000}b', {splitOnPunctuation: false; splitOnNumbers: false}>>().toBe<['a', 'b']>();

// NEL is deliberately an additional word separator, including beside the public whitespace members.
expectTypeOf<Words<'\u{85}'>>().toBe<[]>();
expectTypeOf<Words<'\u{85}first\u{85}\tsecond\u{85}'>>().toBe<['first', 'second']>();
expectTypeOf<Words<'item2\u{85}item3', {splitOnNumbers: false}>>().toBe<['item2', 'item3']>();

// Other visually blank characters remain part of a word rather than acting as separators.
expectTypeOf<Words<'a\u{180E}b'>>().toBe<['a\u{180E}b']>();
expectTypeOf<Words<'a\u{200B}b'>>().toBe<['a\u{200B}b']>();
expectTypeOf<Words<'a\u{200C}b'>>().toBe<['a\u{200C}b']>();
expectTypeOf<Words<'a\u{200D}b'>>().toBe<['a\u{200D}b']>();
expectTypeOf<Words<'a\u{2060}b'>>().toBe<['a\u{2060}b']>();
expectTypeOf<Words<'a\u{2800}b', {splitOnPunctuation: true}>>().toBe<['a\u{2800}b']>();
expectTypeOf<Words<'a\u{3164}b'>>().toBe<['a\u{3164}b']>();
expectTypeOf<Words<'a\0b'>>().toBe<['a\0b']>();
expectTypeOf<Words<'first\u{200B}part\u{A0}second'>>().toBe<['first\u{200B}part', 'second']>();
expectTypeOf<Words<Tagged<'first\u{FEFF}second', 'Text'>>>().toBe<['first', 'second']>();
expectTypeOf<Words<'first\u{A0}second' | 'third\u{3000}fourth'>>().toBe<['first', 'second'] | ['third', 'fourth']>();

// Punctuation splitting resets the current word at every ASCII punctuation character.
expectTypeOf<{[Character in AsciiPunctuationCharacter]: Words<Character, {splitOnPunctuation: true}>}>()
	.toBe<{[Character in AsciiPunctuationCharacter]: []}>();
expectTypeOf<{[Character in AsciiPunctuationCharacter]: Words<`${Character}value${Character}`, {splitOnPunctuation: true}>}>()
	.toBe<{[Character in AsciiPunctuationCharacter]: ['value']}>();
expectTypeOf<{[Character in AsciiPunctuationCharacter]: Words<`first${Character}${Character}second`, {splitOnPunctuation: true}>}>()
	.toBe<{[Character in AsciiPunctuationCharacter]: ['first', 'second']}>();
expectTypeOf<{[Character in AsciiPunctuationCharacter]: Words<`HTTP${Character}serverID`, {splitOnPunctuation: true}>}>()
	.toBe<{[Character in AsciiPunctuationCharacter]: ['HTTP', 'server', 'ID']}>();
expectTypeOf<{[Character in AsciiPunctuationCharacter]: Words<`first${Character}XMLHttp`, {splitOnPunctuation: true}>}>()
	.toBe<{[Character in AsciiPunctuationCharacter]: ['first', 'XML', 'Http']}>();
expectTypeOf<{[Character in AsciiPunctuationCharacter]: Words<`v2${Character}HTTP3Server`, {splitOnPunctuation: true; splitOnNumbers: false}>}>()
	.toBe<{[Character in AsciiPunctuationCharacter]: ['v2', 'HTTP3', 'Server']}>();
expectTypeOf<{[Character in AsciiPunctuationCharacter]: Words<`v2${Character}HTTP3Server`, {splitOnPunctuation: true; splitOnNumbers: true}>}>()
	.toBe<{[Character in AsciiPunctuationCharacter]: ['v', '2', 'HTTP', '3', 'Server']}>();
expectTypeOf<{[Character in AsciiPunctuationCharacter]: Words<`12${Character}34`, {splitOnPunctuation: true; splitOnNumbers: false}>}>()
	.toBe<{[Character in AsciiPunctuationCharacter]: ['12', '34']}>();
expectTypeOf<{[Character in AsciiPunctuationCharacter]: Words<` ${Character}first${Character}\tsecond${Character} `, {splitOnPunctuation: true}>}>()
	.toBe<{[Character in AsciiPunctuationCharacter]: ['first', 'second']}>();

// Hyphens and underscores remain separators even when punctuation splitting is disabled.
type PreservedPunctuation = Exclude<AsciiPunctuationCharacter, '-' | '_'>;
expectTypeOf<{[Character in '-' | '_']: Words<`first${Character}second`, {splitOnPunctuation: false}>}>()
	.toBe<{[Character in '-' | '_']: ['first', 'second']}>();
expectTypeOf<{[Character in PreservedPunctuation]: Words<Character, {splitOnPunctuation: false}>}>()
	.toBe<{[Character in PreservedPunctuation]: [Character]}>();
expectTypeOf<{[Character in PreservedPunctuation]: Words<`first${Character}second`, {splitOnPunctuation: false}>}>()
	.toBe<{[Character in PreservedPunctuation]: [`first${Character}second`]}>();
expectTypeOf<{[Character in PreservedPunctuation]: Words<`${Character}value${Character}`, {splitOnPunctuation: false}>}>()
	.toBe<{[Character in PreservedPunctuation]: [`${Character}value${Character}`]}>();
expectTypeOf<{[Character in PreservedPunctuation]: Words<`API${Character}key`, {splitOnPunctuation: false}>}>()
	.toBe<{[Character in PreservedPunctuation]: [`API${Character}key`]}>();
expectTypeOf<{[Character in PreservedPunctuation]: Words<`foo${Character}Bar`, {splitOnPunctuation: false}>}>()
	.toBe<{[Character in PreservedPunctuation]: [`foo${Character}`, 'Bar']}>();
expectTypeOf<{[Character in PreservedPunctuation]: Words<`foo${Character}2`, {splitOnPunctuation: false}>}>()
	.toBe<{[Character in PreservedPunctuation]: [`foo${Character}`, '2']}>();
expectTypeOf<{[Character in PreservedPunctuation]: Words<`foo2${Character}bar`, {splitOnPunctuation: false}>}>()
	.toBe<{[Character in PreservedPunctuation]: ['foo', '2', `${Character}bar`]}>();
expectTypeOf<{[Character in PreservedPunctuation]: Words<`foo2${Character}bar`, {splitOnNumbers: false; splitOnPunctuation: false}>}>()
	.toBe<{[Character in PreservedPunctuation]: [`foo2${Character}bar`]}>();

// Non-ASCII punctuation and symbols are preserved even when ASCII punctuation splitting is enabled.
type NonAsciiPunctuation = '！' | '？' | '：' | '＿' | '－' | '。' | '、' | '…' | '«' | '»' | '€' | '×' | '÷' | '−' | '😀';
expectTypeOf<{[Character in NonAsciiPunctuation]: Words<`first${Character}second`, {splitOnPunctuation: true}>}>()
	.toBe<{[Character in NonAsciiPunctuation]: [`first${Character}second`]}>();
expectTypeOf<{[Character in NonAsciiPunctuation]: Words<`API${Character}key`, {splitOnPunctuation: true}>}>()
	.toBe<{[Character in NonAsciiPunctuation]: [`API${Character}key`]}>();
expectTypeOf<Words<'foo：bar:baz！qux', {splitOnPunctuation: true}>>().toBe<['foo：bar', 'baz！qux']>();
expectTypeOf<Words<'hello:World' | 'HTTP/server', {splitOnPunctuation: true}>>().toBe<['hello', 'World'] | ['HTTP', 'server']>();
expectTypeOf<Words<Tagged<'API:key2Value', 'Text'>, {splitOnPunctuation: true}>>().toBe<['API', 'key', '2', 'Value']>();
expectTypeOf<Words<Tagged<'API:key2Value', 'Text'>, {splitOnPunctuation: true; splitOnNumbers: false}>>().toBe<['API', 'key2', 'Value']>();

// A non-literal flag resolves like the default
expectTypeOf<Words<'hello.world', {splitOnPunctuation: boolean}>>().toBe<['hello', 'world']>();

// Spaces separate groups without changing casing, digit, or punctuation rules inside them.
type LongSentence = `header ${StringRepeat<'line ', 280>}API2Ready last:word`;
expectTypeOf<Words<LongSentence>>().toBe<['header', ...TupleOf<280, 'line'>, 'API', '2', 'Ready', 'last', 'word']>();
expectTypeOf<Words<' API2Ready   last:word ', {splitOnNumbers: false; splitOnPunctuation: false}>>().toBe<['API2', 'Ready', 'last:word']>();

// Hyphenated literals can contain more characters than a single character walk can handle.
expectTypeOf<Words<StringRepeat<'field-', 240>>>().toBe<TupleOf<240, 'field'>>();
expectTypeOf<Words<`--${StringRepeat<'line-', 230>}last_word API2Ready next:word`>>().toBe<[...TupleOf<230, 'line'>, 'last', 'word', 'API', '2', 'Ready', 'next', 'word']>();
expectTypeOf<Words<' -API2Ready--last:word_-- ', {splitOnNumbers: false; splitOnPunctuation: false}>>().toBe<['API2', 'Ready', 'last:word']>();

// A titlecase letter starts a word like an uppercase letter, including after an acronym.
expectTypeOf<Words<'fooǅuro'>>().toBe<['foo', 'ǅuro']>();
expectTypeOf<Words<'HTTPǅuro'>>().toBe<['HTTP', 'ǅuro']>();
expectTypeOf<Words<'titleǈubav' | 'codeǋegos'>>().toBe<['title', 'ǈubav'] | ['code', 'ǋegos']>();
expectTypeOf<Words<'ǅuroǅuro'>>().toBe<['ǅuro', 'ǅuro']>();
expectTypeOf<Words<'HTTPǅ'>>().toBe<['HTTPǅ']>();
expectTypeOf<Words<'A😀ǅuro2ID'>>().toBe<['A😀', 'ǅuro', '2', 'ID']>();
expectTypeOf<Words<'fooǅuro', {splitOnPunctuation: false}>>().toBe<['foo', 'ǅuro']>();
expectTypeOf<Words<'ǅabc1ǅa', {splitOnNumbers: false}>>().toBe<['ǅabc1', 'ǅa']>();

// Long strings keep their words across each unconditional word separator.
expectTypeOf<Words<`${StringRepeat<'entry ', 1050>}final`>>().toBe<[...TupleOf<1050, 'entry'>, 'final']>();
expectTypeOf<Words<`${StringRepeat<'entry_', 1050>}final`>>().toBe<[...TupleOf<1050, 'entry'>, 'final']>();
expectTypeOf<Words<`${StringRepeat<'entry-', 1050>}final`>>().toBe<[...TupleOf<1050, 'entry'>, 'final']>();
expectTypeOf<Words<` _${StringRepeat<'row__-  ', 550>}final_ `>>().toBe<[...TupleOf<550, 'row'>, 'final']>();

// Long compound identifiers keep digit and case boundaries in each separator-delimited word.
type LongNumberedIdentifier = Words<StringRepeat<'env2Dev_', 275>>;
expectTypeOf<LongNumberedIdentifier['length']>().toBe<825>();
expectTypeOf<[LongNumberedIdentifier[0], LongNumberedIdentifier[1], LongNumberedIdentifier[2], LongNumberedIdentifier[824]]>().toBe<['env', '2', 'Dev', 'Dev']>();

type LongMixedSeparators = Words<StringRepeat<'Api-v2Beta_', 220>>;
expectTypeOf<LongMixedSeparators['length']>().toBe<880>();
expectTypeOf<[LongMixedSeparators[0], LongMixedSeparators[1], LongMixedSeparators[2], LongMixedSeparators[3], LongMixedSeparators[879]]>()
	.toBe<['Api', 'v', '2', 'Beta', 'Beta']>();
