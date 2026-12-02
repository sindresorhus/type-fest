import {expectTypeOf} from 'nz';
import type {DigitCharacter, UnknownCollection} from '../index.d.ts';
import type {ExclusifyUnion} from '../source/exclusify-union.d.ts';
import type {NonRecursiveType} from '../source/internal/type.d.ts';

expectTypeOf<ExclusifyUnion<{a: string} | {b: number}>>().toBe<{a: string; b?: never} | {a?: never; b: number}>();
expectTypeOf<ExclusifyUnion<{a: string} | {b: number} | {c: boolean}>>().toBe<{a: string; b?: never; c?: never} | {a?: never; b: number; c?: never} | {a?: never; b?: never; c: boolean}>();
expectTypeOf<ExclusifyUnion<{a: string; b: number} | {c: string; d: number}>>().toBe<{a: string; b: number; c?: never; d?: never} | {a?: never; b?: never; c: string; d: number}>();
expectTypeOf<ExclusifyUnion<{a: string} | {b: string; c: number} | {d: 1; e: 2; f: 3}>>().toBe<
	| {a: string; b?: never; c?: never; d?: never; e?: never; f?: never}
	| {a?: never; b: string; c: number; d?: never; e?: never; f?: never}
	| {a?: never; b?: never; c?: never; d: 1; e: 2; f: 3}>();

// Single member union
expectTypeOf<ExclusifyUnion<{a: string}>>().toBe<{a: string}>();
expectTypeOf<ExclusifyUnion<{a?: string; readonly b?: number}>>().toBe<{a?: string; readonly b?: number}>();

// Shared keys
expectTypeOf<ExclusifyUnion<{a: string} | {a: string; b: number}>>().toBe<{a: string; b?: never} | {a: string; b: number}>();
expectTypeOf<ExclusifyUnion<{a: string} | {a: string; b: number} | {b: string; c: boolean}>>().toBe<{a: string; b?: never; c?: never} | {a: string; b: number; c?: never} | {a?: never; b: string; c: boolean}>();

// Already exclusive unions
expectTypeOf<ExclusifyUnion<{a: string; b?: never} | {a?: never; b: number}>>().toBe<{a: string; b?: never} | {a?: never; b: number}>();
expectTypeOf<ExclusifyUnion<{a: string} | {a: number}>>().toBe<{a: string} | {a: number}>();

// Preserves property modifiers
expectTypeOf<ExclusifyUnion<{a?: 1; readonly b: 2; readonly c?: 3} | {d: 4; readonly e?: 5}>>().toBe<{a?: 1; readonly b: 2; readonly c?: 3; d?: never; e?: never} | {a?: never; b?: never; c?: never; d: 4; readonly e?: 5}>();
expectTypeOf<ExclusifyUnion<{a?: string; readonly b: number} | {readonly a: string; b?: number}>>().toBe<{a?: string; readonly b: number} | {readonly a: string; b?: number}>();

// Non-recursive types
expectTypeOf<ExclusifyUnion<Set<string> | Map<string, string>>>().toBe<Set<string> | Map<string, string>>();
expectTypeOf<ExclusifyUnion<WeakSet<{a: string}> | WeakMap<{a: string}, string>>>().toBe<WeakSet<{a: string}> | WeakMap<{a: string}, string>>();
expectTypeOf<ExclusifyUnion<string[] | Set<string>>>().toBe<string[] | Set<string>>();
expectTypeOf<ExclusifyUnion<NonRecursiveType>>().toBe<NonRecursiveType>();
expectTypeOf<ExclusifyUnion<UnknownCollection>>().toBe<UnknownCollection>();

