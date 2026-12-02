import type {HasKeysWithReadonly} from './internal/keys-with-modifier.d.ts';

/**
Returns a boolean for whether the given type has any writable fields.

This is useful when you want to create an API whose behavior depends on the presence or absence of writable fields.

Returns `true` if any union member has a writable field. Returns `true` for `any` and `false` for `never`; `unknown` is not accepted.

@example
```
import type {HasWritableKeys, WritableKeysOf} from 'type-fest';

type UpdateService<Entity extends object> = {
	removeField: HasWritableKeys<Entity> extends true
		? (field: WritableKeysOf<Entity>) => Promise<void>
		: never;
};
```

@category Utilities
*/
export type HasWritableKeys<BaseType extends object> = HasKeysWithReadonly<BaseType, false>;

export {};
