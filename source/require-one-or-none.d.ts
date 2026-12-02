import type {KeysOfUnion} from './keys-of-union.d.ts';
import type {RequireKeys} from './internal/require-keys.d.ts';

/**
Create a type that requires exactly one of the given keys or none of the given keys, while keeping the remaining keys as is.

@example
```
import type {RequireOneOrNone} from 'type-fest';

type Responder = RequireOneOrNone<{
	text: () => string;
	json: () => string;
	secure: boolean;
}, 'text' | 'json'>;

const responder1: Responder = {
	secure: true,
};

const responder2: Responder = {
	text: () => '{"message": "hi"}',
	secure: true,
};

const responder3: Responder = {
	json: () => '{"message": "ok"}',
	secure: true,
};
```

@category Object
*/
export type RequireOneOrNone<ObjectType, KeysType extends KeysOfUnion<ObjectType> = KeysOfUnion<ObjectType>> =
	RequireKeys<ObjectType, KeysType, 'one-or-none'>;

export {};
