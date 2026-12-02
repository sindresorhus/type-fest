import {expectTypeOf} from 'nz';
import type {AsciiPunctuationCharacter, KebabCase, Opaque, SnakeCase, StringRepeat, Tagged, WordsOptions} from '../index.d.ts';
import type {DelimiterCase} from '../source/delimiter-case.d.ts';
import type {DelimiterCasedProperties} from '../source/delimiter-cased-properties.d.ts';
import type {DelimiterCasedPropertiesDeep} from '../source/delimiter-cased-properties-deep.d.ts';

// DelimiterCase
const delimiterFromCamel: DelimiterCase<'fooBar', '#'> = 'foo#bar';
expectTypeOf(delimiterFromCamel).toBe<'foo#bar'>();

const delimiterFromComplexCamel: DelimiterCase<'fooBarAbc123', '#'> = 'foo#bar#abc123';
expectTypeOf(delimiterFromComplexCamel).toBe<'foo#bar#abc123'>();

const delimiterFromComplexCamelSplitOnNumbers: DelimiterCase<
	'fooBarAbc123',
	'#',
	{splitOnNumbers: true}
> = 'foo#bar#abc#123';
expectTypeOf(delimiterFromComplexCamelSplitOnNumbers).toBe<'foo#bar#abc#123'>();

const delimiterFromComplexCamelNoSplitOnNumbers: DelimiterCase<'fooBarAbc123', '#'> = 'foo#bar#abc123';
expectTypeOf(delimiterFromComplexCamelNoSplitOnNumbers).toBe<'foo#bar#abc123'>();

const delimiterNumberInTheMiddle: DelimiterCase<'p2pNetwork', '#', {splitOnNumbers: true}> = 'p#2#p#network';
expectTypeOf(delimiterNumberInTheMiddle).toBe<'p#2#p#network'>();

const delimiterNumberInTheMiddleNoSplitOnNumbers: DelimiterCase<'p2pNetwork', '#'> = 'p2p#network';
expectTypeOf(delimiterNumberInTheMiddleNoSplitOnNumbers).toBe<'p2p#network'>();

const delimiterFromPascal: DelimiterCase<'FooBar', '#'> = 'foo#bar';
expectTypeOf(delimiterFromPascal).toBe<'foo#bar'>();

const delimiterFromKebab: DelimiterCase<'foo-bar', '#'> = 'foo#bar';
expectTypeOf(delimiterFromKebab).toBe<'foo#bar'>();

const delimiterFromComplexKebab: DelimiterCase<'foo-bar-abc-123', '#'> =
	'foo#bar#abc#123';
expectTypeOf(delimiterFromComplexKebab).toBe<'foo#bar#abc#123'>();

const delimiterFromSpace: DelimiterCase<'foo bar', '#'> = 'foo#bar';
expectTypeOf(delimiterFromSpace).toBe<'foo#bar'>();

const delimiterFromTab: DelimiterCase<'foo\tbar', '#'> = 'foo#bar';
expectTypeOf(delimiterFromTab).toBe<'foo#bar'>();

const delimiterFromSnake: DelimiterCase<'foo_bar', '#'> = 'foo#bar';
expectTypeOf(delimiterFromSnake).toBe<'foo#bar'>();

const noDelimiterFromMono: DelimiterCase<'foobar', '#'> = 'foobar';
expectTypeOf(noDelimiterFromMono).toBe<'foobar'>();

const delimiterFromMixed: DelimiterCase<'foo-bar_abc xyzBarFoo', '#'> =
	'foo#bar#abc#xyz#bar#foo';
expectTypeOf(delimiterFromMixed).toBe<'foo#bar#abc#xyz#bar#foo'>();

const delimiterFromVendorPrefixedCssProperty: DelimiterCase<
	'-webkit-animation',
	'#'
> = 'webkit#animation';
expectTypeOf(delimiterFromVendorPrefixedCssProperty).toBe<'webkit#animation'>();

const delimiterFromDoublePrefixedKebab: DelimiterCase<'--very-prefixed', '#'> =
	'very#prefixed';
