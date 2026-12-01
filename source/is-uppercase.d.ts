import type {IsStringCased} from './internal/is-string-cased.d.ts';

/**
Returns a boolean for whether the given string literal is uppercase.

Checks union members separately; mixed results return `boolean`. Returns `boolean` for `any` and `false` for `never`. Only string inputs are accepted.

@example
```
import type {IsUppercase} from 'type-fest';

type A = IsUppercase<'ABC'>;
//=> true

type B = IsUppercase<'Abc'>;
//=> false

type C = IsUppercase<string>;
//=> boolean
```
*/
export type IsUppercase<S extends string> = IsStringCased<S, 'uppercase'>;

export {};
