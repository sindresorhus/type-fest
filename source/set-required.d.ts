import type {SetKeyModifier} from './internal/set-key-modifier.d.ts';
import type {KeysOfUnion} from './keys-of-union.d.ts';

/**
Create a type that makes the given keys required, while keeping the remaining keys as is.

Use-case: You want to define a single model where the only thing that changes is whether or not some of the keys are required.

Note: This only removes the optional modifier, the same as the built-in `Required`. It does not remove `undefined` from the value type of a non-optional key, so `SetRequired<{a: number | undefined}, 'a'>` is `{a: number | undefined}`. Use `SetNonNullable` to remove `null` and `undefined` from the value type.

@example
```
import type {SetRequired} from 'type-fest';

type Foo = {
	a?: number;
	b: string;
	c?: boolean;
};

type SomeRequired = SetRequired<Foo, 'b' | 'c'>;
//=> {a?: number; b: string; c: boolean}

// Set specific indices in an array to be required.
type ArrayExample = SetRequired<[number?, number?, number?], 0 | 1>;
//=> [number, number, number?]
```

@example
```
import type {SetRequired} from 'type-fest';

type Options = {
	timeout?: number;
	retries?: number;
	cwd?: string;
};

// Require exactly the keys that a given object provides, keeping the value types of `Options`.
// For example, a partially built options object that is still mutated afterwards.
const partial = {
	timeout: 1000,
	cwd: '/',
} satisfies Partial<Options>;

const options: SetRequired<Options, keyof typeof partial> = partial;
//=> {retries?: number; timeout: number; cwd: string}
```

Known limitations:
- A key that lands after an optional element of a tuple is ignored. TypeScript rejects a required element that follows an optional one, so `[number?, number]` is not a tuple type, and the walk stops at the first optional element. `SetRequired<[number?, number?], 1>` is `[number?, number?]`, while naming both keys gives `[number, number]`. `SetRequiredDeep` answers the same way for a path that lands on such a key.
- A key that lands in a rest element is ignored, because a rest element has no optionality to remove: its elements are always present, and the `undefined` in a rest element of `Array<number | undefined>` is a value the element may hold rather than the element being absent. `SetRequired<[string, number?], 1>` is `[string, number]` because there the `?` is real optionality. `SetNonNullable` does make a rest element non-nullable, because that is a change to the value rather than to the optionality.
- Index keys are not supported on an array with extra members, such as a `Tagged` tuple, because the tuple is rebuilt from its elements. On an array, only index keys are supported, or only other keys. Other keys, such as `length`, make the result an object type.
- The result for a class with `private`, `protected`, or `#private` members is not assignable to the class, because `keyof` does not include these members. The built-in `Required` has the same limitation. Use `ClassType & SetRequired<ClassType, Keys>` to keep them.

@category Object
*/
export type SetRequired<BaseType, Keys extends KeysOfUnion<BaseType>> = SetKeyModifier<BaseType, Keys, 'required'>;

export {};