expectTypeOf(delimiterFromDoublePrefixedKebab).toBe<'very#prefixed'>();

const delimiterFromRepeatedSeparators: DelimiterCase<'foo____bar', '#'> =
	'foo#bar';
expectTypeOf(delimiterFromRepeatedSeparators).toBe<'foo#bar'>();

const delimiterFromString: DelimiterCase<string, '#'> = 'foobar';
expectTypeOf(delimiterFromString).toBe<string>();

const delimiterFromScreamingSnake: DelimiterCase<'FOO_BAR', '#'> = 'foo#bar';
expectTypeOf(delimiterFromScreamingSnake).toBe<'foo#bar'>();

const delimiterFromSeparatorBeforeCapital: DelimiterCase<'Foo Bar_Baz-Qux', '#'> = 'foo#bar#baz#qux';
expectTypeOf(delimiterFromSeparatorBeforeCapital).toBe<'foo#bar#baz#qux'>();

const delimiterFromMixed2: DelimiterCase<'parseHTML', '#'> = 'parse#html';
expectTypeOf(delimiterFromMixed2).toBe<'parse#html'>();

const delimiterFromMixed3: DelimiterCase<'parseHTMLItem', '#'> =
	'parse#html#item';
expectTypeOf(delimiterFromMixed3).toBe<'parse#html#item'>();

const delimiterFromNumberInTheMiddleSplitOnNumbers: DelimiterCase<'foo2bar', '#', {splitOnNumbers: true}> = 'foo#2#bar';
expectTypeOf(delimiterFromNumberInTheMiddleSplitOnNumbers).toBe<'foo#2#bar'>();

const delimiterFromNumberInTheMiddleSplitOnNumbersEdgeCase: DelimiterCase<'foO2Bar', '#', {splitOnNumbers: true}> = 'fo#o#2#bar';
expectTypeOf(delimiterFromNumberInTheMiddleSplitOnNumbersEdgeCase).toBe<'fo#o#2#bar'>();

const delimiterFromNumberInTheMiddleSplitOnNumbersEdgeCase2: DelimiterCase<'foO2bar', '#', {splitOnNumbers: true}> = 'fo#o#2#bar';
expectTypeOf(delimiterFromNumberInTheMiddleSplitOnNumbersEdgeCase2).toBe<'fo#o#2#bar'>();

const delimiterFromNumberInTheMiddleNoSplitOnNumbers: DelimiterCase<'foo2bar', '#'> = 'foo2bar';
expectTypeOf(delimiterFromNumberInTheMiddleNoSplitOnNumbers).toBe<'foo2bar'>();

const delimiterFromNumberInTheMiddleNoSplitOnNumbersEdgeCase: DelimiterCase<'foo2Bar', '#'> = 'foo2#bar';
expectTypeOf(delimiterFromNumberInTheMiddleNoSplitOnNumbersEdgeCase).toBe<'foo2#bar'>();

const delimiterFromNumberInTheMiddleNoSplitOnNumbersEdgeCase2: DelimiterCase<'foO2bar', '#'> = 'fo#o2bar';
expectTypeOf(delimiterFromNumberInTheMiddleNoSplitOnNumbersEdgeCase2).toBe<'fo#o2bar'>();

const delimiterFromNumberInTheMiddleNoSplitOnNumbersEdgeCase3: DelimiterCase<'FOO22Bar', '#'> = 'foo22#bar';
expectTypeOf(
	delimiterFromNumberInTheMiddleNoSplitOnNumbersEdgeCase3,
).toBe<'foo22#bar'>();

declare const unionValue: DelimiterCase<'fooBar' | 'barBaz', '#'>;
expectTypeOf(unionValue).toBe<'foo#bar' | 'bar#baz'>();

declare const unionDelimiter: DelimiterCase<'fooBarBaz', '#' | '$'>;
expectTypeOf(unionDelimiter).toBe<'foo#bar#baz' | 'foo$bar$baz'>();

