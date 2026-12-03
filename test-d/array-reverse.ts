import {expectTypeOf} from 'nz';
import type {ArrayReverse} from '../source/array-reverse.d.ts';
import type {FixedLengthArray} from '../source/fixed-length-array.d.ts';
import type {Tagged} from '../source/tagged.d.ts';
import type {TupleOf} from '../source/tuple-of.d.ts';
import type {IntRange} from '../source/int-range.d.ts';

// Empty & single-element tuples
expectTypeOf<ArrayReverse<[]>>().toBe<[]>();
expectTypeOf<ArrayReverse<readonly []>>().toBe<readonly []>();
expectTypeOf<ArrayReverse<[string]>>().toBe<[string]>();
expectTypeOf<ArrayReverse<readonly [number]>>().toBe<readonly [number]>();
expectTypeOf<ArrayReverse<[any]>>().toBe<[any]>();
expectTypeOf<ArrayReverse<[never]>>().toBe<[never]>();

// Only required elements
expectTypeOf<ArrayReverse<[1, 2, 3]>>().toBe<[3, 2, 1]>();
expectTypeOf<ArrayReverse<readonly [bigint, boolean, number, string]>>().toBe<readonly [string, number, boolean, bigint]>();
expectTypeOf<ArrayReverse<['c' | 3, 2, 'a' | 1]>>().toBe<['a' | 1, 2, 'c' | 3]>();

// Required and rest element
expectTypeOf<ArrayReverse<readonly [1, 2, 3, ...string[]]>>().toBe<readonly [...string[], 3, 2, 1]>(); // Rest element at the end
expectTypeOf<ArrayReverse<[1, 2, 3, ...boolean[], 'x', 'y', 'z']>>().toBe<['z', 'y', 'x', ...boolean[], 3, 2, 1]>(); // Rest element in the middle
expectTypeOf<ArrayReverse<readonly [...bigint[], string]>>().toBe<readonly [string, ...bigint[]]>(); // Rest element at the start

// Required and optional elements
expectTypeOf<ArrayReverse<[1, 2, 3?]>>().toBe<[3, 2, 1] | [2, 1]>();
expectTypeOf<ArrayReverse<readonly [1, 2?, 3?]>>().toBe<readonly [3, 2, 1] | readonly [2, 1] | readonly [1]>();
// A dense tuple cannot have a present `never` position or any positions after it.
expectTypeOf<ArrayReverse<readonly [1, never?, 2?]>>().toBe<readonly [1]>();
expectTypeOf<ArrayReverse<[1, 2?, never?, ...string[]]>>().toBe<[1] | [2, 1]>();
expectTypeOf<ArrayReverse<readonly [1, undefined?]>>().toBe<readonly [1] | readonly [undefined, 1]>();
expectTypeOf<ArrayReverse<[string, number, bigint?, boolean?, number?]>>().toBe<[number, boolean, bigint, number, string] | [boolean, bigint, number, string] | [bigint, number, string] | [number, string]>();

// Only optional elements
expectTypeOf<ArrayReverse<['a'?]>>().toBe<['a'] | []>();
expectTypeOf<ArrayReverse<readonly [{data: string[]}?]>>().toBe<readonly [{data: string[]}] | readonly []>();
expectTypeOf<ArrayReverse<[string?, boolean?, bigint?]>>().toBe<[bigint, boolean, string] | [boolean, string] | [string] | []>();

// Required, optional, and rest element
expectTypeOf<ArrayReverse<[1, 2, 3?, ...string[]]>>().toBe<[...string[], 3, 2, 1] | [2, 1]>();
expectTypeOf<ArrayReverse<readonly [number, string?, ...string[]]>>().toBe<readonly [...string[], string, number] | readonly [number]>();

// Optional and rest element
expectTypeOf<ArrayReverse<readonly [1?, ...string[]]>>().toBe<readonly [...string[], 1] | readonly []>();
expectTypeOf<ArrayReverse<[1?, 2?, 3?, ...number[]]>>().toBe<[...number[], 3, 2, 1] | [2, 1] | [1] | []>();

// Nested tuples
expectTypeOf<ArrayReverse<[[1, 2], [3, 4], 5, 6]>>().toBe<[6, 5, [3, 4], [1, 2]]>();
expectTypeOf<ArrayReverse<[Array<{x: string}>, Array<{y: string}>]>>().toBe<[Array<{y: string}>, Array<{x: string}>]>();
expectTypeOf<ArrayReverse<[[1, 2]?, 3?]>>().toBe<[3, [1, 2]] | [[1, 2]] | []>();

