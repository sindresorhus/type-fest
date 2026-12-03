import type {_UnwrapIfBranded} from './unwrap-branded-primitive.d.ts';
import type {Absolute} from './absolute.d.ts';
import type {ArrayValues} from './array-values.d.ts';
import type {ArrayWithoutMetadata, DropLeadingElementsFromFixedArray, IsFixedArrayWithoutIndexSignature, MaxLength} from './internal/array.d.ts';
import type {IsNever} from './is-never.d.ts';
import type {OptionalTupleElementFromEnd} from './internal/optional-tuple-element.d.ts';
import type {IfNotAnyOrNever} from './internal/type.d.ts';
import type {LessThan} from './less-than.d.ts';
import type {IsNegative} from './numeric.d.ts';
import type {_SplitOnRestElement} from './split-on-rest-element.d.ts';
import type {Subtract} from './subtract.d.ts';
import type {Sum} from './sum.d.ts';
import type {TupleOf} from './tuple-of.d.ts';
import type {UnknownArray} from './unknown-array.d.ts';

/**
Get the type of the element at the given index of an array, like [`Array#at()`](https://developer.mozilla.org/en-US/docs/Web/JavaScript/Reference/Global_Objects/Array/at).

A negative index counts back from the end. If the array has optional elements or a rest element, the result is a union of every element the index can reach, and it includes `undefined` if the index can be out of bounds.

Use-case: Get the type of the last element of a tuple, or of the value returned by `array.at(index)`.

@example
```
import type {ArrayAt} from 'type-fest';

// Positive index
type A = ArrayAt<['a', 'b', 'c', 'd'], 1>;
//=> 'b'

// Negative index
type B = ArrayAt<['a', 'b', 'c', 'd'], -4>;
//=> 'a'

// Positive index with optional elements
type C = ArrayAt<['a', 'b', 'c'?, 'd'?], 3>;
//=> 'd' | undefined

// Negative index with optional elements
type D = ArrayAt<['a', 'b', 'c'?, 'd'?], -2>;
//=> 'a' | 'b' | 'c'

// Positive index with rest element and optional elements
type E = ArrayAt<['a', 'b', 'c'?, ...number[]], 3>;
//=> number | undefined

// Negative index with rest element and optional elements
type F = ArrayAt<['a', 'b', 'c'?, ...number[]], -1>;
//=> 'b' | 'c' | number

// Positive index with rest element in middle
type G = ArrayAt<['a', 'b', 'c', ...number[], 'd', 'e'], 4>;
//=> number | 'd' | 'e'

// Negative index with rest element in middle
type H = ArrayAt<['a', 'b', ...number[], 'c', 'd', 'e'], -5>;
//=> 'a' | 'b' | number

// Out-of-bounds positive index
type I = ArrayAt<['a', 'b'], 5>;
//=> undefined

// Out-of-bounds negative index
type J = ArrayAt<['a', 'b'], -3>;
//=> undefined
```

Note: A non-integer index is not supported, even though `Array#at()` truncates it.

@category Array
*/
export type ArrayAt<TArray extends UnknownArray, Index extends number> =
	ArrayAtImplementation<TArray, _UnwrapIfBranded<Index>>;

// Normalize the index once before its printed value or tuple position is checked.
type ArrayAtImplementation<TArray extends UnknownArray, Index extends number> = IfNotAnyOrNever<TArray, {
	ifNot: TArray extends unknown // For distributing `TArray`
		? Index extends unknown // For distributing `Index`
			// Numeric enum members accept `number` too, so compare their printed values to recognize constant indices.
			? `${number}` extends `${Index}`
				? ArrayValues<TArray> | undefined
				// `at()` clamps array-like lengths to `Number.MAX_SAFE_INTEGER`, so larger offsets are always out of bounds.
				: LessThan<9_007_199_254_740_991, Absolute<Index>> extends true
					? undefined
					: IsNegative<Index> extends true
						// A last-position read already takes one step and can infer a generic suffix.
						? Index extends -1
							? ArrayAtNegativeIndex<ArrayWithoutMetadata<TArray>, Index>
							: ArrayAtFromEnd<ArrayWithoutMetadata<TArray>, Index>
						: ArrayAtPositiveIndex<ArrayWithoutMetadata<TArray>, Index>
			: never // Should never happen
		: never; // Should never happen
}>;

type ArrayAtPositiveIndex<TArray extends UnknownArray, Index extends number> =
	// A tuple's declared position already has the exact element type, including an optional element's `undefined`, without walking the other elements.
	`${Index}` extends keyof TArray
		? TArray[Index]
		: number extends keyof TArray
			// Every position before the rest element is declared, so the index is at or after the rest element here.
			? _SplitOnRestElement<TArray, {preserveOptionalModifier: true}> extends readonly [
				infer BeforeRest extends UnknownArray,
				infer Rest extends UnknownArray,
				infer AfterRest extends UnknownArray,
			]
				? Subtract<Index, Required<BeforeRest>['length']> extends infer IndexAfterBeforeRest extends number
					? Rest[number] | ArrayAtAfterPrefix<AfterRest, IndexAfterBeforeRest, Rest[number]>
					: never // Should never happen
				: never // Should never happen
			: ArrayAtRequiredTuplePosition<TArray, Index>; // Without a number index signature, only declared positions can match.

