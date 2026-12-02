import {expectTypeOf} from 'nz';
import type {StringRepeat, StringSlice, Tagged} from '../index.d.ts';

expectTypeOf<StringSlice<'abcde'>>().toBe<'abcde'>();

enum FieldName {
	Name = 'name',
}

expectTypeOf<StringSlice<FieldName.Name, 0>>().toBe<'name'>();
expectTypeOf<StringSlice<'abcde', 0, -1>>().toBe<'abcd'>();
expectTypeOf<StringSlice<'abcde', 1, -1>>().toBe<'bcd'>();
expectTypeOf<StringSlice<'abcde', 1, 2>>().toBe<'b'>();
expectTypeOf<StringSlice<'abcde', 1, 3>>().toBe<'bc'>();
expectTypeOf<StringSlice<'abcde', -100, -1>>().toBe<'abcd'>();
expectTypeOf<StringSlice<'abcde', -100, -3>>().toBe<'ab'>();
expectTypeOf<StringSlice<'abcde', 3, 100>>().toBe<'de'>();
expectTypeOf<StringSlice<'abcde', 1, 1>>().toBe<''>();
expectTypeOf<StringSlice<'abcde', 100, 1>>().toBe<''>();
expectTypeOf<string>().toBe<StringSlice<string>>();
expectTypeOf<string>().toBe<StringSlice<string, 1>>();
expectTypeOf<string>().toBe<StringSlice<string, 1, 2>>();

// Unions
// String is union
expectTypeOf<'012' | 'abcd'>().toBe<StringSlice<'012' | 'abcd', 0>>(); // Positive start, no end
expectTypeOf<'12' | 'cd'>().toBe<StringSlice<'012' | 'abcd', -2>>(); // Negative start, no end
expectTypeOf<'01' | 'ab'>().toBe<StringSlice<'012' | 'abcd', 0, 2>>(); // Positive start, positive end
expectTypeOf<'1' | 'c'>().toBe<StringSlice<'012' | 'abcd', -2, -1>>(); // Negative start, negative end
expectTypeOf<'01' | 'b'>().toBe<StringSlice<'012' | 'abcd', -3, 2>>(); // Negative start, positive end
expectTypeOf<'1' | 'bc'>().toBe<StringSlice<'012' | 'abcd', 1, -1>>(); // Positive start, negative end

// Start is union
expectTypeOf<'123' | '23'>().toBe<StringSlice<'0123', 1 | -2>>(); // Positive/Negative start, no end
expectTypeOf<'2' | '12'>().toBe<StringSlice<'0123', 2 | -3, 3>>(); // Positive/Negative start, positive end
expectTypeOf<'2' | '012'>().toBe<StringSlice<'0123', 0 | -2, -1>>(); // Positive/Negative start, negative end

// End is union
expectTypeOf<'0' | '01'>().toBe<StringSlice<'0123', 0, 1 | -2>>(); // Positive start, positive/negative end
expectTypeOf<'' | '2'>().toBe<StringSlice<'0123', -2, 2 | -1>>(); // Negative start, positive/negative end

// Array and start are unions
expectTypeOf<'12' | '2' | 'bcd' | 'd'>().toBe<StringSlice<'012' | 'abcd', 1 | -1>>(); // Positive/Negative start, no end
expectTypeOf<'1' | 'b' | ''>().toBe<StringSlice<'012' | 'abcd', 1 | -2, 2>>(); // Positive/Negative start, positive end
expectTypeOf<'01' | '1' | 'abc' | 'c'>().toBe<StringSlice<'012' | 'abcd', 0 | -2, -1>>(); // Positive/Negative start, negative end

// Array and end are unions
expectTypeOf<'2' | '' | 'c'>().toBe<StringSlice<'012' | 'abcd', 2, 3 | -1>>(); // Positive start, positive/negative end
expectTypeOf<'012' | '0' | 'bc' | 'b'>().toBe<StringSlice<'012' | 'abcd', -3, 3 | -2>>(); // Negative start, positive/negative end

