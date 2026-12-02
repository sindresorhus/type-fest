import type {Negate} from './negate.d.ts';
import type {Sum} from './sum.d.ts';

/**
Returns the difference between two numbers.

Note:
- The result is exact while A and B are within `Number.MAX_SAFE_INTEGER`. A larger number is already rounded, so the result can then be `number` or a literal that differs from what JavaScript computes.
- A or B must be written without a decimal point or exponent. Such a value resolves to `never` rather than a silently truncated whole number. A union that mixes both kinds is not caught.

@example
```
import type {Subtract, PositiveInfinity} from 'type-fest';

type A = Subtract<333, 222>;
//=> 111

type B = Subtract<111, -222>;
//=> 333

type C = Subtract<-111, 222>;
//=> -333

type D = Subtract<18, 96>;
//=> -78

type E = Subtract<PositiveInfinity, 9999>;
//=> Infinity

type F = Subtract<PositiveInfinity, PositiveInfinity>;
//=> number

type G = Subtract<1_000_000, 1>;
//=> 999999
```

@category Numeric
*/
// Subtract by adding the right operand with its sign reversed. Sum handles zero and infinities before comparing the magnitudes.
export type Subtract<A extends number, B extends number> = Sum<A, Negate<B>>;

export {};
