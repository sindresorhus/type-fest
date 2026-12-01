import type {TupleExtremum} from './internal/tuple-extremum.d.ts';
import type {GreaterThan} from './greater-than.d.ts'; // For `@link`
import type {NegativeInfinity} from './numeric.d.ts'; // For `@link`
import type {UnwrapBrandedPrimitive} from './unwrap-branded-primitive.d.ts'; // For `@link`
import type {TupleMin} from './tuple-min.d.ts'; // For `@link`
import type {UnionMax} from './union-max.d.ts'; // For `@link`

/**
Returns the maximum number in a tuple of numbers.

Use this to infer the largest configured limit or the return type of a function that wraps `Math.max()`.

Supports readonly tuples, negative numbers, decimals, and infinities. Brands are removed from the result, like {@link UnionMax} does. Numeric enum members are preserved; equal values keep the first element's type. Brands follow the limitations of {@link UnwrapBrandedPrimitive}. Comparisons between numbers printed in exponential notation are unsupported when {@link GreaterThan} cannot decide the result.

Distributes over tuple unions and unions within elements, returning all possible maxima.

Returns {@link NegativeInfinity} for an empty tuple, like `Math.max()`. Returns `number` for arrays with unknown length (including unbounded rest elements) and for a tuple containing a non-literal `number`, like {@link UnionMax}. Returns `any` for `any` or a tuple containing `any`, and `never` for `never`. A `never` element gives `never`, unless a non-literal `number` element makes the result `number`. Tuple union members that give `never` do not add to the result. Optional elements and non-number elements, including `bigint` and `unknown`, are not accepted.

@example
```
import type {TupleMax} from 'type-fest';

const concurrencyLimits = [2, 4, 8] as const;
type MaximumConcurrency = TupleMax<typeof concurrencyLimits>;
//=> 8

type MaximumOffset = TupleMax<[-10, -2, -5]>;
//=> -2

type MaximumScale = TupleMax<[1.25, 1.5, 1.05]>;
//=> 1.5

type PossibleMaximum = TupleMax<[1 | 4, 3]>;
//=> 3 | 4
```

The implementation compares each element with the current maximum, without counting up to the values.

@see {@link TupleMin}
@category Array
@category Numeric
*/
export type TupleMax<Tuple extends readonly number[]> = TupleExtremum<Tuple, 'maximum'>;

export {};
