import type {CasedProperties} from './internal/cased-properties.d.ts';
import type {DelimiterCase} from './delimiter-case.d.ts'; // For `@link`
import type {UnwrapBrandedPrimitive} from './unwrap-branded-primitive.d.ts';
import type {WordsOptions} from './words.d.ts';
import type {DelimiterCasedPropertiesDeep} from './delimiter-cased-properties-deep.d.ts'; // For `@link`

/**
Convert object properties to a custom string delimiter casing.

This can be useful when, for example, converting some API types from a different style.

@see {@link DelimiterCase}
@see {@link DelimiterCasedPropertiesDeep}

@example
```
import type {DelimiterCasedProperties} from 'type-fest';

type User = {
	userId: number;
	userName: string;
};

const result: DelimiterCasedProperties<User, '-'> = {
	'user-id': 1,
	'user-name': 'Tom',
};

const splitOnNumbers: DelimiterCasedProperties<{line1: string}, '-', {splitOnNumbers: true}> = {
	'line-1': 'string',
};

const noSplitOnPunctuation: DelimiterCasedProperties<{'foo::bar': string}, '-', {splitOnPunctuation: false}> = {
	'foo::bar': 'string',
};
```

@category Change case
@category Template literal
@category Object
*/
// Mapped choices keep generic leaf values reducible while selecting one delimiter for the whole result.
export type DelimiterCasedProperties<
	Value,
	Delimiter extends string,
	Options extends WordsOptions = {},
> = [Delimiter] extends [never]
	? CasedProperties<Value, {delimiter: Delimiter}, Options>
	: {[Choice in UnwrapBrandedPrimitive<Delimiter> & string]: CasedProperties<Value, {delimiter: Choice}, Options>}[UnwrapBrandedPrimitive<Delimiter> & string];

export {};
