/** Options for the free-trial form on /register. Keep in sync with the lead tracker. */

export const INSTRUMENT_OPTIONS = [
  "Piano",
  "Guitar",
  "Voice",
  "Drums",
  "Ukulele",
  "Cello",
  "Banjo",
  "Musical theatre",
  "Acting",
  "Not sure yet",
] as const;

/** "How did you hear about us?" — `Referral` also shows the "Who referred you?" field. */
export const SOURCE_OPTIONS = [
  "Kijiji",
  "Poster",
  "Referral",
  "Google",
  "Our email",
  "Recital",
  "Word of mouth",
  "Other",
] as const;