// Unions
expectTypeOf<ArrayReverse<[1, 2, 3] | readonly ['a', 'b']>>().toBe<[3, 2, 1] | readonly ['b', 'a']>();
expectTypeOf<ArrayReverse<readonly [string, number] | number[]>>().toBe<readonly [number, string] | number[]>();
expectTypeOf<ArrayReverse<readonly [1, 2?, 3?] | ['a'?, 'b'?] | [string, number]>>().toBe<readonly [3, 2, 1] | readonly [2, 1] | readonly [1] | ['b', 'a'] | ['a'] | [] | [number, string]>();

// Labelled tuples
expectTypeOf<ArrayReverse<[x: number, y: number]>>().toBe<[number, number]>();
expectTypeOf<ArrayReverse<readonly [x: string, y?: number]>>().toBe<readonly [number, string] | readonly [string]>();
expectTypeOf<ArrayReverse<[x: string, ...rest: number[]]>>().toBe<[...number[], string]>();

// Non-tuple arrays
expectTypeOf<ArrayReverse<string[]>>().toBe<string[]>();
expectTypeOf<ArrayReverse<readonly number[]>>().toBe<readonly number[]>();
expectTypeOf<ArrayReverse<ReadonlyArray<number | bigint>>>().toBe<ReadonlyArray<number | bigint>>();
expectTypeOf<ArrayReverse<any[]>>().toBe<any[]>();
expectTypeOf<ArrayReverse<never[]>>().toBe<never[]>();

// Long Tuples
type FirstFiftyIntegers = [
	1, 2, 3, 4, 5, 6, 7, 8, 9, 10,
	11, 12, 13, 14, 15, 16, 17, 18, 19, 20,
	21, 22, 23, 24, 25, 26, 27, 28, 29, 30,
	31, 32, 33, 34, 35, 36, 37, 38, 39, 40,
	41, 42, 43, 44, 45, 46, 47, 48, 49, 50,
];

type FirstFiftyIntegersReversed = [
	50, 49, 48, 47, 46, 45, 44, 43, 42, 41,
	40, 39, 38, 37, 36, 35, 34, 33, 32, 31,
	30, 29, 28, 27, 26, 25, 24, 23, 22, 21,
	20, 19, 18, 17, 16, 15, 14, 13, 12, 11,
	10, 9, 8, 7, 6, 5, 4, 3, 2, 1,
];

expectTypeOf<ArrayReverse<FirstFiftyIntegers>>().toBe<FirstFiftyIntegersReversed>();

expectTypeOf<ArrayReverse<Partial<TupleOf<50, number>>>>().toBe<TupleOf<IntRange<0, 51>, number>>();