// Start and end are unions
// Positive/Negative start, positive/negative end
expectTypeOf<'01' | '012' | '' | '1' | '12'>().toBe<StringSlice<'0123', -5 | 0 | 1, -2 | 0 | 3>>();

// Array, start and end are unions
// Positive/Negative start, positive/negative end
expectTypeOf<'1' | '12' | '01' | '012' | 'abcd' | 'abc' | 'bc' | 'bcd'>().toBe<StringSlice<'012' | 'abcd', 1 | -4, 4 | -1>>();

// A long string does not hit the recursion limit.
expectTypeOf<StringSlice<StringRepeat<'a', 200>, 1>>().toBe<StringRepeat<'a', 199>>();

// These ranges are empty for every possible string, even when its text is unknown.
expectTypeOf<StringSlice<string, 0, 0>>().toBe<''>();
expectTypeOf<StringSlice<string, 2, 1>>().toBe<''>();
expectTypeOf<StringSlice<string, never, 0>>().toBe<''>();

expectTypeOf<StringSlice<string, 3, 3>>().toBe<''>();
expectTypeOf<StringSlice<string, 100, 1>>().toBe<''>();
expectTypeOf<StringSlice<string, 0 | 1 | 2, 0>>().toBe<''>();
expectTypeOf<StringSlice<string, 2, 0 | 1 | 2>>().toBe<''>();
expectTypeOf<StringSlice<string, 1, 2>>().toBe<string>();
expectTypeOf<StringSlice<string, -2, -1>>().toBe<string>();
expectTypeOf<StringSlice<string, 1, number>>().toBe<string>();
expectTypeOf<StringSlice<Tagged<string, 'Text'>, 2, 1>>().toBe<''>();
expectTypeOf<StringSlice<`prefix${string}`, 2, 1>>().toBe<''>();
expectTypeOf<StringSlice<'abc' | `prefix${string}`, 1, 1>>().toBe<''>();
expectTypeOf<StringSlice<string, any, any>>().toBe<string>();
expectTypeOf<StringSlice<'abc', any>>().toBe<string>();
expectTypeOf<StringSlice<'abc', 1, any>>().toBe<string>();
expectTypeOf<StringSlice<'abc', any, 0>>().toBe<''>();
expectTypeOf<StringSlice<any>>().toBe<string>();
expectTypeOf<StringSlice<any, 0, 0>>().toBe<string>();
expectTypeOf<StringSlice<never, 0, 0>>().toBe<never>();
// @ts-expect-error
expectTypeOf<StringSlice<unknown, 0, 0>>();

// A small slice can cross a marker inside a long literal.
type LongCharacterText = `${StringRepeat<'a', 600>}X${StringRepeat<'b', 600>}`;
expectTypeOf<StringSlice<LongCharacterText, 599, 602>>().toBe<'aXb'>();

expectTypeOf<StringSlice<LongCharacterText, -601, -600>>().toBe<'X'>();
expectTypeOf<StringSlice<LongCharacterText | 'short', 599, 602>>().toBe<'aXb' | ''>();

// Bounded ranges stop before the rest of the text, even when it exceeds the tuple traversal budget.
type VeryLongText = `${LongCharacterText}${StringRepeat<'b', 9800>}`;
expectTypeOf<StringSlice<VeryLongText, never, 3>>().toBe<'aaa'>();
expectTypeOf<StringSlice<VeryLongText, 599, 612>>().toBe<`aX${StringRepeat<'b', 11>}`>();
expectTypeOf<StringSlice<VeryLongText | 'short', 599 | 600, 602>>().toBe<'aXb' | 'Xb' | ''>();

// Negative offsets into a long literal still resolve to the exact tail, with or without an end.
type LongEventLine = `${StringRepeat<'prefix:', 420>}event:ready.json`;
expectTypeOf<StringSlice<LongEventLine, -16, -5>>().toBe<'event:ready'>();
expectTypeOf<StringSlice<LongEventLine, -5>>().toBe<'.json'>();
expectTypeOf<StringSlice<LongEventLine, -5, -12>>().toBe<''>();
expectTypeOf<StringSlice<'abc' | 'z', -4 | -2, -1>>().toBe<'ab' | 'b' | ''>();

