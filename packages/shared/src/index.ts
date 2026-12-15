export const PLANS = {
  FREE: "free",
  PRO: "pro",
} as const;

export type Plan = (typeof PLANS)[keyof typeof PLANS];

export const AFFIX_TYPES = ["prefix", "root", "suffix"] as const;

export type AffixType = (typeof AFFIX_TYPES)[number];
