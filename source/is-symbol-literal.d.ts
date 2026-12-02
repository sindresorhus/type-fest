import type {LiteralPredicateInput} from './internal/literal.d.ts';

/**
Returns a boolean for whether the given type is a `symbol` [literal type](https://www.typescriptlang.org/docs/handbook/2/everyday-types.html#literal-types).

Returns `false` for `any`, `never`, and `unknown`. Unions are normalized before classification; mixed results return `boolean`.

@example
```
import type {IsSymbolLiteral} from 'type-fest';

declare const symbolLiteral1: unique symbol;
declare const symbolLiteral2: unique symbol;

type A = IsSymbolLiteral<typeof symbolLiteral1>;
//=> true

type B = IsSymbolLiteral<symbol>;
//=> false

type C = IsSymbolLiteral<typeof symbolLiteral1 | typeof symbolLiteral2>;
//=> true
```

@category Type Guard
@category Utilities
*/
export type IsSymbolLiteral<T> = _IsSymbolLiteral<LiteralPredicateInput<T>>;

export type _IsSymbolLiteral<T> = T extends symbol
	? symbol extends T
		? false
		: true
	: false;

export {};
