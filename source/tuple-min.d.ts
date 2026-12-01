import type {TupleExtremum} from './internal/tuple-extremum.d.ts';
import type {LessThan} from './less-than.d.ts'; // For `@link`
import type {PositiveInfinity} from './numeric.d.ts'; // For `@link`
import type {UnwrapBrandedPrimitive} from './unwrap-branded-primitive.d.ts'; // For `@link`
import type {TupleMax} from './tuple-max.d.ts'; // For `@link`
import type {UnionMin} from './union-min.d.ts'; // For `@link`

/**
Returns the minimum number in a tuple of numbers.

Use this to infer the smallest configured limit or the return type of a function that wraps `Math.min()`.

Supports readonly tuples, negative numbers, decimals, and infinities. Brands are removed from the result, like {@link UnionMin} does. Numeric enum members are preserved; equal values keep the first element's type. Brands follow the limitations of {@link UnwrapBrandedPrimitive}. Comparisons between numbers printed in exponential notation are unsupported when {@link LessThan} cannot decide the result.

Distributes over tuple unions and unions within elements, returning all possible minima.

Returns {@link PositiveInfinity} for an empty tuple, like `Math.min()`. Returns `number` for arrays with unknown length (including unbounded rest elements) and for a tuple containing a non-literal `number`, like {@link UnionMin}. Returns `any` for `any` or a tuple containing `any`, and `never` for `never`. A `never` element gives `never`, unless a non-literal `number` element makes the result `number`. Tuple union members that give `never` do not add to the result. Optional elements and non-number elements, including `bigint` and `unknown`, are not accepted.

@example
```
import type {TupleMin} from 'type-fest';

const retryDelays = [100, 250, 500] as const;
type MinimumRetryDelay = TupleMin<typeof retryDelays>;
//=> 100

type MinimumOffset = TupleMin<[-10, -2, -5]>;
//=> -10

type MinimumScale = TupleMin<[1.25, 1.5, 1.05]>;
//=> 1.05

type PossibleMinimum = TupleMin<[1 | 4, 3]>;
//=> 1 | 3
```

The implementation compares each element with the current minimum, without counting up to the values.

@see {@link TupleMax}
@category Array
@category Numeric
*/
export type TupleMin<Tuple extends readonly number[]> = TupleExtremum<Tuple, 'minimum'>;

export {};
