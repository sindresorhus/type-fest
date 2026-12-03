import type {JsonPrimitive, JsonValue} from './json-value.d.ts';
import type {EmptyObject} from './empty-object.d.ts';
import type {IsArrayOfUnknownLength, JsonifyObjectProperties} from './internal/index.d.ts';
import type {ArrayWithoutMetadata} from './internal/array.d.ts';
import type {FunctionValue} from './internal/function.d.ts';
import type {IsAny} from './is-any.d.ts';
import type {IsEqual} from './is-equal.d.ts';
import type {IsNever} from './is-never.d.ts';
import type {IsUnknown} from './is-unknown.d.ts';
import type {NegativeInfinity, PositiveInfinity} from './numeric.d.ts';
import type {SplitOnRestElement} from './split-on-rest-element.d.ts';
import type {Tag, TagContainer, UnwrapTagged, tag} from './tagged.d.ts';
import type {TypedArray} from './typed-array.d.ts';
import type {UnionMember} from './union-member.d.ts';
import type {UnknownArray} from './unknown-array.d.ts';

// `JSON.stringify` omits functions, including constructors, as well as undefined and symbols.
type NotJsonable = FunctionValue | void | symbol;

type NeverToNull<T> = IsNever<T> extends true ? null : T;

// Convert omitted values, including a void return from toJSON, to the undefined used by the object-property filter.
type OmittedValueToUndefined<Value> = Value extends NotJsonable ? undefined : Value;

// `JSON.stringify` turns array members that are not JSON-able into `null`. The `extends` is distributive so that each member of a union is handled on its own. Without it, a non-JSON-able member collapses the whole union, as `Jsonify<symbol | number>` would become `number`.
type JsonifyListItem<T> = JsonifyListItemResult<ToJsonResult<T>>;

// Classify the toJSON result before Jsonify can remove undefined from a union.
type JsonifyListItemResult<T> = T extends NotJsonable ? null : NeverToNull<Jsonify<T>>;

// Walking short tuples is cheaper. Map fixed tuples of at least 32 elements when every position is required.
type JsonifyList<List extends UnknownArray> = '31' extends keyof List
	? number extends List['length']
		? JsonifyListByElement<List>
		: List extends readonly [...infer Elements]
			// Check that the inferred mutable tuple still matches the input, since intersections can interfere with tuple inference.
			? Elements extends List
				// Optional positions contribute multiple possible lengths. They need a separate result for each length.
				? Elements['length'] extends Required<Elements>['length']
					? {[Key in keyof Elements]: JsonifyTupleItem<Elements[Key]>}
					: JsonifyListByElement<List>
				: JsonifyListByElement<List>
			: JsonifyListByElement<List>
	: JsonifyListByElement<List>;

// A required tuple position always holds a value, so a `never` member becomes `null`. `JsonifyListItem` distributes, which would turn it into `never`.
type JsonifyTupleItem<Value> = NeverToNull<JsonifyListItem<Value>>;

// Handles arrays, tuples with optional or rest elements, and intersections that cannot be mapped as plain tuples.
// The leading required elements are kept in `Result` to keep the recursive call in tail position.
type JsonifyListByElement<List extends UnknownArray, Result extends UnknownArray = []> = List extends readonly [infer Head, ...infer Tail]
	? [Head, ...Tail] extends List // For `string[] & ['foo']`, `Tail` is inferred as `unknown[]`, so the reconstructed tuple does not match the input.
		? JsonifyListByElement<Tail, [...Result, JsonifyTupleItem<Head>]>
		: [...Result, JsonifyTupleItem<Head>]
	// The rest is jsonified on its own, so an array that is already JSON is kept as it is, including whether it is readonly.
	: Result extends []
		? List extends readonly []
			? []
			: '0' extends keyof List
				// Optional positions may be absent, so keep each possible tuple shape. A hole before another element is serialized as null.
				? List extends readonly [(infer Head)?, ...infer Tail]
					? [] | [JsonifyListItem<Head | undefined>, ...JsonifyListByElement<Tail>]
					: never
				// Transforming an array that contains itself, like `JsonValue[]` in `JsonValue`, would recurse forever. Keep it when it is already JSON, and otherwise fall back to `JsonValue[]`.
				: true extends ContainsItself<List>
					? List extends JsonValue ? List : JsonValue[]
					: List extends readonly [...UnknownArray, unknown]
						? JsonifyListWithSuffix<List>
						: IsUnknown<List[number]> extends true ? JsonValue[] : Array<JsonifyListItem<List[number]>>
		: [...Result, ...JsonifyListByElement<List>];

