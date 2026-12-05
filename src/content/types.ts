export type LegalBlock = { t: "h2" | "h3" | "p" | "li"; s: string };
export type LegalDoc = { title: string; effective: string; blocks: LegalBlock[] };
