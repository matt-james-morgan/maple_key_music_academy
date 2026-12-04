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
  "Meta ads",
  "Kijiji",
  "What's Up Guelph",
  "Poster QR code",
  "Referral",
  "Google",
  "Email to families",
  "Recital",
  "Word of mouth (other)",
  "Other",
] as const;
