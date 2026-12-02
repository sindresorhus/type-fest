import type {NumericUnionExtremum} from './internal/integer-union-extremum.d.ts';
import type {UnionMin} from './union-min.d.ts'; // For `@link`

/**
Returns the maximum number in a union of numbers.

Use this to find the largest of a fixed set of supported values, such as retry counts or concurrency limits.

Supports non-negative integer literals and both infinities. For a union without `PositiveInfinity`, a finite negative number, a fraction, or a number that TypeScript prints in exponential notation gives `never`. A single known value is returned even if it is in one of these forms.

Brands are removed from the result. Numeric enum members produce plain numeric literals; enum members with unknown values produce `number`. Returns `number`, `any`, or `never` when given those types.

@example
```
import type {UnionMax} from 'type-fest';

const retryCounts = [0, 2, 5] as const;
type MaximumRetries = UnionMax<typeof retryCounts[number]>;
//=> 5

const maximumRetries: MaximumRetries = 5;
```

@example
```
import type {PositiveInfinity, UnionMax} from 'type-fest';

type Unlimited = UnionMax<1 | 5 | PositiveInfinity>;
//=> Infinity
```

The implementation compares the number of decimal digits first, then compares digits from left to right. Infinities are handled before comparing the finite values.

@see {@link UnionMin} - For the minimum value.
@see https://github.com/sindresorhus/type-fest/issues/676
@category Numeric
*/
export type UnionMax<NumberUnion extends number> = NumericUnionExtremum<NumberUnion, 'maximum'>;

export {};