// The fixed prefix has already been consumed. Map the suffix separately so it does not merge into the rest element's type.
type JsonifyListWithSuffix<List extends UnknownArray> = SplitOnRestElement<List> extends readonly [[], infer Rest extends UnknownArray, infer Suffix extends UnknownArray]
	? [...JsonifyListByElement<Rest>, ...{[Key in keyof Suffix]: JsonifyTupleItem<Suffix[Key]>}]
	: never;

// TypeScript cannot infer the elements of a tuple that is intersected with an object type, so the tags and flavors of a tuple are removed first. `JSON.stringify` drops the tag's symbol key anyway. A tagged or flavored array of unknown length keeps its tag, so that `ContainsItself` still matches an array that contains itself.
type UntagTuple<T extends UnknownArray> = typeof tag extends keyof T
	? IsArrayOfUnknownLength<T> extends true
		? T
		: RemoveFlavors<T extends TagContainer<unknown> ? UnwrapTagged<T> : T>
	: T;

// Removes the `Flavor` layers one at a time, like `UnwrapTagged` does for tags. Every order of removing them ends at the same type, so following only one of them is enough.
type RemoveFlavors<T> = T extends unknown
	? typeof tag extends keyof T
		? [RemoveFlavor<T>] extends [never]
			? T
			: RemoveFlavors<UnionMember<RemoveFlavor<T>>>
		: T
	: never;

// A flavor applied with a single name is a layer of its own, and a flavor applied with a union of names is one layer holding all of them, so both shapes are matched. The match is exact, because a flavor always has `unknown` metadata. A result that is still the input is dropped, so that the recursion always makes progress. The check cannot be assignability, as with tags, because a plain value is assignable to its flavor.
type RemoveFlavor<T, Names extends PropertyKey = keyof NonNullable<T[typeof tag & keyof T]>> =
	| {
		[Name in Names]: T extends infer Underlying & Partial<Tag<Name, unknown>>
			? IsEqual<Underlying, T> extends true ? never : Underlying
			: never
	}[Names]
	| (T extends infer Underlying & Partial<Tag<Names, unknown>>
		? IsEqual<Underlying, T> extends true ? never : Underlying
		: never);

// Whether the array is one of its own item types. Distributes over the item types so that each one is compared with the array on its own.
// Only array members can equal the array, so skip the more expensive equality check for other values.
type ContainsItself<T extends UnknownArray, Item = T[number]> = Item extends UnknownArray ? IsEqual<Item, T> : false;

/**
JSON serialize objects (not including arrays) and classes. Filter omitted properties before serializing each value.
*/
type JsonifyObject<
	Value extends object,
	Properties extends object = JsonifyObjectProperties<{[Key in keyof Value]: OmittedValueToUndefined<ToJsonResult<Value[Key]>>}>,
> = {[Key in keyof Properties]: Jsonify<Properties[Key]>};

// A value that accepts every JSON value, like `JsonValue` or `any`, has no leaves to normalize, so it is kept as is instead of expanding the recursive alias. Primitives go through `Jsonify`. Objects and arrays are mapped so that their modifiers stay, and only their leaves are normalized.
type NormalizeJsonValue<Value> = JsonValue extends Value
	? Value
	: (() => Value) extends () => JsonPrimitive
		? Jsonify<Value>
		: Value extends UnknownArray
			? NormalizeJsonList<UntagTuple<Value>>
			: Value extends object
				? {[Key in keyof Value as Key extends symbol ? never : Key]: NormalizeJsonValue<Value[Key]>}
				: Jsonify<Value>;

// Rebuild arrays directly so recursive JSON values do not expand through a mapped array type.
type NormalizeJsonList<Value extends UnknownArray> = IsArrayOfUnknownLength<Value> extends true
	? Value extends unknown[]
		? Array<NormalizeJsonValue<Value[number]>>
		: ReadonlyArray<NormalizeJsonValue<Value[number]>>
	: {[Key in keyof Value]: NormalizeJsonValue<Value[Key]>};

// Object properties may disappear when their own toJSON method returns undefined.
type ToJsonResult<T> = T extends {toJSON(...arguments_: any[]): infer Result} ? WithoutToJson<Result> : T;