type FirstNineHundredNinetyNineIntegers = [
	1, 2, 3, 4, 5, 6, 7, 8, 9, 10,
	11, 12, 13, 14, 15, 16, 17, 18, 19, 20,
	21, 22, 23, 24, 25, 26, 27, 28, 29, 30,
	31, 32, 33, 34, 35, 36, 37, 38, 39, 40,
	41, 42, 43, 44, 45, 46, 47, 48, 49, 50,
	51, 52, 53, 54, 55, 56, 57, 58, 59, 60,
	61, 62, 63, 64, 65, 66, 67, 68, 69, 70,
	71, 72, 73, 74, 75, 76, 77, 78, 79, 80,
	81, 82, 83, 84, 85, 86, 87, 88, 89, 90,
	91, 92, 93, 94, 95, 96, 97, 98, 99, 100,
	101, 102, 103, 104, 105, 106, 107, 108, 109, 110,
	111, 112, 113, 114, 115, 116, 117, 118, 119, 120,
	121, 122, 123, 124, 125, 126, 127, 128, 129, 130,
	131, 132, 133, 134, 135, 136, 137, 138, 139, 140,
	141, 142, 143, 144, 145, 146, 147, 148, 149, 150,
	151, 152, 153, 154, 155, 156, 157, 158, 159, 160,
	161, 162, 163, 164, 165, 166, 167, 168, 169, 170,
	171, 172, 173, 174, 175, 176, 177, 178, 179, 180,
	181, 182, 183, 184, 185, 186, 187, 188, 189, 190,
	191, 192, 193, 194, 195, 196, 197, 198, 199, 200,
	201, 202, 203, 204, 205, 206, 207, 208, 209, 210,
	211, 212, 213, 214, 215, 216, 217, 218, 219, 220,
	221, 222, 223, 224, 225, 226, 227, 228, 229, 230,
	231, 232, 233, 234, 235, 236, 237, 238, 239, 240,
	241, 242, 243, 244, 245, 246, 247, 248, 249, 250,
	251, 252, 253, 254, 255, 256, 257, 258, 259, 260,
	261, 262, 263, 264, 265, 266, 267, 268, 269, 270,
	271, 272, 273, 274, 275, 276, 277, 278, 279, 280,
	281, 282, 283, 284, 285, 286, 287, 288, 289, 290,
	291, 292, 293, 294, 295, 296, 297, 298, 299, 300,
	301, 302, 303, 304, 305, 306, 307, 308, 309, 310,
	311, 312, 313, 314, 315, 316, 317, 318, 319, 320,
	321, 322, 323, 324, 325, 326, 327, 328, 329, 330,
	331, 332, 333, 334, 335, 336, 337, 338, 339, 340,
	341, 342, 343, 344, 345, 346, 347, 348, 349, 350,
	351, 352, 353, 354, 355, 356, 357, 358, 359, 360,
	361, 362, 363, 364, 365, 366, 367, 368, 369, 370,
	371, 372, 373, 374, 375, 376, 377, 378, 379, 380,
	381, 382, 383, 384, 385, 386, 387, 388, 389, 390,
	391, 392, 393, 394, 395, 396, 397, 398, 399, 400,
	401, 402, 403, 404, 405, 406, 407, 408, 409, 410,
	411, 412, 413, 414, 415, 416, 417, 418, 419, 420,
	421, 422, 423, 424, 425, 426, 427, 428, 429, 430,
	431, 432, 433, 434, 435, 436, 437, 438, 439, 440,
	441, 442, 443, 444, 445, 446, 447, 448, 449, 450,
	451, 452, 453, 454, 455, 456, 457, 458, 459, 460,
	461, 462, 463, 464, 465, 466, 467, 468, 469, 470,
	471, 472, 473, 474, 475, 476, 477, 478, 479, 480,
	481, 482, 483, 484, 485, 486, 487, 488, 489, 490,
	491, 492, 493, 494, 495, 496, 497, 498, 499, 500,
	501, 502, 503, 504, 505, 506, 507, 508, 509, 510,
	511, 512, 513, 514, 515, 516, 517, 518, 519, 520,
	521, 522, 523, 524, 525, 526, 527, 528, 529, 530,
	531, 532, 533, 534, 535, 536, 537, 538, 539, 540,
	541, 542, 543, 544, 545, 546, 547, 548, 549, 550,
	551, 552, 553, 554, 555, 556, 557, 558, 559, 560,
	561, 562, 563, 564, 565, 566, 567, 568, 569, 570,
	571, 572, 573, 574, 575, 576, 577, 578, 579, 580,
	581, 582, 583, 584, 585, 586, 587, 588, 589, 590,
	591, 592, 593, 594, 595, 596, 597, 598, 599, 600,
	601, 602, 603, 604, 605, 606, 607, 608, 609, 610,
	611, 612, 613, 614, 615, 616, 617, 618, 619, 620,
	621, 622, 623, 624, 625, 626, 627, 628, 629, 630,
	631, 632, 633, 634, 635, 636, 637, 638, 639, 640,
	641, 642, 643, 644, 645, 646, 647, 648, 649, 650,
	651, 652, 653, 654, 655, 656, 657, 658, 659, 660,
	661, 662, 663, 664, 665, 666, 667, 668, 669, 670,
	671, 672, 673, 674, 675, 676, 677, 678, 679, 680,
	681, 682, 683, 684, 685, 686, 687, 688, 689, 690,
	691, 692, 693, 694, 695, 696, 697, 698, 699, 700,
	701, 702, 703, 704, 705, 706, 707, 708, 709, 710,
	711, 712, 713, 714, 715, 716, 717, 718, 719, 720,
	721, 722, 723, 724, 725, 726, 727, 728, 729, 730,
	731, 732, 733, 734, 735, 736, 737, 738, 739, 740,
	741, 742, 743, 744, 745, 746, 747, 748, 749, 750,
	751, 752, 753, 754, 755, 756, 757, 758, 759, 760,
	761, 762, 763, 764, 765, 766, 767, 768, 769, 770,
	771, 772, 773, 774, 775, 776, 777, 778, 779, 780,
	781, 782, 783, 784, 785, 786, 787, 788, 789, 790,
	791, 792, 793, 794, 795, 796, 797, 798, 799, 800,
	801, 802, 803, 804, 805, 806, 807, 808, 809, 810,
	811, 812, 813, 814, 815, 816, 817, 818, 819, 820,
	821, 822, 823, 824, 825, 826, 827, 828, 829, 830,
	831, 832, 833, 834, 835, 836, 837, 838, 839, 840,
	841, 842, 843, 844, 845, 846, 847, 848, 849, 850,
	851, 852, 853, 854, 855, 856, 857, 858, 859, 860,
	861, 862, 863, 864, 865, 866, 867, 868, 869, 870,
	871, 872, 873, 874, 875, 876, 877, 878, 879, 880,
	881, 882, 883, 884, 885, 886, 887, 888, 889, 890,
	891, 892, 893, 894, 895, 896, 897, 898, 899, 900,
	901, 902, 903, 904, 905, 906, 907, 908, 909, 910,
	911, 912, 913, 914, 915, 916, 917, 918, 919, 920,
	921, 922, 923, 924, 925, 926, 927, 928, 929, 930,
	931, 932, 933, 934, 935, 936, 937, 938, 939, 940,
	941, 942, 943, 944, 945, 946, 947, 948, 949, 950,
	951, 952, 953, 954, 955, 956, 957, 958, 959, 960,
	961, 962, 963, 964, 965, 966, 967, 968, 969, 970,
	971, 972, 973, 974, 975, 976, 977, 978, 979, 980,
	981, 982, 983, 984, 985, 986, 987, 988, 989, 990,
	991, 992, 993, 994, 995, 996, 997, 998, 999,
];