type PaddedLog = `__${LongEventLine}__`;
expectTypeOf<StringSlice<PaddedLog, 2, -2>>().toBe<LongEventLine>();
expectTypeOf<StringSlice<PaddedLog, 2>>().toBe<`${LongEventLine}__`>();
expectTypeOf<StringSlice<'header' | 'id', 1 | -2, -1>>().toBe<'eade' | 'e' | 'i' | ''>();
expectTypeOf<StringSlice<'abc', -20, 2>>().toBe<'ab'>();
expectTypeOf<StringSlice<'abc', -2, 20>>().toBe<'bc'>();
expectTypeOf<StringSlice<'abc', 20, -1>>().toBe<''>();

declare function sliceText<Text extends string, Start extends number, End extends number>(text: Text, start: Start, end: End): StringSlice<Text, Start, End>;
declare const longSliceInput: LongCharacterText;
const inferredLongSlice = sliceText(longSliceInput, 599, 602);
expectTypeOf(inferredLongSlice).toBe<'aXb'>();
expectTypeOf(inferredLongSlice).not.toBeAssignableTo<'aaa'>();

// Slicing preserves combining marks and line endings without normalizing the text.
expectTypeOf<StringSlice<'cafe\u{301}', -1>>().toBe<'\u{301}'>();
expectTypeOf<StringSlice<'cafe\u{301}', 3, 5>>().toBe<'e\u{301}'>();
expectTypeOf<StringSlice<'a\r\nb', 1, 3>>().toBe<'\r\n'>();
expectTypeOf<StringSlice<'日本語', -2, -1>>().toBe<'本'>();
expectTypeOf<StringSlice<`${StringRepeat<'ab', 520>}\u{DC00}\u{D800}z`, -3, -1>>().toBe<'\u{DC00}\u{D800}'>();

// Enum offsets retain exact inference through the array-slicing implementation.
enum TextOffset {
	ContentStart = 2,
	ContentEnd = -1,
}
expectTypeOf(sliceText('xxpayload!', TextOffset.ContentStart, TextOffset.ContentEnd)).toBe<'payload'>();
expectTypeOf<StringSlice<'xxpayload!', TextOffset.ContentStart, TextOffset.ContentStart>>().toBe<''>();

// Brands describe complete values. The sliced text uses the same offsets as its underlying string.
expectTypeOf<StringSlice<Tagged<PaddedLog, 'Frame'>, Tagged<2, 'Offset'>, Tagged<-2, 'Offset'>>>().toBe<LongEventLine>();
expectTypeOf<StringSlice<Tagged<Tagged<PaddedLog, 'Frame'>, 'Verified'>, 2, 8>>().toBe<'prefix'>();
expectTypeOf<StringSlice<Tagged<PaddedLog, 'Frame'> | '<<ready>>', 2, -2>>().toBe<LongEventLine | 'ready'>();
expectTypeOf<StringSlice<Tagged<string, 'Message'>, 3, 0>>().toBe<''>();

// Long literal slices stay precise on either side of the small-offset counter.
type MessagePayload = `${StringRepeat<'x', 1900>}header${StringRepeat<'y', 800>}tail`;
expectTypeOf<StringSlice<MessagePayload, 1900, 1906>>().toBe<'header'>();
expectTypeOf<StringSlice<MessagePayload, 2706, 2850>>().toBe<'tail'>();
expectTypeOf<StringSlice<MessagePayload, 2708>>().toBe<'il'>();
expectTypeOf<StringSlice<Tagged<MessagePayload, 'Payload'>, -2710, -2708>>().toBe<'xx'>();
expectTypeOf<StringSlice<'short', 0 | 2500, 2000>>().toBe<'' | 'short'>();
expectTypeOf<StringSlice<'short', -2500, 3>>().toBe<'sho'>();