declare const unionValueAndDelimiter: DelimiterCase<'fooBarBaz' | 'barBazFoo', '#' | '$'>;
expectTypeOf(unionValueAndDelimiter).toBe<'foo#bar#baz' | 'bar#baz#foo' | 'foo$bar$baz' | 'bar$baz$foo'>();

const stringPart: DelimiterCase<`foo${string}`, '#'> = 'fooSomeString';
expectTypeOf(stringPart).toBe<`foo${string}`>();

declare const withPunctuation: DelimiterCase<'onDialog:close', '#', {splitOnPunctuation: false}>;
expectTypeOf(withPunctuation).toBe<'on#dialog:close'>();

declare const withPunctuationAndSplit: DelimiterCase<'onDialog:close', '#'>;
expectTypeOf(withPunctuationAndSplit).toBe<'on#dialog#close'>();

declare const withPunctuation2: DelimiterCase<'foo-bar>>baz', '#', {splitOnPunctuation: false}>;
expectTypeOf(withPunctuation2).toBe<'foo#bar>>baz'>();

declare const withPunctuationAndSplit2: DelimiterCase<'foo-bar>>baz', '#'>;
expectTypeOf(withPunctuationAndSplit2).toBe<'foo#bar#baz'>();

declare const withPunctuation3: DelimiterCase<'card::after', '#', {splitOnPunctuation: false}>;
expectTypeOf(withPunctuation3).toBe<'card::after'>();

declare const withPunctuationAndSplit3: DelimiterCase<'card::after', '#'>;
expectTypeOf(withPunctuationAndSplit3).toBe<'card#after'>();

declare const withPunctuation4: DelimiterCase<'div.card::after', '#', {splitOnPunctuation: false}>;
expectTypeOf(withPunctuation4).toBe<'div.card::after'>();

declare const withPunctuationAndSplit4: DelimiterCase<'div.card::after', '#'>;
expectTypeOf(withPunctuationAndSplit4).toBe<'div#card#after'>();

declare const withPunctuationAndNumber: DelimiterCase<'foo-bar::01', '#', {splitOnPunctuation: false}>;
expectTypeOf(withPunctuationAndNumber).toBe<'foo#bar::01'>();

declare const withPunctuationAndNumber2: DelimiterCase<'foo-bar::01', '#', {splitOnNumbers: true; splitOnPunctuation: false}>;
expectTypeOf(withPunctuationAndNumber2).toBe<'foo#bar::01'>();

declare const withPunctuationSplitAndNumber: DelimiterCase<'foo-bar::01', '#'>;
expectTypeOf(withPunctuationSplitAndNumber).toBe<'foo#bar#01'>();

declare const withPunctuationSplitAndNumberSplit: DelimiterCase<'foo-bar::01', '#', {splitOnPunctuation: true; splitOnNumbers: true}>;
expectTypeOf(withPunctuationSplitAndNumberSplit).toBe<'foo#bar#01'>();

declare const startsWithPunctuation: DelimiterCase<'^fooBarBaz', ':', {splitOnPunctuation: false}>;
expectTypeOf(startsWithPunctuation).toBe<'^foo:bar:baz'>();

declare const startsWithPunctuationSplit: DelimiterCase<'^fooBarBaz', ':'>;
expectTypeOf(startsWithPunctuationSplit).toBe<'foo:bar:baz'>();

declare const startsWithPunctuationSameAsDelimiter: DelimiterCase<'#fooBarBaz', '#', {splitOnPunctuation: false}>;
expectTypeOf(startsWithPunctuationSameAsDelimiter).toBe<'#foo#bar#baz'>();

declare const emptyStringDelimiter: DelimiterCase<'fooBarBaz', ''>;
expectTypeOf(emptyStringDelimiter).toBe<'foobarbaz'>();

declare const moreThanOneLengthDelimiter: DelimiterCase<'fooBarBaz', '__'>;
expectTypeOf(moreThanOneLengthDelimiter).toBe<'foo__bar__baz'>();

