import {expectTypeOf} from 'nz';
import type {
	CamelCasedProperties,
	CamelCasedPropertiesDeep,
	DelimiterCasedProperties,
	PascalCasedProperties,
	ScreamingSnakeCasedProperties,
	ScreamingSnakeCasedPropertiesDeep,
	SnakeCasedProperties,
} from '../index.d.ts';

declare const metadata: unique symbol;

type RefinedTuple = readonly [displayName: string, count?: number] & {readonly extraMetadata: true};
type Callable = ((value: string) => number) & {readonly callbackName: string};
type Passthrough = RefinedTuple | Callable;
type UnchangedKeys = {readonly [metadata]?: {keepName: 1}; 0: 'first'};
type RawValue = Passthrough | (UnchangedKeys & {readonly label_value?: {nestedName: 2}});

// Each shallow casing wrapper distributes across records and preserves callable and tuple refinements.
expectTypeOf<CamelCasedProperties<RawValue>>()
	.toBe<Passthrough | {readonly [metadata]?: {keepName: 1}; 0: 'first'; readonly labelValue?: {nestedName: 2}}>();
expectTypeOf<PascalCasedProperties<RawValue>>()
	.toBe<Passthrough | {readonly [metadata]?: {keepName: 1}; 0: 'first'; readonly LabelValue?: {nestedName: 2}}>();
expectTypeOf<ScreamingSnakeCasedProperties<RawValue>>()
	.toBe<Passthrough | {readonly [metadata]?: {keepName: 1}; 0: 'first'; readonly LABEL_VALUE?: {nestedName: 2}}>();
expectTypeOf<DelimiterCasedProperties<RawValue, '.'>>()
	.toBe<Passthrough | {readonly [metadata]?: {keepName: 1}; 0: 'first'; readonly 'label.value'?: {nestedName: 2}}>();

// Key casing must not erase the identity of an object that has no public keys.
declare class AccountToken {
	protected readonly account: true;
}

declare class WorkspaceToken {
	protected readonly workspace: true;
}

expectTypeOf<CamelCasedProperties<AccountToken>>().toBe<AccountToken>();
expectTypeOf<WorkspaceToken>().not.toBeAssignableTo<CamelCasedProperties<AccountToken>>();
expectTypeOf<ScreamingSnakeCasedPropertiesDeep<{account_name: AccountToken}>>().toBe<{ACCOUNT_NAME: AccountToken}>();
expectTypeOf<'text'>().not.toBeAssignableTo<CamelCasedPropertiesDeep<object>>();

// Explicit number splitting can restore the separator in a numeric key across two casing operations.
type NumberedSettings = {readonly region_12?: string};
expectTypeOf<SnakeCasedProperties<CamelCasedProperties<NumberedSettings>, {splitOnNumbers: true}>>().toBe<NumberedSettings>();