type FirstNineHundredNinetyNineIntegersReversed = [
	999, 998, 997, 996, 995, 994, 993, 992, 991, 990,
	989, 988, 987, 986, 985, 984, 983, 982, 981, 980,
	979, 978, 977, 976, 975, 974, 973, 972, 971, 970,
	969, 968, 967, 966, 965, 964, 963, 962, 961, 960,
	959, 958, 957, 956, 955, 954, 953, 952, 951, 950,
	949, 948, 947, 946, 945, 944, 943, 942, 941, 940,
	939, 938, 937, 936, 935, 934, 933, 932, 931, 930,
	929, 928, 927, 926, 925, 924, 923, 922, 921, 920,
	919, 918, 917, 916, 915, 914, 913, 912, 911, 910,
	909, 908, 907, 906, 905, 904, 903, 902, 901, 900,
	899, 898, 897, 896, 895, 894, 893, 892, 891, 890,
	889, 888, 887, 886, 885, 884, 883, 882, 881, 880,
	879, 878, 877, 876, 875, 874, 873, 872, 871, 870,
	869, 868, 867, 866, 865, 864, 863, 862, 861, 860,
	859, 858, 857, 856, 855, 854, 853, 852, 851, 850,
	849, 848, 847, 846, 845, 844, 843, 842, 841, 840,
	839, 838, 837, 836, 835, 834, 833, 832, 831, 830,
	829, 828, 827, 826, 825, 824, 823, 822, 821, 820,
	819, 818, 817, 816, 815, 814, 813, 812, 811, 810,
	809, 808, 807, 806, 805, 804, 803, 802, 801, 800,
	799, 798, 797, 796, 795, 794, 793, 792, 791, 790,
	789, 788, 787, 786, 785, 784, 783, 782, 781, 780,
	779, 778, 777, 776, 775, 774, 773, 772, 771, 770,
	769, 768, 767, 766, 765, 764, 763, 762, 761, 760,
	759, 758, 757, 756, 755, 754, 753, 752, 751, 750,
	749, 748, 747, 746, 745, 744, 743, 742, 741, 740,
	739, 738, 737, 736, 735, 734, 733, 732, 731, 730,
	729, 728, 727, 726, 725, 724, 723, 722, 721, 720,
	719, 718, 717, 716, 715, 714, 713, 712, 711, 710,
	709, 708, 707, 706, 705, 704, 703, 702, 701, 700,
	699, 698, 697, 696, 695, 694, 693, 692, 691, 690,
	689, 688, 687, 686, 685, 684, 683, 682, 681, 680,
	679, 678, 677, 676, 675, 674, 673, 672, 671, 670,
	669, 668, 667, 666, 665, 664, 663, 662, 661, 660,
	659, 658, 657, 656, 655, 654, 653, 652, 651, 650,
	649, 648, 647, 646, 645, 644, 643, 642, 641, 640,
	639, 638, 637, 636, 635, 634, 633, 632, 631, 630,
	629, 628, 627, 626, 625, 624, 623, 622, 621, 620,
	619, 618, 617, 616, 615, 614, 613, 612, 611, 610,
	609, 608, 607, 606, 605, 604, 603, 602, 601, 600,
	599, 598, 597, 596, 595, 594, 593, 592, 591, 590,
	589, 588, 587, 586, 585, 584, 583, 582, 581, 580,
	579, 578, 577, 576, 575, 574, 573, 572, 571, 570,
	569, 568, 567, 566, 565, 564, 563, 562, 561, 560,
	559, 558, 557, 556, 555, 554, 553, 552, 551, 550,
	549, 548, 547, 546, 545, 544, 543, 542, 541, 540,
	539, 538, 537, 536, 535, 534, 533, 532, 531, 530,
	529, 528, 527, 526, 525, 524, 523, 522, 521, 520,
	519, 518, 517, 516, 515, 514, 513, 512, 511, 510,
	509, 508, 507, 506, 505, 504, 503, 502, 501, 500,
	499, 498, 497, 496, 495, 494, 493, 492, 491, 490,
	489, 488, 487, 486, 485, 484, 483, 482, 481, 480,
	479, 478, 477, 476, 475, 474, 473, 472, 471, 470,
	469, 468, 467, 466, 465, 464, 463, 462, 461, 460,
	459, 458, 457, 456, 455, 454, 453, 452, 451, 450,
	449, 448, 447, 446, 445, 444, 443, 442, 441, 440,
	439, 438, 437, 436, 435, 434, 433, 432, 431, 430,
	429, 428, 427, 426, 425, 424, 423, 422, 421, 420,
	419, 418, 417, 416, 415, 414, 413, 412, 411, 410,
	409, 408, 407, 406, 405, 404, 403, 402, 401, 400,
	399, 398, 397, 396, 395, 394, 393, 392, 391, 390,
	389, 388, 387, 386, 385, 384, 383, 382, 381, 380,
	379, 378, 377, 376, 375, 374, 373, 372, 371, 370,
	369, 368, 367, 366, 365, 364, 363, 362, 361, 360,
	359, 358, 357, 356, 355, 354, 353, 352, 351, 350,
	349, 348, 347, 346, 345, 344, 343, 342, 341, 340,
	339, 338, 337, 336, 335, 334, 333, 332, 331, 330,
	329, 328, 327, 326, 325, 324, 323, 322, 321, 320,
	319, 318, 317, 316, 315, 314, 313, 312, 311, 310,
	309, 308, 307, 306, 305, 304, 303, 302, 301, 300,
	299, 298, 297, 296, 295, 294, 293, 292, 291, 290,
	289, 288, 287, 286, 285, 284, 283, 282, 281, 280,
	279, 278, 277, 276, 275, 274, 273, 272, 271, 270,
	269, 268, 267, 266, 265, 264, 263, 262, 261, 260,
	259, 258, 257, 256, 255, 254, 253, 252, 251, 250,
	249, 248, 247, 246, 245, 244, 243, 242, 241, 240,
	239, 238, 237, 236, 235, 234, 233, 232, 231, 230,
	229, 228, 227, 226, 225, 224, 223, 222, 221, 220,
	219, 218, 217, 216, 215, 214, 213, 212, 211, 210,
	209, 208, 207, 206, 205, 204, 203, 202, 201, 200,
	199, 198, 197, 196, 195, 194, 193, 192, 191, 190,
	189, 188, 187, 186, 185, 184, 183, 182, 181, 180,
	179, 178, 177, 176, 175, 174, 173, 172, 171, 170,
	169, 168, 167, 166, 165, 164, 163, 162, 161, 160,
	159, 158, 157, 156, 155, 154, 153, 152, 151, 150,
	149, 148, 147, 146, 145, 144, 143, 142, 141, 140,
	139, 138, 137, 136, 135, 134, 133, 132, 131, 130,
	129, 128, 127, 126, 125, 124, 123, 122, 121, 120,
	119, 118, 117, 116, 115, 114, 113, 112, 111, 110,
	109, 108, 107, 106, 105, 104, 103, 102, 101, 100,
	99, 98, 97, 96, 95, 94, 93, 92, 91, 90,
	89, 88, 87, 86, 85, 84, 83, 82, 81, 80,
	79, 78, 77, 76, 75, 74, 73, 72, 71, 70,
	69, 68, 67, 66, 65, 64, 63, 62, 61, 60,
	59, 58, 57, 56, 55, 54, 53, 52, 51, 50,
	49, 48, 47, 46, 45, 44, 43, 42, 41, 40,
	39, 38, 37, 36, 35, 34, 33, 32, 31, 30,
	29, 28, 27, 26, 25, 24, 23, 22, 21, 20,
	19, 18, 17, 16, 15, 14, 13, 12, 11, 10,
	9, 8, 7, 6, 5, 4, 3, 2, 1,
];

