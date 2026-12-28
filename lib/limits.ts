export const LIMITS = {
  name: 80,
  occasion: 120,
  answer: 5000,
  letter: 20_000,
  guideAnswer: 3000,
  contributionsPerTribute: 200,
  tributesPerOrganiser: 50,
  /** Netlify accepts about 4.5 MB of files per request, photo and voice together. */
  uploadBytes: 4_200_000,
  voiceSeconds: 180,
} as const;
