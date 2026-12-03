import type {ArrayWithoutMetadata} from './internal/array.d.ts';
import type {OptionalTupleElementFromEnd} from './internal/optional-tuple-element.d.ts';
import type {Subtract} from './subtract.d.ts';
import type {IfNotAnyOrNever} from './internal/type.d.ts';
import type {_SplitOnRestElement} from './split-on-rest-element.d.ts';
import type {UnknownArray} from './unknown-array.d.ts';

/**
Extract the type of the last element of an array.

Use-case: Defining the return type of functions that extract the last element of an array, for example [`lodash.last`](https://lodash.com/docs/4.17.15#last).

@example
```
import type {LastArrayElement} from 'type-fest';

declare function lastOf<const V extends readonly any[]>(array: V): LastArrayElement<V>;

const last1 = lastOf(['foo', 'bar']);
//=> 'bar'

const last2 = lastOf([true, false, 'baz', 10]);
//=> 10
```

Note: When the array ends with an optional or rest element, the last element's position becomes ambiguous. In such cases, the result is a union of the types of all elements that could potentially be the last element of the array.

@example
```
import type {LastArrayElement} from 'type-fest';

type A = LastArrayElement<[string, number?, bigint?]>;
//=> bigint | number | string

type B = LastArrayElement<[string, number, bigint?, ...boolean[]]>;
//=> boolean | bigint | number
```

Note: If an empty array is a valid value for the array type, the result includes an `undefined`. This aligns with the runtime behavior of `[].at(-1)`.

@example
```
import type {LastArrayElement} from 'type-fest';

type A = LastArrayElement<[]>;
//=> undefined

// `[]` is assignable to `string[]`
type B = LastArrayElement<string[]>;
//=> string | undefined

// `[]` is assignable to `[string?, number?]`
type C = LastArrayElement<[string?, number?]>;
//=> number | string | undefined

// `[]` is assignable to `[string?, number?, ...bigint[]]`
type D = LastArrayElement<[string?, number?, ...bigint[]]>;
//=> bigint | number | string | undefined
```

@category Array
@category Template literal
*/
export type LastArrayElement<TArray extends UnknownArray> =
	IfNotAnyOrNever<TArray, {
		ifNot: TArray extends UnknownArray // For distributing `TArray`
			? LastTupleElement<ArrayWithoutMetadata<TArray>>
			: never;
	}>;

type LastTupleElement<TArray extends UnknownArray> = number extends TArray['length']
	? LastArrayElementWithRest<TArray>
	// A fixed-length tuple can be read directly from the end. A length refinement on an ordinary array has no tuple keys, so it still needs the array fallback.
	: '0' extends keyof TArray
		? BeforeRestLastElement<TArray>
		: LastArrayElementBySplitting<TArray>;

type LastArrayElementWithRest<TArray extends UnknownArray> =
	TArray extends readonly [...infer Prefix, infer Last]
		// Read a guaranteed last element directly if inference preserved the tuple's shape, including any refinements.
		? [...Prefix, Last] extends TArray
			? Last
			: LastArrayElementBySplitting<TArray>
		: LastArrayElementBySplitting<TArray>;

type LastArrayElementBySplitting<TArray extends UnknownArray> =
	_SplitOnRestElement<TArray, {preserveOptionalModifier: true}> extends readonly [infer BeforeRest extends UnknownArray, infer Rest extends UnknownArray, infer AfterRest extends UnknownArray]
		? AfterRest extends readonly [...any, infer Last] // Note there are no optional elements in `AfterRest`.
			? Last // If there's a `Last` in `AfterRest`, then that's the result.
			: Rest[number] | BeforeRestLastElement<BeforeRest> // Otherwise, the result is union of the `Rest` element and the last element in `BeforeRest`.
		: never;

type BeforeRestLastElement<BeforeRest extends UnknownArray, Accumulator = never> =
	BeforeRest extends readonly []
		? Accumulator | undefined
		// Compare lengths so optional metadata does not make required tuple elements look optional.
		: BeforeRest['length'] extends Required<BeforeRest>['length']
			? BeforeRest[Subtract<BeforeRest['length'], 1>] | Accumulator
			: [...BeforeRest] extends BeforeRest
				? OptionalTupleElementFromEnd<BeforeRest, -1> | Accumulator
				: BeforeRest extends readonly [...infer Rest, (infer Last)?]
					? BeforeRestLastElement<
						Rest,
						// Optional inference preserves explicitly declared `undefined`.
						Last | Accumulator
					>
					: never;

export {};
