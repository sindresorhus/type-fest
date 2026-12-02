import type {LiteralPredicateInput} from './internal/literal.d.ts';

/**
Returns a boolean for whether the given type is a `true` or `false` [literal type](https://www.typescriptlang.org/docs/handbook/2/everyday-types.html#literal-types).

Returns `false` for `any`, `never`, and `unknown`. Unions are normalized before classification; mixed results return `boolean`.

@example
```
import type {IsBooleanLiteral} from 'type-fest';

type A = IsBooleanLiteral<true>;
//=> true

type B = IsBooleanLiteral<false>;
//=> true

type C = IsBooleanLiteral<boolean>;
//=> false

type D = IsBooleanLiteral<true | false>;
//=> false
```

@category Type Guard
@category Utilities
*/
export type IsBooleanLiteral<T> = _IsBooleanLiteral<LiteralPredicateInput<T>>;

export type _IsBooleanLiteral<T> = boolean extends T
	? false
	: T extends boolean
		? true
		: false;

export {};