expectTypeOf<ArrayReverse<FirstNineHundredNinetyNineIntegers>>().toBe<FirstNineHundredNinetyNineIntegersReversed>();

// Boundary cases
expectTypeOf<ArrayReverse<never>>().toBe<never>();
expectTypeOf<ArrayReverse<any>>().toBe<any>();

// Required-prefix boundaries and optional/rest fallbacks retain their exact order.
expectTypeOf<ArrayReverse<[1, 2, 3, 4]>>().toBe<[4, 3, 2, 1]>();
expectTypeOf<ArrayReverse<[1, 2, 3, 4, 5]>>().toBe<[5, 4, 3, 2, 1]>();
expectTypeOf<ArrayReverse<[1, 2, 3, 4, 5, 6]>>().toBe<[6, 5, 4, 3, 2, 1]>();
expectTypeOf<ArrayReverse<[1, 2, 3, 4, 5, 6, 7, 8, 9]>>().toBe<[9, 8, 7, 6, 5, 4, 3, 2, 1]>();
expectTypeOf<ArrayReverse<[1, 2, 3, 4, 5, 6, 7, 8, 9, 10]>>().toBe<[10, 9, 8, 7, 6, 5, 4, 3, 2, 1]>();
expectTypeOf<ArrayReverse<[1, 2, 3, 4, 5, 6, 7, 8, 9, 10, 11]>>().toBe<[11, 10, 9, 8, 7, 6, 5, 4, 3, 2, 1]>();
expectTypeOf<ArrayReverse<[undefined, 2 | undefined, unknown, never, any, 6]>>().toBe<[6, any, never, unknown, 2 | undefined, undefined]>();
expectTypeOf<ArrayReverse<[1, 2, 3, 4, 5?]>>().toBe<[4, 3, 2, 1] | [5, 4, 3, 2, 1]>();
expectTypeOf<ArrayReverse<readonly [1, 2, 3, 4, 5, (6 | undefined)?]>>().toBe<readonly [5, 4, 3, 2, 1] | readonly [6 | undefined, 5, 4, 3, 2, 1]>();
expectTypeOf<ArrayReverse<readonly [1, 2, 3, 4, 5, ...string[], 'last']>>().toBe<readonly ['last', ...string[], 5, 4, 3, 2, 1]>();
expectTypeOf<ArrayReverse<[1, 2, 3, 4, 5, 6?, ...boolean[]]>>().toBe<[5, 4, 3, 2, 1] | [...boolean[], 6, 5, 4, 3, 2, 1]>();
expectTypeOf<ArrayReverse<[...string[], 1, 2, 3, 4, 5, 6]>>().toBe<[6, 5, 4, 3, 2, 1, ...string[]]>();

