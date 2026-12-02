import type {AsciiPunctuationCharacter} from './ascii-punctuation-character.d.ts';
import type {UnwrapBrandedPrimitive} from './unwrap-branded-primitive.d.ts';
import type {ApplyDefaultOptions} from './apply-default-options.d.ts';
import type {IsStringLiteral} from './is-string-literal.d.ts';
import type {Join} from './join.d.ts';
import type {Merge} from './merge.d.ts';
import type {_DefaultWordsOptions, _Words, WordsOptions} from './words.d.ts';
import type {KebabCase} from './kebab-case.d.ts'; // For `@link`
import type {SnakeCase} from './snake-case.d.ts'; // For `@link`

export type _DefaultDelimiterCaseOptions = Merge<_DefaultWordsOptions, {splitOnNumbers: false}>;

/**
Convert an array of words to delimiter case, lowercasing words while preserving the delimiter.
*/
type DelimiterCaseFromArray<WordList extends string[], Delimiter extends string> =
	WordList extends [infer FirstWord extends string, ...infer FollowingWords extends string[]]
		// A position in `FollowingWords` is one ahead in `WordList`, so that index in `WordList` reads its previous word.
		? `${Lowercase<FirstWord>}${Join<{
			[Position in keyof FollowingWords]: `${DelimiterBetween<WordList[Position & keyof WordList], FollowingWords[Position], Delimiter>}${Lowercase<FollowingWords[Position]>}`;
		}, ''>}`
		: '';

/**
Skip the delimiter when a word ends in punctuation or the next word begins with it, so they do not double up.
When punctuation is split out, it cannot suppress a delimiter between two words.
*/
type DelimiterBetween<PreviousWord, NextWord extends string, Delimiter extends string> =
	[PreviousWord, NextWord] extends [`${string}${AsciiPunctuationCharacter}`, string] | [string, `${AsciiPunctuationCharacter}${string}`]
		? ''
		: Delimiter;

/**
Convert a string literal to a custom string delimiter casing.

This can be useful when, for example, converting a camel-cased object property to an oddly cased one.

@see {@link KebabCase}
@see {@link SnakeCase}

@example
```
import type {DelimiterCase} from 'type-fest';

// Simple

const someVariable: DelimiterCase<'fooBar', '#'> = 'foo#bar';
const someVariableNoSplitOnNumbers: DelimiterCase<'p2pNetwork', '#', {splitOnNumbers: false}> = 'p2p#network';
const someVariableWithPunctuation: DelimiterCase<'div.card::after', '#'> = 'div#card#after';
const someVariableNoSplitOnPunctuation: DelimiterCase<'div.card::after', '#', {splitOnPunctuation: false}> = 'div.card::after';

// Advanced

type OddlyCasedProperties<Value> = {
	[Key in keyof Value as DelimiterCase<Key, '#'>]: Value[Key];
};

type SomeOptions = {
	dryRun: boolean;
	includeFile: string;
	foo: number;
};

const rawCliOptions: OddlyCasedProperties<SomeOptions> = {
	'dry#run': true,
	'include#file': 'bar.js',
	foo: 123,
};
```

@category Change case
@category Template literal
*/
export type DelimiterCase<
	Value,
	Delimiter extends string,
	Options extends WordsOptions = {},
> = Value extends string
	? Delimiter extends unknown // For distributing `Delimiter`
		? IsStringLiteral<Value> extends false
			? Value
			: DelimiterCaseFromArray<
				_Words<UnwrapBrandedPrimitive<Value>, ApplyDefaultOptions<WordsOptions, _DefaultDelimiterCaseOptions, Options>>,
				Delimiter extends object ? UnwrapBrandedPrimitive<Delimiter> : Delimiter
			>
		: never
	: Value;

export {};
