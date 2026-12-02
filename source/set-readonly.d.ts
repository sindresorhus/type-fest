import type {SetKeyModifier} from './internal/set-key-modifier.d.ts';
import type {KeysOfUnion} from './keys-of-union.d.ts';

/**
Create a type that makes the given keys readonly, while keeping the remaining keys as is.

Use-case: You want to define a single model where the only thing that changes is whether or not some of the keys are readonly.

@example
```
import type {SetReadonly} from 'type-fest';

type Foo = {
	a: number;
	readonly b: string;
	c: boolean;
};

type SomeReadonly = SetReadonly<Foo, 'b' | 'c'>;
//=> {a: number; readonly b: string; readonly c: boolean}
```

@category Object
*/
export type SetReadonly<BaseType, Keys extends KeysOfUnion<BaseType>> = SetKeyModifier<BaseType, Keys, 'readonly'>;

export {};