declare const moreThanOneLengthDelimiter1: DelimiterCase<'fooBarBaz', '-->'>;
expectTypeOf(moreThanOneLengthDelimiter1).toBe<'foo-->bar-->baz'>();

declare const anyValue: DelimiterCase<any, '#'>;
expectTypeOf(anyValue).toBe<any>();

declare const anyValue1: DelimiterCase<any, any>;
expectTypeOf(anyValue1).toBe<any>();

declare const anyValue2: DelimiterCase<any, never>;
expectTypeOf(anyValue2).toBe<any>();

declare const neverValue: DelimiterCase<never, '#'>;
expectTypeOf(neverValue).toBe<never>();

declare const neverValue1: DelimiterCase<never, any>;
expectTypeOf(neverValue1).toBe<never>();

declare const neverValue2: DelimiterCase<never, never>;
expectTypeOf(neverValue2).toBe<never>();

declare const anyDelimiter: DelimiterCase<'fooBar', any>;
expectTypeOf(anyDelimiter).toBe<`foo${any}bar`>();

declare const neverDelimiter: DelimiterCase<'fooBar', never>;
expectTypeOf(neverDelimiter).toBe<never>();

// Verifying example
type OddCasedProperties<T> = {
	[K in keyof T as DelimiterCase<K, '#'>]: T[K];
};

type CliOptions = {
	dryRun: boolean;
	includeFile: string;
	foo: number;
};

({
	'dry#run': true,
	'include#file': 'bar.js',
	foo: 123,
}) satisfies OddCasedProperties<CliOptions>;

// With `splitOnPunctuation: false`, a delimiter is not emitted next to punctuation, so the two never double up. The case where the next word begins with punctuation was already handled; the case where the previous word ends with one produced `foo#-bar`.
expectTypeOf<DelimiterCase<'foo.Bar', '#', {splitOnPunctuation: false}>>().toBe<'foo.bar'>();
expectTypeOf<DelimiterCase<'foo .bar', '#', {splitOnPunctuation: false}>>().toBe<'foo.bar'>();

// Only words are lowercased; a custom delimiter keeps its own casing.
expectTypeOf<DelimiterCase<'fooBar', 'X'>>().toBe<'fooXbar'>();
expectTypeOf<DelimiterCase<'FooBarBaz', '[SEP]'>>().toBe<'foo[SEP]bar[SEP]baz'>();
expectTypeOf<DelimiterCase<'fooBar', Uppercase<string>>>().toBe<`foo${Uppercase<string>}bar`>();
expectTypeOf<DelimiterCase<'FOO_BAR_BAZ', 'X' | 'Y'>>().toBe<'fooXbarXbaz' | 'fooYbarYbaz'>();
expectTypeOf<DelimiterCase<'ÄpfelStraße', 'SEP'>>().toBe<'äpfelSEPstraße'>();
expectTypeOf<DelimiterCase<'foo.BarBaz', 'SEP', {splitOnPunctuation: false}>>().toBe<'foo.barSEPbaz'>();
expectTypeOf<DelimiterCase<'FOO', 'SEP'>>().toBe<'foo'>();
expectTypeOf<DelimiterCase<'', 'SEP'>>().toBe<''>();
expectTypeOf<DelimiterCase<unknown, 'SEP'>>().toBe<unknown>();
expectTypeOf<DelimiterCase<never, 'SEP'>>().toBe<never>();
expectTypeOf<DelimiterCase<any, 'SEP'>>().toBe<any>();
expectTypeOf<DelimiterCase<'fooBarBaz', string>>().toBe<`foo${string}bar${string}baz`>();
expectTypeOf<DelimiterCase<'foo:bar', 'SEP', {splitOnPunctuation: true}>>().toBe<'fooSEPbar'>();
expectTypeOf<DelimiterCase<'version2Path', 'SEP', {splitOnNumbers: true}>>().toBe<'versionSEP2SEPpath'>();
expectTypeOf<DelimiterCasedProperties<{userId: number}, '[SEP]'>>().toBe<{'user[SEP]id': number}>();
expectTypeOf<DelimiterCasedPropertiesDeep<{userInfo: [{firstName: string}]}, '[SEP]'>>().toBe<{'user[SEP]info': [{'first[SEP]name': string}]}>();