// Mix of non-recursive and recursive types
expectTypeOf<ExclusifyUnion<{a: string} | {a: number; b: true} | undefined>>().toBe<{a: string; b?: never} | {a: number; b: true} | undefined>();
expectTypeOf<ExclusifyUnion<Date | {DDMMYYYY: string} | {MMDDYYYY: string}>>().toBe<Date | {DDMMYYYY: string; MMDDYYYY?: never} | {DDMMYYYY?: never; MMDDYYYY: string}>();
expectTypeOf<ExclusifyUnion<RegExp | null | {foo: string} | {bar: number; baz: {qux: string}}>>().toBe<RegExp | null | {foo: string; bar?: never; baz?: never} | {foo?: never; bar: number; baz: {qux: string}}>();

// Practical test cases
type FileConfig = {filePath: string};
type InlineConfig = {content: string};

type Config = ExclusifyUnion<FileConfig | InlineConfig>;
//=> {filePath: string; content?: never} | {content: string; filePath?: never}

declare function loadConfig(options: Config): void;

// @ts-expect-error
loadConfig({filePath: './config.json', content: '{ "name": "app" }'}); // Cannot provide both properties
loadConfig({filePath: './config.json'}); // Ok
loadConfig({content: '{ "name": "app" }'}); // Ok

type CardPayment = {amount: number; cardNumber: string};
type PaypalPayment = {amount: number; paypalId: string};

function processPayment(payment: ExclusifyUnion<CardPayment | PaypalPayment>) {
	// Can access `cardNumber` or `paypalId` directly
	// And, the resulting type is also correctly `string`
	const details = payment.cardNumber ?? payment.paypalId;
	expectTypeOf(details).toBe<string>();
}

type Success = {data: string};
type Failure = {error: Error};

declare function fetchData(): ExclusifyUnion<Success | Failure>;

function handleResult() {
	// Can destructure `data` and `error` directly
	const {data, error} = fetchData();
	expectTypeOf(data).toBe<string | undefined>();
	expectTypeOf(error).toBe<Error | undefined>();

	// And, the destructured variables are still narrowed together
	if (error) {
		expectTypeOf(data).toBe<undefined>();
	} else {
		expectTypeOf(data).toBe<string>();
	}
}

// Boundary types
expectTypeOf<ExclusifyUnion<unknown>>().toBe<unknown>();
expectTypeOf<ExclusifyUnion<any>>().toBe<any>();
expectTypeOf<ExclusifyUnion<never>>().toBe<never>();

// A string index signature contributes `string | number` to the keys of the union, and adding those as `never` keys collides with the other members' own named string keys, which left the union with nothing assignable to it. The type only ever adds keys, so it must not reject a member of its input.
({a: 'x'}) satisfies ExclusifyUnion<{[k: string]: number} | {a: string}>;
({a: 'x'}) satisfies ExclusifyUnion<Record<string, number> | {a: string}>;

// A `number` or `symbol` index signature does not cover a named string key, so those keys are still added as `never` and the member keeps its own index signature.
expectTypeOf<ExclusifyUnion<{[k: number]: number} | {a: string}>>().toBe<{[k: number]: number; a?: never} | {a: string}>();
expectTypeOf<ExclusifyUnion<{[k: symbol]: number} | {a: string}>>().toBe<{[k: symbol]: number; a?: never} | {a: string}>();

// Numeric keys and their canonical string spellings are the same property, so neither input member may be forbidden.
type NumericAliasAlternatives = {0: string} | {'0': number};
expectTypeOf<{0: string}>().toBeAssignableTo<ExclusifyUnion<NumericAliasAlternatives>>();
expectTypeOf<{'0': number}>().toBeAssignableTo<ExclusifyUnion<NumericAliasAlternatives>>();

expectTypeOf<ExclusifyUnion<NumericAliasAlternatives>>().toBe<NumericAliasAlternatives>();
expectTypeOf<{0: boolean}>().not.toBeAssignableTo<ExclusifyUnion<NumericAliasAlternatives>>();

