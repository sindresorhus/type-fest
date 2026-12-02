import type {AsciiPunctuationCharacter} from './ascii-punctuation-character.d.ts';
import type {WordSeparators} from './internal/index.d.ts';
import type {DigitCharacter} from './characters.d.ts';
import type {ApplyDefaultOptions} from './apply-default-options.d.ts';
import type {UnwrapBrandedPrimitive} from './unwrap-branded-primitive.d.ts';
import type {IsStringLiteral} from './is-string-literal.d.ts';

type SkipEmptyWord<Word extends string> = Word extends '' ? [] : [Word];

/**
Options for the `Words` type.

@see {@link Words}
*/
export type WordsOptions = {
	/**
	Split on numeric sequence.

	@default `true` for `Words`, and `false` for the case conversion types, such as `CamelCase` and `KebabCase`

	@example
	```
	import type {Words} from 'type-fest';

	type Example1 = Words<'p2pNetwork', {splitOnNumbers: true}>;
	//=> ['p', '2', 'p', 'Network']

	type Example2 = Words<'p2pNetwork', {splitOnNumbers: false}>;
	//=> ['p2p', 'Network']
	```
	*/
	splitOnNumbers?: boolean;
	/**
	Split on {@link AsciiPunctuationCharacter | ASCII punctuation characters} (for example, `#`, `&`, `*`, `:`, `?`, `@`, `~`). Hyphens and underscores always separate words, regardless of this option.

	@default true

	@example
	```
	import type {Words} from 'type-fest';

	type Example1 = Words<'hello:world', {splitOnPunctuation: true}>;
	//=> ['hello', 'world']

	type Example2 = Words<'hello:world', {splitOnPunctuation: false}>;
	//=> ['hello:world']
	```
	*/
	splitOnPunctuation?: boolean;
};

export type _DefaultWordsOptions = {
	splitOnNumbers: true;
	splitOnPunctuation: true;
};

/**
Split a string similar to Lodash's `_.words()` function.

- Split on each word that begins with a capital letter.
- Split on each {@link WordSeparators}.
- Split on each {@link AsciiPunctuationCharacter} (unless {@link WordsOptions.splitOnPunctuation} is disabled).
- Split on numeric sequence.

@example
```
import type {Words} from 'type-fest';

type Words0 = Words<'helloWorld'>;
//=> ['hello', 'World']

type Words1 = Words<'helloWORLD'>;
//=> ['hello', 'WORLD']

type Words2 = Words<'hello-world'>;
//=> ['hello', 'world']

type Words3 = Words<'--hello the_world'>;
//=> ['hello', 'the', 'world']

type Words4 = Words<'lifeIs42'>;
//=> ['life', 'Is', '42']

type Words5 = Words<'p2pNetwork', {splitOnNumbers: false}>;
//=> ['p2p', 'Network']

type Words6 = Words<'hello:world'>;
//=> ['hello', 'world']

type Words7 = Words<'hello:world', {splitOnPunctuation: false}>;
//=> ['hello:world']

type Words8 = Words<'hello::world'>;
//=> ['hello', 'world']
```

@category Change case
@category Template literal
*/
export type Words<Sentence extends string, Options extends WordsOptions = {}> = Sentence extends unknown // For distributing `Sentence`
	// A branded or tagged string can be a literal, so remove the brand once before classification and walking; an intersection with a non-empty object type does not match a template literal pattern.
	? (Sentence extends object ? UnwrapBrandedPrimitive<Sentence> : Sentence) extends infer Input extends string
		? IsStringLiteral<Input> extends true // A string type with an infinite set of possible values cannot be walked character by character, so only the element type survives.
			// Option objects are not distributed, so for a union of option objects, an option that differs between the members reads as `boolean`, which is unsupported.
			? _Words<Input, ApplyDefaultOptions<WordsOptions, _DefaultWordsOptions, Options>>
			: string[]
		: never
	: never; // Should never happen, since `Sentence` is a string

/**
Splits a known unbranded string literal using resolved options. Casing types reuse this entry point after checking and normalizing their own inputs.

The tuple projection gives the character traversal its full recursion budget.
*/
export type _Words<Sentence extends string, Options extends Required<WordsOptions>> = [
	Sentence extends `${string} ${string}` ? SplitAtWordSeparator<Sentence, Options, ' '> : ReadWordGroup<Sentence, Options>,
][0];

// Spaces always separate words. Read each group independently instead of walking every character of a long sentence.
type SplitAtWordSeparator<Sentence extends string, Options extends Required<WordsOptions>, Separator extends ' ' | '-' | '_', Result extends string[] = []> =
	Sentence extends `${infer First}${Separator}${infer Second}${Separator}${infer Rest}`
		? SplitAtWordSeparator<Rest, Options, Separator, [...Result, ...WordsInGroup<First, Options, Separator>, ...WordsInGroup<Second, Options, Separator>]>
		: Sentence extends `${infer First}${Separator}${infer Last}`
			? [...Result, ...WordsInGroup<First, Options, Separator>, ...WordsInGroup<Last, Options, Separator>]
			: [...Result, ...WordsInGroup<Sentence, Options, Separator>];