type CoordinateMetadata = readonly [1, 2, 3, 4, 5, 6] & {readonly label: 'coordinates'};
expectTypeOf<ArrayReverse<CoordinateMetadata>>().toBeAssignableTo<readonly unknown[]>();
expectTypeOf<ArrayReverse<CoordinateMetadata>>().not.toBeAssignableTo<unknown[]>();

function acceptReversedArray<Value extends readonly unknown[]>(value: ArrayReverse<Value>): readonly unknown[] {
	return value;
}

declare function reverse<const Value extends readonly unknown[]>(value: Value): ArrayReverse<Value>;
const inferredReversed = reverse([1, 2, 3, 4, 5, {id: 'last'}]);
expectTypeOf(inferredReversed).toBe<readonly [{readonly id: 'last'}, 5, 4, 3, 2, 1]>();
expectTypeOf(acceptReversedArray<readonly [1, 2, 3, 4, 5, {readonly id: 'last'}]>(inferredReversed)).toBe<readonly unknown[]>();
// @ts-expect-error The inferred output remains readonly.
inferredReversed[0] = {id: 'other'};
// @ts-expect-error The input must be an array.
reverse({id: 'last'});

// A tuple beyond the single-element recursion budget still reverses both sides of a distinct marker.
type LongMarkedTuple = [...TupleOf<600, 'before'>, {marker: true}, ...TupleOf<600, 'after'>];
expectTypeOf<ArrayReverse<LongMarkedTuple>>().toBe<[...TupleOf<600, 'after'>, {marker: true}, ...TupleOf<600, 'before'>]>();