// Delimiter brands describe input values and must not constrain the generated key.
expectTypeOf<DelimiterCase<'fooBar', Tagged<'-', 'Delimiter'>>>().toBe<'foo-bar'>();
expectTypeOf<DelimiterCase<'fooBarBaz', Tagged<'SEP', 'Delimiter'>>>().toBe<'fooSEPbarSEPbaz'>();

expectTypeOf<DelimiterCase<'FOO_BAR', Opaque<'-', 'Delimiter'>>>().toBe<'foo-bar'>();
expectTypeOf<DelimiterCase<'fooBar', Tagged<Tagged<'-', 'First'>, 'Second'>>>().toBe<'foo-bar'>();
expectTypeOf<DelimiterCase<'fooBar', '-' & {readonly __brand: unique symbol}>>().toBe<'foo-bar'>();
expectTypeOf<DelimiterCase<Tagged<'fooBar', 'Text'>, Tagged<'-', 'Delimiter'>>>().toBe<'foo-bar'>();
expectTypeOf<DelimiterCase<'fooBarBaz', Tagged<'X' | 'Y', 'Delimiter'>>>().toBe<'fooXbarXbaz' | 'fooYbarYbaz'>();
expectTypeOf<DelimiterCase<'fooBar' | 'barBaz', Tagged<'-', 'Delimiter'>>>().toBe<'foo-bar' | 'bar-baz'>();
expectTypeOf<DelimiterCase<'fooBar', Tagged<'', 'Delimiter'>>>().toBe<'foobar'>();
expectTypeOf<DelimiterCase<'foo', Tagged<'-', 'Delimiter'>>>().toBe<'foo'>();
expectTypeOf<DelimiterCase<'', Tagged<'-', 'Delimiter'>>>().toBe<''>();
expectTypeOf<DelimiterCase<'foo.BarBaz', Tagged<'SEP', 'Delimiter'>, {splitOnPunctuation: false}>>().toBe<'foo.barSEPbaz'>();
expectTypeOf<DelimiterCase<'foo:bar', Tagged<'SEP', 'Delimiter'>, {splitOnPunctuation: true}>>().toBe<'fooSEPbar'>();
expectTypeOf<DelimiterCase<'version2Path', Tagged<'SEP', 'Delimiter'>, {splitOnNumbers: true}>>().toBe<'versionSEP2SEPpath'>();
expectTypeOf<DelimiterCase<'fooBar', Tagged<string, 'Delimiter'>>>().toBe<`foo${string}bar`>();
expectTypeOf<DelimiterCase<string, Tagged<'-', 'Delimiter'>>>().toBe<string>();
expectTypeOf<DelimiterCase<any, Tagged<'-', 'Delimiter'>>>().toBe<any>();
expectTypeOf<DelimiterCase<never, Tagged<'-', 'Delimiter'>>>().toBe<never>();
expectTypeOf<DelimiterCase<unknown, Tagged<'-', 'Delimiter'>>>().toBe<unknown>();
// @ts-expect-error
expectTypeOf<DelimiterCase<'fooBar', unknown>>();
expectTypeOf<DelimiterCasedProperties<{fooBar: number}, Tagged<'-', 'Delimiter'>>>().toBe<{'foo-bar': number}>();
expectTypeOf<DelimiterCasedPropertiesDeep<{fooBar: [{barBaz: number}]}, Tagged<'-', 'Delimiter'>>>().toBe<{'foo-bar': [{'bar-baz': number}]}>();

expectTypeOf<DelimiterCase<Tagged<Tagged<'user2ID:ready', 'Text'>, 'Validated'>, Tagged<'SEP', 'Delimiter'>, {splitOnNumbers: false; splitOnPunctuation: true}>>().toBe<'user2idSEPready'>();

function _readDelimiterCaseWithOptions<Value extends string, Options extends WordsOptions>(value: DelimiterCase<Value, ':', Options>): string {
	return value;
}