type ArrayAtAfterPrefix<Suffix extends UnknownArray, Index extends number, RestValue> = IsNever<RestValue> extends true
	? ArrayAtRequiredTuplePosition<Suffix, Index>
	// The rest element can shift the index to any position in the suffix up to `Index`.
	: LessThan<Index, Suffix['length']> extends true
		? Suffix[keyof Suffix & keyof TupleOf<Sum<Index, 1>> & `${number}`]
		// The index can also be past the last element. Checking this first avoids building a long tuple of positions.
		: Suffix[number] | undefined;

/**
Reads fixed tuples directly and skips required suffix positions in variadic tuples when inference preserves their shape.

The result is wrapped so the fallback starts with its own recursion budget.
*/
type ArrayAtFromEnd<TArray extends UnknownArray, Index extends number> = [
	TArray extends readonly [...infer Prefix, infer Last]
		// Inference exposes a rest element even when the original tuple's length is generic.
		? number extends Prefix['length']
			? LessThan<Index, -25> extends true
				// Skip a full group before entering the helper so a short suffix uses the original walk's full recursion budget.
				? [TArray, [...Prefix, Last], `${Index}`] extends [readonly [...infer Rest, ...VariadicSuffixChunk], TArray, `${bigint}`]
					? ArrayAtVariadicFromEnd<Rest, Sum<Index, 25>>
					: ArrayAtNegativeIndex<TArray, Index>
				: ArrayAtNegativeIndex<TArray, Index>
			: [[...Prefix, Last], `${Index}`] extends [TArray, `${bigint}`]
				? ArrayAtRequiredTuplePosition<TArray, Sum<TArray['length'], Index>>
				: ArrayAtNegativeIndex<TArray, Index>
		: ArrayAtNegativeIndex<TArray, Index>,
][0];

type VariadicSuffixChunk = TupleOf<25>;

type ArrayAtVariadicFromEnd<TArray extends UnknownArray, Index extends number> =
	// Skip a group only when every position in it is closer to the end than the requested index.
	LessThan<Index, -25> extends true
		? TArray extends readonly [...infer Rest, ...VariadicSuffixChunk]
			? ArrayAtVariadicFromEnd<Rest, Sum<Index, 25>>
			: ArrayAtNegativeIndex<TArray, Index>
		: ArrayAtNegativeIndex<TArray, Index>;

type ArrayAtRequiredTuplePosition<TArray extends UnknownArray, Position extends number> =
	`${Position}` extends keyof TArray
		? TArray[Position]
		// A number index signature would also match positions beyond the end of a tuple.
		: number extends keyof TArray
			? undefined
			// Read a declared numeric key only when it is inside the array's bounds.
			: [Position, IsNegative<Position>, LessThan<Position, MaxLength<TArray>>] extends [keyof TArray, false, true]
				? TArray[Position]
				: undefined;

