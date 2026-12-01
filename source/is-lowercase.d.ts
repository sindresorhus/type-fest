import type {IsStringCased} from './internal/is-string-cased.d.ts';

/**
Returns a boolean for whether the given string literal is lowercase.

Checks union members separately; mixed results return `boolean`. Returns `boolean` for `any` and `false` for `never`. Only string inputs are accepted.

@example
```
import type {IsLowercase} from 'type-fest';

type A = IsLowercase<'abc'>;
//=> true

type B = IsLowercase<'Abc'>;
//=> false

type C = IsLowercase<string>;
//=> boolean
```
*/
export type IsLowercase<S extends string> = IsStringCased<S, 'lowercase'>;

export {};