// Other alternatives must still forbid the shared runtime property. Duplicate aliases must not erase the forbidden key.
type NumericAliasChoices = NumericAliasAlternatives | {other: true};
expectTypeOf<{0: string}>().toBeAssignableTo<ExclusifyUnion<NumericAliasChoices>>();
expectTypeOf<{'0': number}>().toBeAssignableTo<ExclusifyUnion<NumericAliasChoices>>();
expectTypeOf<{other: true}>().toBeAssignableTo<ExclusifyUnion<NumericAliasChoices>>();
expectTypeOf<{other: true; 0: string}>().not.toBeAssignableTo<ExclusifyUnion<NumericAliasChoices>>();
expectTypeOf<{other: true; '0': number}>().not.toBeAssignableTo<ExclusifyUnion<NumericAliasChoices>>();
expectTypeOf<{other: true; 0: undefined}>().not.toBeAssignableTo<ExclusifyUnion<NumericAliasChoices>>();

// Each member keeps the modifiers of its own properties.
type ModifiedAliases = {readonly 0?: string; kind: 'text'} | {'0': number; kind: 'count'} | {fallback: boolean};
expectTypeOf<ExclusifyUnion<ModifiedAliases>>().toBe<
	| {readonly 0?: string; kind: 'text'; fallback?: never}
	| {'0': number; kind: 'count'; fallback?: never}
	| {fallback: boolean; kind?: never; 0?: never}
>();
expectTypeOf<{kind: 'text'}>().toBeAssignableTo<ExclusifyUnion<ModifiedAliases>>();
expectTypeOf<{0: number; kind: 'count'}>().toBeAssignableTo<ExclusifyUnion<ModifiedAliases>>();
expectTypeOf<{kind: 'count'}>().not.toBeAssignableTo<ExclusifyUnion<ModifiedAliases>>();
expectTypeOf<{kind: 'text'; fallback: true}>().not.toBeAssignableTo<ExclusifyUnion<ModifiedAliases>>();

// Preserve the declared numeric key identities of ordinary unions, including keys only present as optional.
type NumericKeys = ExclusifyUnion<{readonly 0: string} | {1: number}>;
expectTypeOf<keyof NumericKeys>().toBe<0 | 1>();
expectTypeOf<{0: string}>().toBeAssignableTo<Pick<NumericKeys, 0>>();
expectTypeOf<Pick<NumericKeys, 0>[0]>().toBe<string | undefined>();
type OptionalNumericKeys = ExclusifyUnion<{0?: string} | {1?: number}>;
expectTypeOf<keyof OptionalNumericKeys>().toBe<0 | 1>();
expectTypeOf<{}>().toBeAssignableTo<Pick<OptionalNumericKeys, 0>>();
expectTypeOf<Pick<OptionalNumericKeys, 0>[0]>().toBe<string | undefined>();
expectTypeOf<keyof ExclusifyUnion<{'0': string} | {'1': number}>>().toBe<'0' | '1'>();

// Signed and fractional numbers also have canonical string aliases; padded spellings remain distinct keys.
expectTypeOf<ExclusifyUnion<{[-2]: string} | {'-2': number}>>().toBe<{[-2]: string} | {'-2': number}>();
expectTypeOf<ExclusifyUnion<{1.5?: string} | {'1.5': number}>>().toBe<{1.5?: string} | {'1.5': number}>();
type NoncanonicalChoices = ExclusifyUnion<{1: string} | {'01': number}>;
expectTypeOf<{1: string}>().toBeAssignableTo<NoncanonicalChoices>();
expectTypeOf<{'01': number}>().toBeAssignableTo<NoncanonicalChoices>();
expectTypeOf<{1: string; '01': number}>().not.toBeAssignableTo<NoncanonicalChoices>();
expectTypeOf<keyof NoncanonicalChoices>().toBe<1 | '01'>();

// Symbols remain independent forbidden properties beside numeric aliases.
declare const uniqueChoice: unique symbol;
type SymbolChoice = ExclusifyUnion<NumericAliasAlternatives | {[uniqueChoice]: true}>;
expectTypeOf<{[uniqueChoice]: true}>().toBeAssignableTo<SymbolChoice>();
expectTypeOf<{0: string}>().toBeAssignableTo<SymbolChoice>();
expectTypeOf<{[uniqueChoice]: true; '0': number}>().not.toBeAssignableTo<SymbolChoice>();

