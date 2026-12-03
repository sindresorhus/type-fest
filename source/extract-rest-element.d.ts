import type {SplitOnRestElement} from './split-on-rest-element.d.ts'; // For `@link`
import type {ArrayWithoutMetadata} from './internal/array.d.ts';
import type {IfNotAnyOrNever} from './internal/type.d.ts';
import type {TupleOf} from './tuple-of.d.ts';
import type {UnknownArray} from './unknown-array.d.ts';
import type {ExcludeRestElement} from './exclude-rest-element.d.ts'; // For `@link`

/**
Extract the [`rest`](https://www.typescriptlang.org/docs/handbook/2/objects.html#tuple-types) element type from an array.

@example
```
import type {ExtractRestElement} from 'type-fest';

type T1 = ExtractRestElement<[number, ...string[], string, 'foo']>;
//=> string

type T2 = ExtractRestElement<[...boolean[], string]>;
//=> boolean

type T3 = ExtractRestElement<[...Array<'foo'>, true]>;
//=> 'foo'

type T4 = ExtractRestElement<[number, string]>;
//=> never
```

@see {@link ExcludeRestElement}
@see {@link SplitOnRestElement}
@category Array
*/
export type ExtractRestElement<Array_ extends UnknownArray> = IfNotAnyOrNever<Array_, {
	ifNot: Array_ extends unknown ? ExtractRestElementImplementation<ArrayWithoutMetadata<Array_>> : never;
}>;

// Peel this many declared positions at once when a fixed side is wide enough.
type FixedChunk = TupleOf<50>;

/**
Peel fixed positions without building the unused tuple parts or their optional and readonly modifiers.
*/
type ExtractRestElementImplementation<Array_ extends UnknownArray> = Array_ extends unknown // For distributing `Array_`
	// A fixed-length copy has no rest element to find. Copying first keeps ordinary array length refinements on the traversal path.
	? number extends [...Array_]['length']
		? '0' extends keyof Array_
			// Positions after the rest element cannot count towards a prefix chunk.
			? ['49', Array_] extends [keyof Array_, readonly [...Partial<FixedChunk>, ...infer Rest]]
				? ExtractRestElementImplementation<Rest>
				// Skip required positions without constructing the discarded prefix.
				: Array_ extends readonly [unknown, unknown, unknown, unknown, unknown, ...infer Rest]
					? ExtractRestElementImplementation<Rest>
					: Array_ extends readonly [unknown?, ...infer Rest]
						? ExtractRestElementImplementation<Rest>
						: never // Should never happen, since the first fixed element can always be matched.
			: Array_ extends readonly [...infer Rest, ...FixedChunk]
				? ExtractRestElementImplementation<Rest>
				: Array_ extends readonly [...infer Rest, unknown, unknown, unknown, unknown, unknown]
					? ExtractRestElementImplementation<Rest>
					: Array_ extends readonly [...infer Rest, unknown]
						? ExtractRestElementImplementation<Rest>
						: Array_[number]
		: never
	: never;

export {};
