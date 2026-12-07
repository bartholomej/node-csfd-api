import type { CSFDChartCategory, CSFDChartType } from './dto/chart';
import type { CSFDCinemaPeriod } from './dto/cinema';
import type { CSFDLanguage } from './types';

export const LIB_PREFIX = '[node-csfd-api]';

type Options = {
  language?: CSFDLanguage;
};

// Language to domain mapping
const LANGUAGE_DOMAIN_MAP: Record<CSFDLanguage, string> = {
  cs: 'https://www.csfd.cz',
  en: 'https://www.csfd.cz/en',
  sk: 'https://www.csfd.cz/sk'
};

let BASE_URL = LANGUAGE_DOMAIN_MAP.cs;

export const getBaseUrl = (): string => BASE_URL;
export const setBaseUrl = (language: CSFDLanguage): void => {
  BASE_URL = getUrlByLanguage(language);
};

export const getUrlByLanguage = (language?: CSFDLanguage): string => {
  if (language && language in LANGUAGE_DOMAIN_MAP) {
    return LANGUAGE_DOMAIN_MAP[language];
  }
  return BASE_URL;
};

// User URLs
export const userUrl = (user: string | number, options: Options): string =>
  `${getUrlByLanguage(options?.language)}/uzivatel/${encodeURIComponent(user)}`;

// The profile root 404s for a bare ID, its overview page doesn't
export const userProfileUrl = (user: string | number, options: Options = {}): string =>
  `${userUrl(user, options)}/prehled/`;

export const userRatingsUrl = (
  user: string | number,
  page?: number,
  options: Options = {}
): string => `${userUrl(user, options)}/hodnoceni/${page ? '?page=' + page : ''}`;
export const userReviewsUrl = (
  user: string | number,
  page?: number,
  options: Options = {}
): string => `${userUrl(user, options)}/recenze/${page ? '?page=' + page : ''}`;

// Movie URLs
export const movieUrl = (movie: number, options: Options): string =>
  `${getUrlByLanguage(options?.language)}/film/${encodeURIComponent(movie)}/prehled/`;
// Creator URLs
export const creatorUrl = (creator: number | string, options: Options): string =>
  `${getUrlByLanguage(options?.language)}/tvurce/${encodeURIComponent(creator)}`;

// Cinema URLs
export const cinemasUrl = (
  district: number | string,
  period: CSFDCinemaPeriod,
  options: Options,
  films: number[] = []
): string => {
  const base = getUrlByLanguage(options?.language);
  if (!films.length) {
    return `${base}/kino/?period=${period}&district=${district}`;
  }
  // ČSFD reads the film filter only on the district's own path
  const filter = films.map((film, index) => `&films%5B${index}%5D=${encodeURIComponent(film)}`);
  return `${base}/kino/${encodeURIComponent(district)}/?period=${period}${filter.join('')}`;
};

// Chart URLs, Czech paths in every language: /en/ and /sk/ redirect them to their own
const CHART_TYPES: Record<CSFDChartType, string> = { movies: 'filmy', series: 'serialy' };
const CHART_CATEGORIES: Record<CSFDChartCategory, string> = {
  best: 'nejlepsi',
  worst: 'nejhorsi',
  favorite: 'nejoblibenejsi',
  controversial: 'nejrozporuplnejsi'
};

export const chartUrl = (
  type: CSFDChartType,
  category: CSFDChartCategory,
  from = 0,
  options: Options = {}
): string =>
  `${getUrlByLanguage(options?.language)}/zebricky/${CHART_TYPES[type]}/${CHART_CATEGORIES[category]}/${from ? `?from=${from}` : ''}`;

const SELECTION_TYPES: Record<CSFDChartType, number> = { movies: 1, series: 3 };

const rot13 = (text: string): string =>
  text.replace(/[a-z]/gi, (char) => {
    const a = char <= 'Z' ? 65 : 97;
    return String.fromCharCode(a + ((char.charCodeAt(0) - a + 13) % 26));
  });

// ČSFD's own selection reads its filter as JSON in base64, its letters then shifted by ROT13
export const chartSelectionUrl = (
  type: CSFDChartType,
  years: { yearFrom?: number; yearTo?: number },
  page = 1,
  options: Options = {}
): string => {
  const filter: Record<string, number | number[] | null> = {
    type: SELECTION_TYPES[type],
    country_id: null,
    genre: [],
    year_from: years.yearFrom ?? null,
    year_to: years.yearTo ?? null,
    actor: [],
    director: []
  };
  const query = `filter=${rot13(btoa(JSON.stringify(filter)))}`;
  return `${getUrlByLanguage(options?.language)}/zebricky/vlastni-vyber/?${page > 1 ? `page=${page}&` : ''}${query}`;
};

// Search URLs
export const searchUrl = (text: string, options: Options): string =>
  `${getUrlByLanguage(options?.language)}/hledat/?q=${encodeURIComponent(text)}`;
