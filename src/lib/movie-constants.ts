export const MOVIE_VERDICTS = [
  "blockbuster",
  "super-hit",
  "hit",
  "average",
  "flop",
] as const;

export type MovieVerdict = (typeof MOVIE_VERDICTS)[number];

export const MOVIE_LANGUAGES = [
  "Telugu",
  "Hindi",
  "Tamil",
  "Malayalam",
  "Kannada",
  "English",
  "Pan-India",
] as const;

export type MovieLanguage = (typeof MOVIE_LANGUAGES)[number];