// String enum members are converted by their values, also when tagged.
enum FieldName {
	DisplayName = 'displayName',
	ApiKey = 'API_KEY',
}

expectTypeOf<DelimiterCase<FieldName, '-'>>().toBe<'display-name' | 'api-key'>();
expectTypeOf<DelimiterCase<Tagged<FieldName.DisplayName, 'Field'>, '-'>>().toBe<'display-name'>();

// The public prefix predicate still suppresses delimiters on either side of every preserved punctuation character.
type PreservedPunctuation = Exclude<AsciiPunctuationCharacter, '-' | '_'>;

expectTypeOf<{[Punctuation in PreservedPunctuation]: DelimiterCase<`foo ${Punctuation}BarBaz`, '#', {splitOnPunctuation: false}>}>()
	.toBe<{[Punctuation in PreservedPunctuation]: `foo${Punctuation}bar#baz`}>();
expectTypeOf<{[Punctuation in PreservedPunctuation]: DelimiterCase<`foo${Punctuation} BarBaz`, '#', {splitOnPunctuation: false}>}>()
	.toBe<{[Punctuation in PreservedPunctuation]: `foo${Punctuation}bar#baz`}>();
expectTypeOf<{[Punctuation in PreservedPunctuation]: DelimiterCase<`foo ${Punctuation} BarBaz`, '#', {splitOnPunctuation: false}>}>()
	.toBe<{[Punctuation in PreservedPunctuation]: `foo${Punctuation}bar#baz`}>();
expectTypeOf<{[Punctuation in AsciiPunctuationCharacter]: DelimiterCase<`foo${Punctuation}BarBaz`, '#', {splitOnPunctuation: true}>}>()
	.toBe<{[Punctuation in AsciiPunctuationCharacter]: 'foo#bar#baz'}>();

// Prefix matching stays correct when punctuation appears at multiple word boundaries.
expectTypeOf<DelimiterCase<'foo .Bar :Baz', '#', {splitOnPunctuation: false}>>().toBe<'foo.bar:baz'>();
expectTypeOf<DelimiterCase<'fooBar .Baz', '#', {splitOnPunctuation: false}>>().toBe<'foo#bar.baz'>();
expectTypeOf<DelimiterCase<'foo .BarBaz' | 'fooBarBaz', '#', {splitOnPunctuation: false}>>().toBe<'foo.bar#baz' | 'foo#bar#baz'>();
expectTypeOf<DelimiterCase<'foo .BarBaz', 'X' | 'Y', {splitOnPunctuation: false}>>().toBe<'foo.barXbaz' | 'foo.barYbaz'>();
expectTypeOf<DelimiterCase<'foo .BarBaz', '', {splitOnPunctuation: false}>>().toBe<'foo.barbaz'>();
expectTypeOf<DelimiterCase<'foo .BarBaz', string, {splitOnPunctuation: false}>>().toBe<`foo.bar${string}baz`>();
expectTypeOf<DelimiterCase<Tagged<'foo .BarBaz', 'Text'>, '#', {splitOnPunctuation: false}>>().toBe<'foo.bar#baz'>();
expectTypeOf<DelimiterCase<'foo .BarBaz', Tagged<'#', 'Delimiter'>, {splitOnPunctuation: false}>>().toBe<'foo.bar#baz'>();
expectTypeOf<KebabCase<'foo .BarBaz', {splitOnPunctuation: false}>>().toBe<'foo.bar-baz'>();
expectTypeOf<SnakeCase<'foo .BarBaz', {splitOnPunctuation: false}>>().toBe<'foo.bar_baz'>();
expectTypeOf<DelimiterCasedProperties<{readonly 'foo .BarBaz'?: number}, '#', {splitOnPunctuation: false}>>().toBe<{readonly 'foo.bar#baz'?: number}>();
expectTypeOf<DelimiterCasedPropertiesDeep<{nested: Array<{'foo .BarBaz': string}>}, '#', {splitOnPunctuation: false}>>().toBe<{nested: Array<{'foo.bar#baz': string}>}>();

