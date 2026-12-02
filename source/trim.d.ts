import type {WhitespaceCharacter} from './whitespace-character.d.ts';
import type {UnwrapBrandedPrimitive} from './unwrap-branded-primitive.d.ts';

// Spaces and tabs are common padding. Other whitespace can be mixed and is read in pairs.
type PaddingBlock = '          ' | '\t\t\t\t\t\t\t\t\t\t';

/**
Remove spaces from the left side.
*/
// Inspect one character instead of matching every whitespace alternative at each step.
type TrimLeft<Value extends string> = Value extends `${infer First}${infer Rest}`
	? First extends WhitespaceCharacter
		? Value extends `${PaddingBlock}${infer Tail}`
			? TrimLeft<Tail>
			: Rest extends `${infer Second}${infer Tail}`
				? TrimLeft<Second extends WhitespaceCharacter ? Tail : Rest>
				: Rest
		: Value
	: Value;

/**
Remove spaces from the right side.
*/
type TrimRight<Value extends string> = Value extends `${infer Rest}${WhitespaceCharacter}`
	? Value extends `${infer Prefix}${PaddingBlock}`
		? TrimRight<Prefix>
		: Rest extends `${infer Prefix}${WhitespaceCharacter}` ? TrimRight<Prefix> : Rest
	: Value;

/**
Remove leading and trailing spaces from a string.

@example
```
import type {Trim} from 'type-fest';

type Example = Trim<' foo '>;
//=> 'foo'
```

@category String
@category Template literal
*/
export type Trim<V extends string> = TrimLeft<TrimRight<V extends object ? UnwrapBrandedPrimitive<V> : V>>;

export {};
