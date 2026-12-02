import type {ReadPositions, SplitOptionalTuple} from './internal/array.d.ts';
import type {RequiredKeepUndefined} from './required-keep-undefined.d.ts';
import type {AnyFunction} from './basic.d.ts';
import type {JoinOverloads} from './internal/function.d.ts';
import type {IfNotAnyOrNever} from './internal/type.d.ts';
import type {IsAny} from './is-any.d.ts';
import type {Overloads} from './overloads.d.ts';
import type {_SplitOnRestElement} from './split-on-rest-element.d.ts';
import type {Subtract} from './subtract.d.ts';
import type {TupleOf} from './tuple-of.d.ts';
import type {UnknownArray} from './unknown-array.d.ts';
import type {Curry} from './curry.d.ts'; // For `@link`

/**
Create the type of a function with the given leading arguments already applied.

Use-case: Describe a preconfigured client or a wrapper that binds leading arguments, like `function_.bind(undefined, ...arguments_)`.

Arguments can fill required parameters, optional parameters, and elements of a rest parameter. The result is `never` if an argument is not assignable to its parameter, if there are more arguments than the function accepts, or if the arguments are not a fixed tuple without optional or rest elements.

For a union of parameter tuples, only the members that accept the arguments are kept. If a parameter list has elements after a rest element, arguments can only fill the parameters before the rest element.

Parameter tuples intersected with brands or extra properties are unsupported.

Overloads are handled separately, and the valid ones are kept in their original order, so the result is `never` only when no overload is valid. The limits of {@link Overloads} for generic overloads apply.

Receiver types, generic relationships, type predicates, and function properties are not preserved. There are no placeholders.

Distributes over unions of functions and unions of argument tuples. Returns `any` if either type is `any`, and `never` if either type is `never`. The function type is checked before the arguments.

@example
```
import type {PartialApply} from 'type-fest';

type Request = (url: string, retries: number) => Promise<string>;

type RequestWithUrl = PartialApply<Request, [string]>;
//=> (retries: number) => Promise<string>

type Invalid = PartialApply<Request, [number]>;
//=> never
```

@example
```
import type {PartialApply} from 'type-fest';

type On = {
	(event: 'exit', listener: (code: number) => void): void;
	(event: 'message', listener: (message: string) => void): void;
};

type OnExit = PartialApply<On, ['exit']>;
//=> (listener: (code: number) => void) => void
```

@see {@link Curry} to apply the arguments one at a time.
@category Function
*/
export type PartialApply<FunctionType extends AnyFunction, Arguments extends UnknownArray> = IfNotAnyOrNever<FunctionType, {
	ifNot: IfNotAnyOrNever<Arguments, {
		ifNot: FunctionType extends unknown
			? Arguments extends unknown
				? JoinOverloads<PartialApplyOverloads<Overloads<FunctionType>, Arguments>>
				: never
			: never;
	}>;
}>;

/**
Applies the arguments to each overload, giving `never` for the overloads that do not accept them.
*/
type PartialApplyOverloads<Functions extends UnknownArray, Arguments extends UnknownArray> = {
	[Index in keyof Functions]: Functions[Index] extends (...arguments_: infer Parameters extends UnknownArray) => infer Return
		? RemainingParameters<Parameters, Arguments> extends infer Remaining
			// Checked without a constraint on `infer`, because an inferred `never` would become the constraint.
			? [Remaining] extends [never]
				? never
				: [Remaining] extends [UnknownArray] ? (...arguments_: Remaining) => Return : never
			: never
		: never;
};

/**
Removes the arguments from the start of the parameters, or gives `never` when the parameters do not accept the arguments.

Distributes over unions of parameter tuples.
*/
type RemainingParameters<Parameters extends UnknownArray, Arguments extends UnknownArray> = IsAny<Parameters> extends true
	? any[]
	: Parameters extends unknown
		? '99' extends keyof Arguments
			? number extends Arguments['length']
				? WalkArguments<Parameters, Arguments>
				: Arguments extends Required<Arguments>
					? ApplyWideArguments<Parameters, Arguments>
					: WalkArguments<Parameters, Arguments>
			: WalkArguments<Parameters, Arguments>
		: never;

type ApplyWideArguments<Parameters extends UnknownArray, Arguments extends UnknownArray> = number extends Parameters['length']
	// Use the original tuple when all arguments fit in its fixed prefix.
	? `${Subtract<Arguments['length'], 1>}` extends keyof Parameters
		? ApplyRequiredPrefix<Parameters, Arguments>
		: ApplyWideRest<Parameters, Arguments>
	: ApplyRequiredPrefix<Parameters, Arguments>;

// A wide argument list can reach a trailing rest. Compare every position so an `any` argument cannot hide a mismatch elsewhere.
type ApplyWideRest<Parameters extends UnknownArray, Arguments extends UnknownArray> = _SplitOnRestElement<Parameters, {preserveOptionalModifier: true}> extends [
	infer Prefix extends UnknownArray,
	infer Rest extends UnknownArray,
	infer Suffix extends UnknownArray,
]
	? Suffix extends []
		// Supplied optional parameters accept `undefined`, and the rest starts after the last declared position.
		? Arguments extends readonly [
			...(Prefix extends Required<Prefix> ? Prefix : RequiredKeepUndefined<Prefix>),
			...TupleOf<Subtract<Arguments['length'], Required<Prefix>['length']>, Rest[number]>,
		]
			? Prefix extends [] ? Parameters : Rest
			: never
		: never
	: never;

// Read the applied positions by index; inferring them from an open remainder can lose fixed parameter types.
type ApplyRequiredPrefix<Parameters extends UnknownArray, Arguments extends UnknownArray, Positions extends UnknownArray = Readonly<TupleOf<Arguments['length']>>> =
	Parameters extends readonly [...Positions, ...infer Remaining]
		? [Arguments] extends [ReadPositions<Positions, Parameters>] ? Remaining : never
		: SplitOptionalTuple<Parameters, Arguments['length']> extends infer Parts
			? [Parts] extends [never]
				? WalkArguments<Parameters, Arguments>
				: Parts extends [infer Prefix extends UnknownArray, infer Remaining extends UnknownArray]
					? [Arguments] extends [Readonly<RequiredKeepUndefined<Prefix>>] ? Remaining : never
					: never
			: never;

type WalkArguments<Parameters extends UnknownArray, Arguments extends UnknownArray> = IsAny<Parameters> extends true
	? any[]
	: Parameters extends unknown
		? Arguments extends readonly [infer Argument, ...infer RestArguments]
			? Parameters extends readonly [infer Parameter, ...infer RestParameters]
				? [Argument] extends [Parameter] ? WalkArguments<RestParameters, RestArguments> : never
				: '0' extends keyof Parameters // An optional parameter. This excludes empty parameter lists, rest parameters, and leading rest elements.
					? Parameters extends readonly [(infer Parameter)?, ...infer RestParameters]
						? [Argument] extends [Parameter | undefined] ? WalkArguments<RestParameters, RestArguments> : never
						: never
					: Parameters extends ReadonlyArray<infer Parameter>
						? Parameter[] extends Parameters // A rest parameter, which keeps accepting arguments. This excludes leading rest elements.
							? [Argument] extends [Parameter] ? WalkArguments<Parameters, RestArguments> : never
							: never
						: never
			: Arguments extends readonly [] ? Parameters : never
		: never;

export {};