// The emitted delimiter may be any ASCII punctuation character, including word separators.
expectTypeOf<{[Character in AsciiPunctuationCharacter]: DelimiterCase<'firstSecondThird', Character>}>()
	.toBe<{[Character in AsciiPunctuationCharacter]: `first${Character}second${Character}third`}>();
expectTypeOf<{[Character in AsciiPunctuationCharacter]: DelimiterCase<'API:keyValue', Character, {splitOnPunctuation: true}>}>()
	.toBe<{[Character in AsciiPunctuationCharacter]: `api${Character}key${Character}value`}>();

// Splitting punctuation removes empty words at the edges and between repeated separators.
expectTypeOf<{[Character in AsciiPunctuationCharacter]: DelimiterCase<Character, 'SEP', {splitOnPunctuation: true}>}>()
	.toBe<{[Character in AsciiPunctuationCharacter]: ''}>();
expectTypeOf<{[Character in AsciiPunctuationCharacter]: DelimiterCase<`${Character}firstSecond${Character}`, 'SEP', {splitOnPunctuation: true}>}>()
	.toBe<{[Character in AsciiPunctuationCharacter]: 'firstSEPsecond'}>();
expectTypeOf<{[Character in AsciiPunctuationCharacter]: DelimiterCase<`first${Character}${Character}second`, 'SEP', {splitOnPunctuation: true}>}>()
	.toBe<{[Character in AsciiPunctuationCharacter]: 'firstSEPsecond'}>();
expectTypeOf<{[Character in AsciiPunctuationCharacter]: DelimiterCase<`API${Character}keyValue`, 'SEP', {splitOnPunctuation: true}>}>()
	.toBe<{[Character in AsciiPunctuationCharacter]: 'apiSEPkeySEPvalue'}>();
expectTypeOf<{[Character in AsciiPunctuationCharacter]: DelimiterCase<`v2${Character}HTTP3Server`, 'SEP', {splitOnPunctuation: true}>}>()
	.toBe<{[Character in AsciiPunctuationCharacter]: 'v2SEPhttp3SEPserver'}>();
expectTypeOf<{[Character in AsciiPunctuationCharacter]: DelimiterCase<`v2${Character}HTTP3Server`, 'SEP', {splitOnPunctuation: true; splitOnNumbers: true}>}>()
	.toBe<{[Character in AsciiPunctuationCharacter]: 'vSEP2SEPhttpSEP3SEPserver'}>();

// Preserved punctuation suppresses an extra delimiter at both boundaries, including numeric boundaries.
expectTypeOf<{[Character in PreservedPunctuation]: DelimiterCase<`first${Character} ${Character}Second`, 'SEP', {splitOnPunctuation: false}>}>()
	.toBe<{[Character in PreservedPunctuation]: `first${Character}${Character}second`}>();
expectTypeOf<{[Character in PreservedPunctuation]: DelimiterCase<`first${Character}2Third`, 'SEP', {splitOnNumbers: true; splitOnPunctuation: false}>}>()
	.toBe<{[Character in PreservedPunctuation]: `first${Character}2SEPthird`}>();
expectTypeOf<{[Character in PreservedPunctuation]: DelimiterCase<`first2${Character}Third`, 'SEP', {splitOnNumbers: true; splitOnPunctuation: false}>}>()
	.toBe<{[Character in PreservedPunctuation]: `firstSEP2${Character}third`}>();
expectTypeOf<{[Character in PreservedPunctuation]: DelimiterCase<`API${Character}keyValue`, 'SEP', {splitOnPunctuation: false}>}>()
	.toBe<{[Character in PreservedPunctuation]: `api${Character}keySEPvalue`}>();
expectTypeOf<{[Character in PreservedPunctuation]: DelimiterCase<`${Character} ${Character}`, 'SEP', {splitOnPunctuation: false}>}>()
	.toBe<{[Character in PreservedPunctuation]: `${Character}${Character}`}>();