// `JSON.stringify` calls `toJSON` only once per value, so the `toJSON` method of a `toJSON` result is ignored. A `Date` returned by `toJSON` becomes `{}`, not a string. Calling it again would also recurse forever when the result can be the same type, as with `Jsonifiable`.
type WithoutToJson<T> = T extends {toJSON(...arguments_: any[]): unknown}
	// Removing properties from a function also removes its call signature. Keep it classified as a function so the returned value is still omitted.
	? T extends FunctionValue ? Function
		// `Omit` turns a tuple into an object type without tuple inference. Recover the underlying array when possible.
		: T extends UnknownArray
			? ArrayWithoutMetadata<T> extends infer List
				? 'toJSON' extends keyof List ? Omit<T, 'toJSON'> : List
				: never
			: Omit<T, 'toJSON'>
	: T;

// Some built-ins expose non-enumerable properties. Additional properties can be inherited or non-enumerable too.
type JsonifyBuiltInObject<Value extends object, BuiltInKeys extends PropertyKey> = [Exclude<keyof Value, BuiltInKeys>] extends [never]
	? EmptyObject
	// Symbol keys and other omitted values may leave no properties after serialization.
	: JsonifyObject<Omit<Value, BuiltInKeys>> extends infer Serialized
		? keyof Serialized extends never ? EmptyObject : Partial<Serialized>
		: never;

type NonEnumerableBuiltIn = ReadonlyMap<any, any> | ReadonlySet<any> | WeakMap<WeakKey, unknown> | WeakSet<WeakKey> | RegExp | ArrayBuffer | SharedArrayBuffer | DataView;

// Map and Set also implement the read-only interfaces. Exclude all their standard members.
type NonEnumerableBuiltInKeys<Value extends NonEnumerableBuiltIn> = Value extends ReadonlyMap<any, any>
	? keyof Map<any, any>
	: Value extends ReadonlySet<any>
		? keyof Set<any>
		: Value extends WeakMap<WeakKey, unknown>
			? keyof WeakMap<WeakKey, unknown>
			: Value extends WeakSet<WeakKey>
				? keyof WeakSet<WeakKey>
				: Value extends RegExp
					? keyof RegExp
					: Value extends ArrayBuffer
						? keyof ArrayBuffer
						: Value extends SharedArrayBuffer ? keyof SharedArrayBuffer : keyof DataView;

// Number keys cover the indexed elements without constraining named properties of an annotated view.
type JsonifyTypedArray<
	Value extends TypedArray,
	NativeKeys extends PropertyKey = keyof Extract<TypedArray, Pick<Value, typeof Symbol.toStringTag>>,
	Extras = JsonifyBuiltInObject<Value, NativeKeys>,
	Element = Jsonify<Value[number]>,
> = [keyof Extras] extends [keyof EmptyObject]
	? Record<string, Element>
	: Record<number, Element> & Extras;

