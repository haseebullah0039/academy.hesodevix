/**
 * Hosting-partner promotion config. Everything is driven by env vars so nothing partner-specific is hardcoded in components.
 * Defaults are deliberately neutral: no partner badge, no discount, no logo, plain (non-affiliate) Hostinger URL.
 *
 *  NEXT_PUBLIC_HOSTINGER_URL        your referral/affiliate link (leave empty to link to https://www.hostinger.com)
 *  NEXT_PUBLIC_HOSTINGER_LOGO       path/URL of the OFFICIAL Hostinger logo from the partner dashboard, e.g. /brand/hostinger-logo.svg
 *  NEXT_PUBLIC_HOSTINGER_PARTNER    set to the verified wording ("Official Hostinger Partner", "Preferred Partner") ONLY if approved
 *  NEXT_PUBLIC_HOSTINGER_OFFER      approved offer text (e.g. from your dashboard). Shown only when a referral URL is set too.
 *  NEXT_PUBLIC_HOSTINGER_ENABLED    "0" hides every hosting promotion
 */
const env = (v: string | undefined) => (v ?? "").trim();
const DEFAULT_URL = "https://www.hostinger.com";
const referral = env(process.env.NEXT_PUBLIC_HOSTINGER_URL);

export const HOSTING = {
  enabled: env(process.env.NEXT_PUBLIC_HOSTINGER_ENABLED) !== "0",
  url: referral || DEFAULT_URL,
  isAffiliate: Boolean(referral),
  logo: env(process.env.NEXT_PUBLIC_HOSTINGER_LOGO) || "/brand/hostinger-logo.png",
  /** Partnership claim — empty unless explicitly verified; neutral wording is used otherwise. */
  partnerBadge: env(process.env.NEXT_PUBLIC_HOSTINGER_PARTNER),
  offer: referral ? env(process.env.NEXT_PUBLIC_HOSTINGER_OFFER) : "",
  /** rel attribute: sponsored/nofollow whenever the link may earn a commission. */
  rel: referral ? "sponsored nofollow noopener noreferrer" : "noopener noreferrer",
  disclosure: "Disclosure: some links on this page may be referral links. If you buy through them, HesoDevix Academy may earn a commission at no extra cost to you.",
  get label() { return this.partnerBadge || "Recommended hosting partner"; },
};