// Value types and skipped primitive/collection members are preserved.
expectTypeOf<ExclusifyUnion<{0: any} | {'0': unknown}>>().toBe<{0: any} | {'0': unknown}>();
expectTypeOf<ExclusifyUnion<{0: never} | {'0': string}>>().toBe<{0: never} | {'0': string}>();
expectTypeOf<ExclusifyUnion<NumericAliasAlternatives | undefined>>().toBe<NumericAliasAlternatives | undefined>();
expectTypeOf<ExclusifyUnion<NumericAliasAlternatives | string[]>>().toBe<NumericAliasAlternatives | string[]>();

// Larger event unions keep cross-member fields exclusive and narrow by their discriminant.
type DispatchEvent =
	| {kind: 'load'; url: string}
	| {kind: 'save'; path: string}
	| {kind: 'move'; position: number}
	| {kind: 'cancel'; reason: string}
	| {kind: 'start'; startedAt: Date}
	| {kind: 'stop'; duration: number}
	| {kind: 'result'; data: unknown};
const movedDispatch: ExclusifyUnion<DispatchEvent> = {kind: 'move', position: 1};
expectTypeOf(movedDispatch.position).toBe<number>();
expectTypeOf(movedDispatch.url).toBe<undefined>();
const mixedDispatch = {kind: 'move' as const, position: 1, url: 'https://example.com'};
expectTypeOf(mixedDispatch).not.toBeAssignableTo<ExclusifyUnion<DispatchEvent>>();
expectTypeOf<{kind: 'move'; position: number; path: undefined}>().not.toBeAssignableTo<ExclusifyUnion<DispatchEvent>>();

function createDispatch<Value>(value: Value): ExclusifyUnion<{kind: 'value'; value: Value} | {kind: 'error'; error: Error}> {
	return {kind: 'value', value};
}

expectTypeOf(createDispatch({id: 1}).value).toBe<{id: number} | undefined>();

function readDispatch<Value>(event: ExclusifyUnion<{kind: 'value'; value: Value} | {kind: 'error'; error: Error}>): Value | undefined {
	return event.value;
}

declare function exclusiveValue<const Union>(value: Union): ExclusifyUnion<Union>;
declare const loadRemote: boolean;
const inferredSource = exclusiveValue(loadRemote ? {url: 'https://example.com'} as const : {path: 'config.json'} as const);
expectTypeOf(inferredSource.url).toBe<'https://example.com' | undefined>();
expectTypeOf(inferredSource.path).toBe<'config.json' | undefined>();
// @ts-expect-error An alternative's own readonly property stays readonly.
inferredSource.url = 'https://example.com';

// An alternative's index signature already owns the named key, so its own value must remain assignable.
const indexedStringChoice: ExclusifyUnion<Record<string, number> | {entry: string}> = {entry: 1};
const indexedNumberChoice: ExclusifyUnion<Record<number, string> | {0: number}> = {0: 'value'};
const indexedPatternChoice: ExclusifyUnion<{[key: `data-${string}`]: number} | {'data-id': string}> = {'data-id': 1};
const indexedSymbolChoice: ExclusifyUnion<{[key: symbol]: number} | {[uniqueChoice]: string}> = {[uniqueChoice]: 1};

// A numeric index owns canonical number spellings, while other numeric-looking keys stay independent and readable.
type NoncanonicalDictionaryChoice = ExclusifyUnion<Record<number, string> | {'01': number; '-0'?: number; '1.0'?: number}>;
declare const noncanonicalDictionaryChoice: NoncanonicalDictionaryChoice;
expectTypeOf(noncanonicalDictionaryChoice['01']).toBe<number | undefined>();
expectTypeOf(noncanonicalDictionaryChoice['-0']).toBe<number | undefined>();
expectTypeOf(noncanonicalDictionaryChoice['1.0']).toBe<number | undefined>();
expectTypeOf<keyof NoncanonicalDictionaryChoice>().toBe<'01' | '-0' | '1.0'>();
expectTypeOf<{'01': string}>().not.toBeAssignableTo<NoncanonicalDictionaryChoice>();