/**
Transform a type to one that is assignable to the `JsonValue` type.

This includes:
1. Transforming JSON `interface` to a `type` that is assignable to `JsonValue`.
2. Transforming non-JSON value that is *jsonable* to a type that is assignable to `JsonValue`, where *jsonable* means the non-JSON value implements the `.toJSON()` method that returns a value that is assignable to `JsonValue`.

Note: An enum is already a subtype of `string` or `number`, so it passes through unchanged where a primitive would. `Jsonify<{status: Status}>` is `{status: Status}`, and a plain string is not assignable to it, even though that is what `JSON.parse` gives back. TypeScript cannot tell an enum from a union of the same literals, so nothing here unwraps one. `LiteralToPrimitive` does, so `LiteralToPrimitiveDeep<T>` is the type to reach for when enums should become their primitives.

Note: A tagged primitive, like `Tagged<number, 'UserId'>`, keeps its tag, because `JSON.parse` gives back the same value. A tagged object, array, or `Date` loses its tag, because it becomes a new value. Use `UnwrapTagged` to remove the tag from a single type, or `LiteralToPrimitiveDeep` to remove all tags, which also widens literals like `'Point'` to `string`.

Note: An array type that contains itself, like `Json[]` in `type Json = string | Json[]`, cannot be transformed without infinite recursion. It stays unchanged when it is already JSON, and otherwise becomes `JsonValue[]`. A cycle through a tuple, like `type Pair = string | [Pair, Pair]`, or through more than one array type, like `type A = string | B[]` with `type B = number | A[]`, is too deep to transform.

Note: A tuple intersected with an object type other than a tag, like `[string, number] & {extra: true}`, can lose elements, because TypeScript cannot infer the elements of such a tuple. A tagged or flavored tuple, like `Tagged<[number, number], 'Point'>`, is not affected.

Note: Additional properties on built-ins such as `Map` and typed arrays are optional in the result. TypeScript cannot tell whether an additional property is own and enumerable, so `JSON.stringify` may omit it.

@remarks

An interface cannot be structurally compared to `JsonValue` because an interface can be re-opened to add properties that may not satisfy `JsonValue`.

@example
```
import type {Jsonify, JsonValue} from 'type-fest';

interface Geometry {
	type: 'Point' | 'Polygon';
	coordinates: [number, number];
}

const point: Geometry = {
	type: 'Point',
	coordinates: [1, 1],
};

declare function problemFn(data: JsonValue): void;

// @ts-expect-error
problemFn(point); // Error: type Geometry is not assignable to parameter of type JsonValue because it is an interface

declare function fixedFn<T>(data: Jsonify<T>): void;

fixedFn(point); // Good: point is assignable. Jsonify<T> transforms Geometry into value assignable to JsonValue

// @ts-expect-error
fixedFn(new Date()); // Error: As expected, Date is not assignable. Jsonify<T> cannot transform Date into a value assignable to JsonValue
```

Non-JSON values such as `Date` implement `.toJSON()`, so they can be transformed to a value assignable to `JsonValue`:

@example
```
import type {Jsonify} from 'type-fest';

const time = {
	timeValue: new Date(),
};

// `Jsonify<typeof time>` is equivalent to `{timeValue: string}`
const timeJson = JSON.parse(JSON.stringify(time)) as Jsonify<typeof time>;
```

Note: `JSON.stringify` writes `NaN`, `Infinity`, and `-Infinity` as `null`, but TypeScript types these values as `number`, so `Jsonify<number>` is `number`. Only the {@link PositiveInfinity} and {@link NegativeInfinity} number types become `null`. Please upvote [this issue](https://github.com/microsoft/TypeScript/issues/28682) if you want to have a `NaN` type as a built-in in TypeScript.

@see https://github.com/Microsoft/TypeScript/issues/1897#issuecomment-710744173

@category JSON
*/
export type Jsonify<T> = IsAny<T> extends true
	? any
	: T extends PositiveInfinity | NegativeInfinity
		? null
		: T extends JsonPrimitive
			? T
			// Any object with toJSON is special case. `JSON.stringify` always passes the property key, so `toJSON` may declare parameters.
			: T extends {toJSON(...arguments_: any[]): infer J}
				? (() => J) extends () => JsonValue // Is J assignable to JsonValue?
					? NormalizeJsonValue<WithoutToJson<J>> // Normalize numeric leaves even when J is already JSON-compatible.
					: Jsonify<WithoutToJson<J>> // Maybe if we look a level deeper we'll find a JsonValue
				// Instanced primitives are objects
				: T extends Number
					? number
					: T extends String
						? string
						: T extends Boolean
							? boolean
							// Maps and sets, including weak variants, have no built-in enumerable properties. `ReadonlyMap` and `ReadonlySet` are the same objects as `Map` and `Set` at runtime. `RegExp`, `ArrayBuffer`, `SharedArrayBuffer`, and `DataView` also have no built-in enumerable properties.
							: T extends NonEnumerableBuiltIn
								? JsonifyBuiltInObject<T, NonEnumerableBuiltInKeys<T>>
								: T extends TypedArray
									// Bigint elements cannot be serialized, so only an empty bigint view can produce the resulting record.
									? JsonifyTypedArray<T>
									// A BigInt wrapper is unboxed before serialization, and both forms throw.
									: T extends NotJsonable | BigInt
										? never // Non-JSONable type union was found not empty
										: T extends Symbol
											// A boxed symbol has a non-enumerable prototype description.
											? JsonifyBuiltInObject<T, keyof Symbol>
											: T extends UnknownArray
												? JsonifyList<UntagTuple<T>>
												: T extends object
													// An object without keys becomes `{}`. The homomorphic mapped type below would return a bare `object` as is, which is not assignable to `JsonValue`.
													? [keyof T] extends [never]
														? {}
														: JsonifyObject<T> // JsonifyObject recursive call for its children
													: IsUnknown<T> extends true
														? JsonValue
														: never; // Otherwise any other non-object is removed

export {};