// Non-ASCII punctuation stays in the word and does not suppress delimiters at whitespace boundaries.
type NonAsciiPunctuation = '！' | '？' | '：' | '＿' | '－' | '。' | '、' | '…' | '«' | '»' | '€' | '×' | '÷' | '−' | '😀';
expectTypeOf<{[Character in NonAsciiPunctuation]: DelimiterCase<`first${Character}second`, 'SEP', {splitOnPunctuation: true}>}>()
	.toBe<{[Character in NonAsciiPunctuation]: `first${Character}second`}>();
expectTypeOf<{[Character in NonAsciiPunctuation]: DelimiterCase<`first${Character} second`, 'SEP', {splitOnPunctuation: true}>}>()
	.toBe<{[Character in NonAsciiPunctuation]: `first${Character}SEPsecond`}>();
expectTypeOf<{[Character in NonAsciiPunctuation]: DelimiterCase<`first ${Character}second`, 'SEP', {splitOnPunctuation: true}>}>()
	.toBe<{[Character in NonAsciiPunctuation]: `firstSEP${Character}second`}>();
expectTypeOf<DelimiterCase<'foo：bar:baz！qux', 'SEP', {splitOnPunctuation: true}>>().toBe<'foo：barSEPbaz！qux'>();
expectTypeOf<DelimiterCase<'API:keyValue' | 'user/name', 'X' | 'Y', {splitOnPunctuation: true}>>().toBe<'apiXkeyXvalue' | 'apiYkeyYvalue' | 'userXname' | 'userYname'>();
expectTypeOf<KebabCase<'API:keyValue', {splitOnPunctuation: true}>>().toBe<'api-key-value'>();
expectTypeOf<SnakeCase<'API:keyValue', {splitOnPunctuation: true}>>().toBe<'api_key_value'>();
expectTypeOf<DelimiterCasedProperties<{readonly 'API:keyValue'?: number}, 'SEP', {splitOnPunctuation: true}>>().toBe<{readonly apiSEPkeySEPvalue?: number}>();
expectTypeOf<DelimiterCasedPropertiesDeep<{items: Array<{'API:keyValue': number}>}, 'SEP', {splitOnPunctuation: true}>>().toBe<{items: Array<{apiSEPkeySEPvalue: number}>}>();

expectTypeOf<DelimiterCase<'fooǅuro', ':'>>().toBe<'foo:ǆuro'>();
expectTypeOf<DelimiterCase<'HTTPǅuro', ':'>>().toBe<'http:ǆuro'>();

// The joining stage can handle more words than a single recursive pass.
type LongDelimitedName = `${StringRepeat<'tag_', 1050>}final`;
expectTypeOf<DelimiterCase<LongDelimitedName, '-'>>().toBe<`${StringRepeat<'tag-', 1050>}final`>();
expectTypeOf<DelimiterCase<LongDelimitedName, ''>>().toBe<`${StringRepeat<'tag', 1050>}final`>();
expectTypeOf<DelimiterCase<'one:Two/THREE', '-' | '_', {splitOnPunctuation: false}>>().toBe<'one:two/three'>();

// Keeping punctuation still permits joining a wide list of words.
type LongPunctuationPreservingKey = `${StringRepeat<'field_', 1050>}final`;
expectTypeOf<DelimiterCase<LongPunctuationPreservingKey, '-', {splitOnPunctuation: false}>>()
	.toBe<`${StringRepeat<'field-', 1050>}final`>();
expectTypeOf<DelimiterCase<LongPunctuationPreservingKey, '', {splitOnPunctuation: false}>>()
	.toBe<`${StringRepeat<'field', 1050>}final`>();
expectTypeOf<DelimiterCase<'left. Right item :label', '-' | '_', {splitOnPunctuation: false}>>()
	.toBe<'left.right-item:label' | 'left.right_item:label'>();

// Neither splitter option changes a number already separated from its neighboring words.
function _readDelimitedNumber<Options extends WordsOptions>(value: DelimiterCase<'field-12-name', '#', Options>): 'field#12#name' {
	return value;
}