expectTypeOf<ArrayReverse<Readonly<LongMarkedTuple>>[600]>().toBe<{marker: true}>();

// Reverse the suffix across full chunks and a remainder, then place the rest element before the reversed prefix.
type LongSuffix = ['start', ...TupleOf<599, 'left'>, 'boundary', ...TupleOf<599, 'right'>, 'end'];
expectTypeOf<ArrayReverse<readonly ['prefix', ...number[], ...LongSuffix]>>()
	.toBe<readonly ['end', ...TupleOf<599, 'right'>, 'boundary', ...TupleOf<599, 'left'>, 'start', ...number[], 'prefix']>();

function readWideReversedSuffix<Value>(value: ArrayReverse<readonly [...number[], ...TupleOf<49, string>, Value]>): Value {
	return value[0];
}

function readWideReversedTuple<First, Last>(value: ArrayReverse<readonly [First, ...TupleOf<1000, string>, Last]>): [Last, First] {
	return [value[0], value[1001]];
}

expectTypeOf<ArrayReverse<[1, 2, 3, 4, 5] | readonly ['a', 'b', 'c', 'd', 'e', 'f']>>().toBe<[5, 4, 3, 2, 1] | readonly ['f', 'e', 'd', 'c', 'b', 'a']>();
expectTypeOf<[5, 4, 3, 2, 'a']>().not.toBeAssignableTo<ArrayReverse<[1, 2, 3, 4, 5] | ['a', 'b', 'c', 'd', 'e']>>();

declare const mutableRow: {id: string};
const reversedRows = reverse([mutableRow, 1, 2, 3, 4, 5]);
expectTypeOf(reversedRows).toBe<readonly [5, 4, 3, 2, 1, {id: string}]>();
reversedRows[5].id = 'updated';

// Optional positions expand as dense prefixes of the declared tuple.
type OptionalCoordinates = [label: string, count?: number, enabled?: boolean];
const reversedLabelOnly: ArrayReverse<OptionalCoordinates> = ['origin'];
const reversedCoordinates: ArrayReverse<OptionalCoordinates> = [true, 2, 'origin'];
expectTypeOf(reversedLabelOnly).toBe<[string]>();
expectTypeOf(reversedCoordinates).toBe<[boolean, number, string]>();
// @ts-expect-error Dense optional positions must contain their declared values when present.
const invalidDenseReverse: ArrayReverse<OptionalCoordinates> = [true, undefined, 'origin'];

// Declaring undefined explicitly also describes the value read from a sparse optional position.
const coordinatesWithHole: [string, (number | undefined)?, boolean?] = ['origin'];
coordinatesWithHole.length = 3;
coordinatesWithHole[2] = true;
const reversedHole: ArrayReverse<typeof coordinatesWithHole> = [true, undefined, 'origin'];
expectTypeOf(reversedHole[1]).toBe<number | undefined>();
// @ts-expect-error The explicitly undefined element must be checked before a numeric operation.
reversedHole[1].toFixed(0);

// Required suffixes preserve order across batch boundaries.
expectTypeOf<ArrayReverse<[...string[], 0, 1, 2, 3]>>().toBe<[3, 2, 1, 0, ...string[]]>();
expectTypeOf<ArrayReverse<[...string[], 0, 1, 2, 3, 4]>>().toBe<[4, 3, 2, 1, 0, ...string[]]>();
expectTypeOf<ArrayReverse<[...string[], 0, 1, 2, 3, 4, 5]>>().toBe<[5, 4, 3, 2, 1, 0, ...string[]]>();
expectTypeOf<ArrayReverse<[...string[], 0, 1, 2, 3, 4, 5, 6, 7, 8, 9]>>().toBe<[9, 8, 7, 6, 5, 4, 3, 2, 1, 0, ...string[]]>();

expectTypeOf<ArrayReverse<readonly [false, ...string[], 1, 2, 3, 4, 5, 6]>>().toBe<readonly [6, 5, 4, 3, 2, 1, ...string[], false]>();
expectTypeOf<ArrayReverse<[...unknown[], never, undefined, any, null, 1]>>().toBe<[1, null, any, undefined, never, ...unknown[]]>();
expectTypeOf<ArrayReverse<[...string[], 1, 2, 3, 4, 5] | readonly [...number[], 'a', 'b', 'c', 'd', 'e']>>()
	.toBe<[5, 4, 3, 2, 1, ...string[]] | readonly ['e', 'd', 'c', 'b', 'a', ...number[]]>();

