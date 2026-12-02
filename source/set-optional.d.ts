import type {SetKeyModifier} from './internal/set-key-modifier.d.ts';
import type {KeysOfUnion} from './keys-of-union.d.ts';

/**
Create a type that makes the given keys optional, while keeping the remaining keys as is.

Use-case: You want to define a single model where the only thing that changes is whether or not some of the keys are optional.

@example
```
import type {SetOptional} from 'type-fest';

type Foo = {
	a: number;
	b?: string;
	c: boolean;
};

type SomeOptional = SetOptional<Foo, 'b' | 'c'>;
//=> {a: number; b?: string; c?: boolean}

// Set specific indices in an array to be optional.
type ArrayExample = SetOptional<[number, number, number], 1 | 2>;
//=> [number, number?, number?]
```

Known limitations:
- An element with a required element after it stays required and gains `| undefined`, because TypeScript rejects a required element after an optional one. `SetOptional<[1, 2, 3], 1>` is `[1, 2 | undefined, 3]`.
- A key that lands in a rest element is ignored, because a rest element has no optionality to add: its elements are always present. `SetOptional<[string, number?], 1>` is `[string, number?]` because there the `?` is real optionality.
- Index keys are not supported on an array with extra members, such as a `Tagged` tuple, because the tuple is rebuilt from its elements. On an array, only index keys are supported, or only other keys. Other keys, such as `length`, make the result an object type.

@category Object
*/
export type SetOptional<BaseType, Keys extends KeysOfUnion<BaseType>> = SetKeyModifier<BaseType, Keys, 'optional'>;

export {};
