import { ItemType } from "@/types/invoice";

// The printed slip's language (the paper book is Arabic). Texts live in messages/<locale>/print.json.
export const PRINT_LOCALE = "ar" as const;

// Maps stored item types to their keys under print.itemTypes in the messages.
export const ITEM_TYPE_KEYS = {
  [ItemType.Gormet]: "gormet",
  [ItemType.LAZER]: "lazer",
  [ItemType.Boul]: "boul",
  [ItemType.Lock]: "lock",
  [ItemType.Stamp]: "stamp",
  [ItemType.Ramle]: "ramle",
  [ItemType.Forza]: "forza",
  [ItemType.WeddingRing]: "weddingRing",
  [ItemType.Ring]: "ring",
  [ItemType.Bracelet]: "bracelet",
  [ItemType.Necklace]: "necklace",
  [ItemType.Bangle]: "bangle",
  [ItemType.Other]: "other",
} as const satisfies Record<ItemType, string>;

export type PrintSize = "A5-landscape" | "A5" | "A4";

export const DEFAULT_PRINT_SIZE: PrintSize = "A5-landscape";

const PAGE_MARGIN_MM = 8;

// minRows: blank rows are added up to this count so the slip looks like the paper book.
export const PRINT_SIZES: Record<
  PrintSize,
  { labelKey: "a5Landscape" | "a5" | "a4"; page: string; widthMm: number; minRows: number }
> = {
  "A5-landscape": { labelKey: "a5Landscape", page: "A5 landscape", widthMm: 210, minRows: 10 },
  A5: { labelKey: "a5", page: "A5 portrait", widthMm: 148, minRows: 11 },
  A4: { labelKey: "a4", page: "A4 portrait", widthMm: 210, minRows: 16 },
};

export const pageStyle = (size: PrintSize) => `
  @page { size: ${PRINT_SIZES[size].page}; margin: ${PAGE_MARGIN_MM}mm; }
  html, body { margin: 0; padding: 0; }
  * { -webkit-print-color-adjust: exact; print-color-adjust: exact; }
`;

export const contentWidthMm = (size: PrintSize) =>
  PRINT_SIZES[size].widthMm - PAGE_MARGIN_MM * 2;
