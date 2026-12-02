import type {UnwrapBrandedPrimitive} from '../unwrap-branded-primitive.d.ts';

// Two plain recursive aliases, not one conditional alias, so that hovers show the alias name instead of an expansion of many levels.
type RecursiveArray<Element> = Array<Element | RecursiveArray<Element>>;
type RecursiveReadonlyArray<Element> = ReadonlyArray<Element | RecursiveReadonlyArray<Element>>;

/**
Builds a multidimensional array with the same access at every level.
*/
export type BuildMultidimensionalArray<Element, Dimensions extends number, IsReadonly extends boolean> =
	Dimensions extends unknown // For distributing `Dimensions` before a wide branded number can erase a zero-dimension alternative.
		? BuildLayers<Element, Dimensions extends object ? UnwrapBrandedPrimitive<Dimensions> : Dimensions, IsReadonly>
		: never;

// Classify the primitive dimension once so a branded runtime number keeps every nesting depth.
// Count nesting levels directly instead of subtracting from the dimension at every level.
type BuildLayers<Element, Dimensions extends number, IsReadonly extends boolean, Counter extends unknown[] = []> =
	`${number}` extends `${Dimensions}`
		? IsReadonly extends true ? RecursiveReadonlyArray<Element> : RecursiveArray<Element>
		: Dimensions extends Counter['length']
			? Element
			: IsReadonly extends true
				? ReadonlyArray<BuildLayers<Element, Dimensions, true, [...Counter, unknown]>>
				: Array<BuildLayers<Element, Dimensions, false, [...Counter, unknown]>>;

export {};