function readReversedSuffix<Value>(value: ArrayReverse<[...Value[], 1, 2, 3, 4, 5]>): [5, 4, 3, 2, 1, ...Value[]] {
	return value;
}

expectTypeOf(readReversedSuffix([5, 4, 3, 2, 1, 'value'])).toBe<[5, 4, 3, 2, 1, ...string[]]>();

function createReversedSuffix<Value>(value: readonly [6, 5, 4, 3, 2, 1, ...Value[]]): ArrayReverse<readonly [...Value[], 1, 2, 3, 4, 5, 6]> {
	return value;
}

expectTypeOf(createReversedSuffix([6, 5, 4, 3, 2, 1, 'value'])).toBe<readonly [6, 5, 4, 3, 2, 1, ...string[]]>();

// Expansion of optional members restores readonly access on every possible length.
expectTypeOf<ArrayReverse<readonly [(string | undefined)?] | [number, boolean]>>().toBe<readonly [] | readonly [string | undefined] | [boolean, number]>();
expectTypeOf<ArrayReverse<readonly [string?, ...number[]] | [boolean]>>().toBe<readonly [] | readonly [...number[], string] | [boolean]>();
expectTypeOf<ArrayReverse<readonly [] | [string, ...number[]]>>().toBe<readonly [] | [...number[], string]>();
expectTypeOf<ArrayReverse<[] | readonly [...string[], number]>>().toBe<[] | readonly [number, ...string[]]>();

// Reversing an outer tuple leaves nested readonly access unchanged.
expectTypeOf<ArrayReverse<[readonly string[], {readonly id: string}]>>().toBe<[{readonly id: string}, readonly string[]]>();
declare const shallowReadonlyReverse: ArrayReverse<readonly [string[], {id: string}]>;
expectTypeOf(shallowReadonlyReverse).toBe<readonly [{id: string}, string[]]>();
shallowReadonlyReverse[0].id = 'updated';
shallowReadonlyReverse[1].push('updated');
// @ts-expect-error A readonly reversed tuple cannot replace an outer position.
shallowReadonlyReverse[0] = {id: 'replacement'};

// Reverse a wide prefix before a rest element without moving the fixed suffix or losing readonly.
type Positions = TupleOf<1200, 'column'>;
expectTypeOf<ArrayReverse<readonly ['first', ...Positions, 'last', ...number[], 'end']>>()
	.toBe<readonly ['end', ...number[], 'last', ...Positions, 'first']>();
expectTypeOf<ArrayReverse<readonly ['first', ...Positions, 'last', 'option'?, ...number[]]>>()
	.toBe<readonly ['last', ...Positions, 'first'] | readonly [...number[], 'option', 'last', ...Positions, 'first']>();

// Metadata does not change the declared positions or access of the reversed tuple.
type TaggedRow = Tagged<readonly [name: 'ready', retries: 2], 'Route'>;
expectTypeOf<ArrayReverse<TaggedRow>>().toBe<readonly [2, 'ready']>();
expectTypeOf<ArrayReverse<Tagged<readonly [name: 'ready', retries?: 2 | undefined], 'Route'>>>().toBe<readonly ['ready'] | readonly [2 | undefined, 'ready']>();
expectTypeOf<ArrayReverse<Tagged<readonly ['prefix', ...boolean[], 'suffix'], 'Route'>>>().toBe<readonly ['suffix', ...boolean[], 'prefix']>();
expectTypeOf<ArrayReverse<['prefix', ...boolean[]] & {label: string}>>().toBe<[...boolean[], 'prefix']>();

// The fixed array declares every position even without a number index signature.
expectTypeOf<ArrayReverse<FixedLengthArray<'field', 3>>>().toBe<readonly ['field', 'field', 'field']>();
expectTypeOf<ArrayReverse<Omit<readonly [2, 1], number | '0'> & {readonly 0: 2}>>().toBe<readonly [1, 2]>();

// A wide fixed tuple can use chunks below 1000 positions, including a partial final chunk.
type ColumnRun = TupleOf<521, 'column'>;
expectTypeOf<ArrayReverse<readonly ['first', ...ColumnRun, 'last']>>().toBe<readonly ['last', ...ColumnRun, 'first']>();
expectTypeOf<ArrayReverse<readonly ['first', ...ColumnRun, (undefined | 'last')?]>>()
	.toBe<readonly [...ColumnRun, 'first'] | readonly [undefined | 'last', ...ColumnRun, 'first']>();
