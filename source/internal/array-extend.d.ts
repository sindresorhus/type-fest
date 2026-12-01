import type {ApplyDefaultOptions} from '../apply-default-options.d.ts';
import type {IsAny} from '../is-any.d.ts';
import type {IsNever} from '../is-never.d.ts';
import type {Not} from '../not.d.ts';
import type {Or} from '../or.d.ts';
import type {_SplitOnRestElement} from '../split-on-rest-element.d.ts';
import type {TupleOf} from '../tuple-of.d.ts';
import type {UnknownArray} from '../unknown-array.d.ts';
import type {CollapseRestElement} from './array.d.ts';
import type {NonNegativeIntegerSum} from './numeric.d.ts';
import type {IfNotAnyOrNever} from './type.d.ts';

type ArrayExtendOptions = {strictNever?: boolean};

/**
Check the element types of an array. A definite match decides `SomeExtend`, and a definite mismatch decides `AllExtend`.
*/
export type ArrayExtend<
	Array_ extends UnknownArray,
	Target,
	Options extends ArrayExtendOptions,
	Decisive extends boolean,
	ResolvedOptions extends Required<ArrayExtendOptions> = ApplyDefaultOptions<ArrayExtendOptions, {strictNever: true}, Options>,
> = IfNotAnyOrNever<Array_, {
	// Infer the underlying array separately from metadata so tuple inference preserves fixed positions.
	ifNot: Array_ extends (infer Underlying extends UnknownArray) & Pick<Array_, Exclude<keyof Array_, keyof unknown[] | `${number}`>>
		// Start with a declared first element. Walking short tuples costs less than preparing the indexed path.
		? '0' | '15' extends keyof Underlying
			? FirstElementDecision<Underlying, Target, Decisive> extends infer Initial extends FirstElementDecision<Underlying, Target, Decisive>
				? IsNever<Initial> extends true
					? ReconstructedRequiredTuple<Underlying> extends infer Tuple extends UnknownArray
						? IsNever<Tuple> extends true
							? CheckElements<Underlying, Target, ResolvedOptions, Decisive>
							: CheckFixedElements<Tuple, Target, ResolvedOptions, Decisive>
						: never
					: Initial
				: never
			: CheckElements<Underlying, Target, ResolvedOptions, Decisive>
		: never;
	ifAny: false;
	ifNever: false;
}>;

// A definite first result can skip reconstructing a wide tuple.
type FirstElementDecision<Array_ extends UnknownArray, Target, Decisive extends boolean> =
	Array_ extends readonly [(infer First)?, ...unknown[]]
		? IsNever<First> extends true
			? never
			: (First extends Target ? true : false) extends infer Matches extends (First extends Target ? true : false)
				? [Matches] extends [Decisive] ? Matches & Decisive : never
				: never
		: never;

// Preserve the original inference for tuples that cannot be reconstructed, such as a tuple with a branded length.
type ReconstructedRequiredTuple<Array_ extends UnknownArray> = Array_ extends readonly [...infer Elements]
	? number extends Elements['length']
		? never
		: Elements extends readonly [...unknown[], unknown] & Array_ ? Elements : never
	: never;

// A `never` element matches `never`, `any`, or a target checked with strict mode disabled.
type NeverMatches<Target, Options extends Required<ArrayExtendOptions>> = Or<Or<IsNever<Target>, IsAny<Target>>, Not<Options['strictNever']>>;

// Keep `IfNotAnyOrNever` outside both traversals so definite checks stay in tail position. A partly matching element yields a union with the remaining checks and can still reach the instantiation limit.
// Infer optional values one at a time so implicit absence does not become an explicit `undefined`.
type CheckElements<Array_ extends UnknownArray, Target, Options extends Required<ArrayExtendOptions>, Decisive extends boolean> =
	'0' extends keyof Array_
		? Array_ extends readonly [(infer First)?, ...infer Rest]
			? IsNever<First> extends true
				? NeverMatches<Target, Options> extends true
					? Decisive extends true ? true : CheckElements<Rest, Target, Options, Decisive>
					: Decisive extends true ? CheckElements<Rest, Target, Options, Decisive> : false
				// Keep the original constraint so generic matches stay unresolved without widening known non-matches.
				: (First extends Target ? true : false) extends infer Matches extends (First extends Target ? true : false)
					? Matches extends Decisive
						? Decisive
						: CheckElements<Rest, Target, Options, Decisive>
					: never
			: never // Should never happen, since the first fixed element can always be inferred.
		: Array_ extends readonly []
			? Decisive extends true ? false : true
			// Reuse the batched splitter and indexed traversal for wide suffixes whose shape survives a copy.
			: [Array_, [...Array_]] extends [readonly [...unknown[], ...TupleOf<100>], Array_]
				? _SplitOnRestElement<Array_, {preserveOptionalModifier: false}> extends [unknown, infer Rest extends UnknownArray, infer Suffix extends UnknownArray]
					? CheckFixedElements<[Rest[number], ...Suffix], Target, Options, Decisive>
					: never
				// Collapse only an unconsumed rest element and its fixed suffix.
				: CheckElements<CollapseRestElement<Array_>, Target, Options, Decisive>;

// Keep the original tuple and advance its numeric index instead of inferring a new tail at each position.
type CheckFixedElements<
	Array_ extends UnknownArray,
	Target,
	Options extends Required<ArrayExtendOptions>,
	Decisive extends boolean,
	Index extends number = 0,
	Element = Array_[Index],
> = Index extends Array_['length']
	? Decisive extends true ? false : true
	: IsNever<Element> extends true
		? NeverMatches<Target, Options> extends true
			? Decisive extends true ? true : CheckFixedElements<Array_, Target, Options, Decisive, NonNegativeIntegerSum<Index, 1>>
			: Decisive extends true ? CheckFixedElements<Array_, Target, Options, Decisive, NonNegativeIntegerSum<Index, 1>> : false
		: (Element extends Target ? true : false) extends infer Matches extends (Element extends Target ? true : false)
			? Matches extends Decisive
				? Decisive
				: CheckFixedElements<Array_, Target, Options, Decisive, NonNegativeIntegerSum<Index, 1>>
			: never;

export {};
