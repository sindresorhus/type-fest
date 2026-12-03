import type {ArrayIndices} from './array-indices.d.ts'; // For `@link`
import type {IsNever} from './is-never.d.ts';

/**
Provides all values for a constant array or tuple.

Use-case: This type is useful when working with constant arrays or tuples and you want to enforce type-safety with their values.

@example
```
import type {ArrayValues, ArrayIndices} from 'type-fest';

const weekdays = ['Monday', 'Tuesday', 'Wednesday', 'Thursday', 'Friday', 'Saturday', 'Sunday'] as const;

type WeekdayName = ArrayValues<typeof weekdays>;
type Weekday = ArrayIndices<typeof weekdays>;

const getWeekdayName = (day: Weekday): WeekdayName => weekdays[day];
```

@see {@link ArrayIndices}

@category Array
*/
export type ArrayValues<ArrayType extends readonly unknown[]> = IndexedValues<ArrayType>
	// The common read preserves assignability from a generic indexed value. Read each member as well so a union keeps positions declared by only some members.
	| (ArrayType extends unknown ? IndexedValues<ArrayType> : never);

// A fixed-length array can declare all its positions without a number index signature.
type IndexedValues<ArrayType extends readonly unknown[]> = ArrayType[
	| (keyof ArrayType & number)
	| (IsNever<keyof ArrayType & number> extends true ? keyof ArrayType & `${number}` : never)
];

export {};
