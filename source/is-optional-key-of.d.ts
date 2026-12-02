import type {KeysOfUnion} from './keys-of-union.d.ts';
import type {IsKeyOfWithOptionality} from './internal/object.d.ts';

/**
Returns a boolean for whether the given key is an optional key of type.

This is useful when writing utility types or schema validators that need to differentiate `optional` keys.

Distributes over object and key unions, returning `boolean` when results differ. Returns `false` when either input is `never`.

An `any` object is read like `Record<PropertyKey, any>`, as TypeScript reads it, so a literal key is optional, while a `string`, `number`, or `symbol` key is not. An `any` key returns `boolean`. `unknown` is not accepted.

Note: A literal key of an index signature is reported as optional, because the index signature does not require it, so `IsOptionalKeyOf<Record<string, T>, 'a'>` is `true`. The `string` key itself is reported as required.

@example
```
import type {IsOptionalKeyOf} from 'type-fest';

type User = {
	name: string;
	surname: string;

	luckyNumber?: number;
};

type Admin = {
	name: string;
	surname?: string;
};

type T1 = IsOptionalKeyOf<User, 'luckyNumber'>;
//=> true

type T2 = IsOptionalKeyOf<User, 'name'>;
//=> false

type T3 = IsOptionalKeyOf<User, 'name' | 'luckyNumber'>;
//=> boolean

type T4 = IsOptionalKeyOf<User | Admin, 'name'>;
//=> false

type T5 = IsOptionalKeyOf<User | Admin, 'surname'>;
//=> boolean
```

@category Type Guard
@category Utilities
*/
export type IsOptionalKeyOf<Type extends object, Key extends KeysOfUnion<Type>> = IsKeyOfWithOptionality<Type, Key, true>;

export {};