/**
Read a group between two known separators. Hyphens and underscores always separate words, even when punctuation splitting is disabled. Skip empty words between adjacent separators.
*/
type WordsInGroup<Sentence extends string, Options extends Required<WordsOptions>, Separator extends ' ' | '-' | '_'> =
	Separator extends ' '
		? ReadWordGroup<Sentence, Options>
		: Separator extends '-'
			? SplitAtWordSeparator<Sentence, Options, '_'>
			: SkipEmptyWord<Sentence>;

type ReadWordGroup<Sentence extends string, Options extends Required<WordsOptions>> = [
	Sentence extends Lowercase<string>
		// Check every possible boundary so the separator split is also valid with generic options.
		? HasOtherWordBoundary<Sentence> extends true
			? SplitWords<Sentence, Options>
			: SplitAtWordSeparator<Sentence, Options, Sentence extends `${string}-${string}` ? '-' : '_'>
		: SplitWords<Sentence, Options>,
][0];

/**
Checks for another possible boundary in a lowercase string. Check digits first so numbered keys can skip the separator checks.
*/
type HasOtherWordBoundary<Sentence extends string> = Sentence extends `${string}${DigitCharacter}${string}`
	? true
	: Sentence extends `${string}${Exclude<WordSeparators | AsciiPunctuationCharacter, '-' | '_'>}${string}` ? true : false;

type SplitWords<
	Sentence extends string,
	Options extends Required<WordsOptions>,
	LastCharacter extends string = '',
	// The current word excludes `LastCharacter`, so an acronym can end before it without splitting that character off again.
	WordPrefix extends string = '',
	// The words found so far are kept in `Result`, so the recursion is in tail position and a long sentence does not hit the recursion limit.
	Result extends string[] = [],
	Scanned extends unknown[] = [],
> = Scanned['length'] extends 250
	// Give the rest of the same word scan a fresh compiler recursion budget.
	? SplitWords<Sentence, Options, LastCharacter, WordPrefix, Result> & {}
	: Sentence extends `${infer FirstCharacter}${infer RemainingCharacters}`
		? FirstCharacter extends WordSeparators | (Options['splitOnPunctuation'] extends false ? never : AsciiPunctuationCharacter)
			// Skip word separator
			? SplitWords<RemainingCharacters, Options, '', '', [...Result, ...SkipEmptyWord<`${WordPrefix}${LastCharacter}`>], [...Scanned, unknown]>
			: LastCharacter extends ''
				// First character of word
				? SplitWords<RemainingCharacters, Options, FirstCharacter, '', Result, [...Scanned, unknown]>
				// Case change between numeric and non-numeric characters.
				: [IsDigit<LastCharacter>, IsDigit<FirstCharacter>] extends [false, true] | [true, false]
					? Options['splitOnNumbers'] extends true
						// Split on number: push word
						? SplitWords<RemainingCharacters, Options, FirstCharacter, '', [...Result, ...SkipEmptyWord<`${WordPrefix}${LastCharacter}`>], [...Scanned, unknown]>
						// No split on number: concat word
						: SplitWords<RemainingCharacters, Options, FirstCharacter, `${WordPrefix}${LastCharacter}`, Result, [...Scanned, unknown]>
					// No case change: concat word
					: [true, true] extends [IsDigit<LastCharacter>, IsDigit<FirstCharacter>]
						? SplitWords<RemainingCharacters, Options, FirstCharacter, `${WordPrefix}${LastCharacter}`, Result, [...Scanned, unknown]>
						// A capital begins a new word after a lowercase or caseless character.
						: [IsCapitalLetter<LastCharacter>, IsCapitalLetter<FirstCharacter>] extends [false, true]
							? SplitWords<RemainingCharacters, Options, FirstCharacter, '', [...Result, ...SkipEmptyWord<`${WordPrefix}${LastCharacter}`>], [...Scanned, unknown]>
							// A lowercase letter after a capital brings the previous capital into the new word. Punctuation and caseless characters after an acronym, as in `userID?`, do not split off its last capital.
							: [IsCapitalLetter<LastCharacter>, IsLowercaseLetter<FirstCharacter>] extends [true, true]
								? SplitWords<RemainingCharacters, Options, FirstCharacter, LastCharacter, [...Result, ...SkipEmptyWord<WordPrefix>], [...Scanned, unknown]>
								// No case change: concat word
								: SplitWords<RemainingCharacters, Options, FirstCharacter, `${WordPrefix}${LastCharacter}`, Result, [...Scanned, unknown]>
		: [...Result, ...SkipEmptyWord<`${WordPrefix}${LastCharacter}`>];

/**
Whether the given character is an ASCII decimal digit.
*/
type IsDigit<Character extends string> = Character extends DigitCharacter ? true : false;

/**
Whether the given character is a capital letter, which is what decides whether it begins a new word.

A character with no case at all, such as a Han character or an emoji, is its own lowercase form and so is not a capital. Uppercase and titlecase letters change under lowercasing in any script: `É`, `Ä`, and `ǅ` are capitals just as `A` is.
*/
type IsCapitalLetter<Character extends string> = Lowercase<Character> extends Character ? false : true;

/**
Whether the given character is a lowercase letter, which is what decides whether a preceding capital begins a new word.

Like {@link IsCapitalLetter}, a character with no case at all, such as punctuation, a Han character, or an emoji, is its own uppercase form and so is not a lowercase letter. Titlecase characters change under both conversions and belong with the capitals.
*/
type IsLowercaseLetter<Character extends string> = Lowercase<Character> extends Character
	? Uppercase<Character> extends Character ? false : true
	: false;

export {};