/**
The examples below show the reasoning one element at a time. For a literal index, the implementation can take shortcuts with the same result: `ArrayAtBeforeRest` reads a far offset into a required prefix before a rest element, and `OptionalTupleElementFromEnd` reads an optional tail when a copy of the tuple keeps its shape. Other cases use the step-by-step walk.

Fallback recursion order for `ArrayAtNegativeIndex<['a', 'b', 'c', ...number[], 'd', 'e'], -5>`:

1. `ArrayAtNegativeIndex<['a', 'b', 'c', ...number[], 'd', 'e'], -5, 0, never>` // No match, increment `Index`.
2. `ArrayAtNegativeIndex<['a', 'b', 'c', ...number[], 'd'], -4, 0, never>` // No match, increment `Index`.
3. `ArrayAtNegativeIndex<['a', 'b', 'c', ...number[]], -3, 0, never>` // Found rest element, set `Index` to `-1`, `Left` to `Sum<Index, 1>` (i.e., `-2`), add rest element to result.
4. `ArrayAtNegativeIndex<['a', 'b', 'c'], -1, -2, number>` // Match found, `Left` not yet `0`, increment `Left`, add current element to result.
5. `ArrayAtNegativeIndex<['a', 'b'], -1, -1, 'c' | number>` // Match found, `Left` not yet `0`, increment `Left`, add current element to result.
6. `ArrayAtNegativeIndex<['a'], -1, 0, 'b' | 'c' | number>` // Match found, `Left` is `0`, add current element to result and return result.

Result: `'a' | 'b' | 'c' | number`

---

Fallback recursion order for `ArrayAtNegativeIndex<['a', 'b', 'c'?, ...number[]], -1>`:

1. `ArrayAtNegativeIndex<['a', 'b', 'c'?, ...number[]], -1, 0, never>` // Found rest element, set `Index` to `-1`, `Left` to `Sum<Index, 1>` (i.e., `0`), add rest element to result.
2. `ArrayAtNegativeIndex<['a', 'b', 'c'?], -1, 0, number>` // Match found, current element is optional, add it to result without changing anything else.
3. `ArrayAtNegativeIndex<['a', 'b'], -1, 0, number | 'c'>` // Match found, current element is not optional, add it to result and return result.

Result: `'b' | 'c' | number`

---

Fallback recursion order for `ArrayAtNegativeIndex<['a', 'b', 'c', 'd'?, 'e'?], -3>`:

1. `ArrayAtNegativeIndex<['a', 'b', 'c', 'd'?, 'e'?], -3, 0, never>` // No match, current element is optional, increment `Index` & decrement `Left`.
2. `ArrayAtNegativeIndex<['a', 'b', 'c', 'd'?], -2, -1, never>` // No match, current element is optional, increment `Index` & decrement `Left`.
3. `ArrayAtNegativeIndex<['a', 'b', 'c'], -1, -2, never>` // Match found, current element is not optional, `Left` is not `0`, increment `Left`, add current element to result.
4. `ArrayAtNegativeIndex<['a', 'b'], -1, -1, 'c'>` // Match found, current element is not optional, `Left` is not `0`, increment `Left`, add current element to result.
5. `ArrayAtNegativeIndex<['a'], -1, 0, 'b' | 'c'>` // Match found, current element is not optional, `Left` is `0`, add current element to result and return result.

Result: `'a' | 'b' | 'c'`
*/
type ArrayAtNegativeIndex<TArray extends UnknownArray, Index extends number, Left extends number = 0, Result = never> =
	TArray extends readonly []
		? Result | undefined // If the array is exhausted, return `Result` with `undefined`.
		: number extends TArray['length']
			// Enters this branch, if `TArray` contains a rest element.
			? TArray extends readonly [...infer Rest, infer L]
				? Index extends -1
					? L // If an element after the rest element matches, return it.
					: ArrayAtNegativeIndex<Rest, Sum<Index, 1>, Left, Result>
				// Enters this branch, if `TArray` contains no elements after the rest element. Split once to get both the fixed prefix and the rest value.
				: _SplitOnRestElement<TArray, {preserveOptionalModifier: true}> extends [infer TWithoutRest extends UnknownArray, infer Rest extends UnknownArray, unknown]
					// Remove the rest element and recurse further with the elements before the rest element,
					// Set `Index` to `-1` & `Left` to `Sum<Index, 1>`, so that elements keep getting matched until `Left` reaches `0`.
					? Rest[number] | ArrayAtBeforeRest<TWithoutRest, Index, Result, Rest[number]>
					: never // Should never happen
			// A fixed-length array without a number index signature has declared positions but cannot be spread as a tuple.
			: IsFixedArrayWithoutIndexSignature<TArray> extends true
				? ArrayAtRequiredTuplePosition<TArray, Sum<TArray['length'], Index>> | Result
				// Enters this branch, if `TArray` contains no rest element.
				: TArray extends readonly [...infer Rest, (infer Last)?]
					? TArray extends readonly [...unknown[], unknown] // If `Last` is not optional
						? Index extends -1
							? Left extends 0
								? Last | Result // If there's a match, and `Left` is `0`, return `Result` with `Last`.
								: ArrayAtNegativeIndex<Rest, Index, Sum<Left, 1>, Last | Result> // If there's a match, and `Left` is not `0`, increment `Left` and add `Last` to `Result`.
							: ArrayAtNegativeIndex<Rest, Sum<Index, 1>, Left, Result> // If `Last` is not optional, just increment `Index`.
						// Collect the reachable range from the possible tuple lengths.
						: [[...TArray], `${Index}`] extends [TArray, `${bigint}`]
							? Result | OptionalTupleElementFromEnd<TArray, Index, Sum<Index, Left>>
							: Index extends -1
								? ArrayAtNegativeIndex<Rest, Index, Left, Last | Result> // If `Last` is optional, just add it to `Result` without changing anything else.
								: ArrayAtNegativeIndex<Rest, Sum<Index, 1>, Subtract<Left, 1>, Result> // If `Last` is optional, increment `Index` and decrement `Left`.
					: never; // Should never happen

/**
When the offset reaches far into a required prefix, collect its possible positions in one slice.
*/
type ArrayAtBeforeRest<Prefix extends UnknownArray, Index extends number, Result, RestValue> =
	IsNever<RestValue> extends true
		? Result | ArrayAtFromEnd<Prefix, Index>
		: [LessThan<Index, -25>, `${Index}`, Prefix] extends [true, `${bigint}`, Required<Prefix>]
			? Sum<Prefix['length'], Index> extends infer Start extends number
				? Result | (IsNegative<Start> extends true ? Prefix[number] | undefined : DropLeadingElementsFromFixedArray<Prefix, Start, []>[number])
				: never
			: ArrayAtNegativeIndex<Prefix, -1, Sum<Index, 1>, Result>;

export {};
