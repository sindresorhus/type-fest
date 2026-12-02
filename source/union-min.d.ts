import type {NumericUnionExtremum} from './internal/integer-union-extremum.d.ts';
import type {UnionMax} from './union-max.d.ts'; // For `@link`

/**
Returns the minimum number in a union of numbers.

Use this to find the smallest of a fixed set of supported values, such as retry counts or concurrency limits.

Supports non-negative integer literals whose printed form has no exponent, plus both infinities. In a union without `NegativeInfinity`, only supported finite candidates take part in the comparison. If there are none, the result is `never`. A single known value is returned even if it is negative or fractional.

Brands are removed from the result. Numeric enum members produce plain numeric literals; enum members with unknown values produce `number`. Returns `number`, `any`, or `never` when given those types.

@example
```
import type {UnionMin} from 'type-fest';

const retryCounts = [1, 2, 5] as const;
type MinimumRetries = UnionMin<typeof retryCounts[number]>;
//=> 1

const minimumRetries: MinimumRetries = 1;
```

@example
```
import type {PositiveInfinity, UnionMin} from 'type-fest';

type MinimumLimit = UnionMin<1 | 5 | PositiveInfinity>;
//=> 1
```

The implementation counts through small values first, then compares decimal widths and digits. `NegativeInfinity`, non-literal inputs, and a single known value are handled before counting. A losing `PositiveInfinity` never matches the counter, so it needs no special handling.

@see {@link UnionMax} - For the maximum value.
@see https://github.com/sindresorhus/type-fest/issues/676
@category Numeric
*/
export type UnionMin<NumberUnion extends number> = NumericUnionExtremum<NumberUnion, 'minimum'>;

export {};
