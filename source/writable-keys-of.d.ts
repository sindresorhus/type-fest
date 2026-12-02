import type {KeysWithModifier} from './internal/keys-with-modifier.d.ts';
import type {PickWritable} from './pick-writable.d.ts'; // For `@link`

/**
Extract all writable keys from the given type.

Use {@link PickWritable} to create a type that contains the writable properties only.

@example
```
import type {WritableKeysOf} from 'type-fest';

type User = {
	name: string;
	surname: string;

	readonly id: number;
};

type UserWritableKeys = WritableKeysOf<User>;
//=> 'name' | 'surname'
```

Known limitations:
- An index signature that is not `readonly` is reported as a writable key, so `WritableKeysOf<Record<string, unknown>>` is `string`, even though no particular property has to be present.
- A union reports the keys of each of its members, so the result can name a key that is not a key of the union itself. `keyof` of a union is the intersection of its members' keys, so `WritableKeysOf<{a?: string} | {b?: number}>` is `'a' | 'b'` while `keyof` of the same union is `never`. Read one member at a time if you need a key that is valid for the whole union.

@category Utilities
*/
export type WritableKeysOf<Type extends object> = KeysWithModifier<Type, 'writable'>;

export {};