enum CoveredField {
	Zero = '0',
	Name = 'name',
}

const coveredEnumNumber: ExclusifyUnion<Record<number, string> | {[CoveredField.Zero]: number}> = {[CoveredField.Zero]: 'value'};
expectTypeOf(coveredEnumNumber[CoveredField.Zero]).toBe<string | undefined>();
const coveredEnumString: ExclusifyUnion<Record<string, number> | {[CoveredField.Name]: string}> = {[CoveredField.Name]: 1};
expectTypeOf(coveredEnumString[CoveredField.Name]).toBe<number | undefined>();

// A string enum key and its plain string spelling are the same property, so the enum member is not forbidden by its own alias.
type EnumAliasChoices = ExclusifyUnion<{[CoveredField.Name]: 1} | {name: 2; other: 1} | {third: true}>;
expectTypeOf<{[CoveredField.Name]: 1}>().toBeAssignableTo<EnumAliasChoices>();
expectTypeOf<{name: 2; other: 1}>().toBeAssignableTo<EnumAliasChoices>();
expectTypeOf<{third: true}>().toBeAssignableTo<EnumAliasChoices>();
expectTypeOf<{[CoveredField.Name]: 1; other: 1}>().not.toBeAssignableTo<EnumAliasChoices>();
expectTypeOf<{third: true; name: 2}>().not.toBeAssignableTo<EnumAliasChoices>();
expectTypeOf<{third: true; [CoveredField.Name]: 1}>().not.toBeAssignableTo<EnumAliasChoices>();

function coveredDictionary<Value>(value: Value): ExclusifyUnion<Record<string, Value> | {entry: Date}> {
	return {entry: value};
}

function _readUncoveredKey<Value>(value: ExclusifyUnion<Record<number, Value> | {note: string}>): string | undefined {
	return value.note;
}

expectTypeOf(coveredDictionary({id: 1}).entry).toBe<Date | {id: number}>();

// An explicitly undefined own field remains valid, while another member's key stays forbidden.
type UndefinedExclusiveChoice = ExclusifyUnion<{readonly name: string | undefined} | {count: number}>;
({name: undefined}) satisfies UndefinedExclusiveChoice;
expectTypeOf<{name: undefined; count: number}>().not.toBeAssignableTo<UndefinedExclusiveChoice>();
declare const undefinedExclusiveChoice: UndefinedExclusiveChoice;
expectTypeOf(undefinedExclusiveChoice.name).toBe<string | undefined>();
// @ts-expect-error The declared readonly field remains readonly after exclusifying its member.
undefinedExclusiveChoice.name = 'changed';

// Collection metadata belongs to the collection and must not enter the object transformation.
type CollectionBranch = WeakMap<symbol, number> & {collectionLabel: string | undefined; readonly metadata?: boolean};
expectTypeOf<ExclusifyUnion<CollectionBranch | {collectionLabel: 1; left: true} | {collectionLabel: 2; right: true}>>()
	.toBe<CollectionBranch | {collectionLabel: 1; left: true; right?: never} | {collectionLabel: 2; right: true; left?: never}>();

// Each route keeps its own declared key and rejects keys from the other routes.
type ExclusiveRouteName = `route-${DigitCharacter}${DigitCharacter}`;
type RouteAlternatives = {[Name in ExclusiveRouteName]: {kind: Name} & Record<Name, true>}[ExclusiveRouteName];
type ExclusiveRoutes = ExclusifyUnion<RouteAlternatives>;
expectTypeOf<keyof ExclusiveRoutes>().toBe<ExclusiveRouteName | 'kind'>();
expectTypeOf<ExclusiveRoutes['route-00']>().toBe<true | undefined>();
expectTypeOf<{kind: 'route-00'; 'route-00': true; 'route-99': true}>().not.toBeAssignableTo<ExclusiveRoutes>();
