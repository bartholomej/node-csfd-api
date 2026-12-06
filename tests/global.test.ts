import { parse } from 'node-html-parser';
import { afterEach, describe, expect, test, vi } from 'vitest';
import { csfd, Csfd } from '../src';
import type { CSFDFilmTypes, CSFDStars } from '../src/dto/global';
import * as fetchers from '../src/fetchers';
import {
  getDuration,
  parseDate,
  parseFilmType,
  parseISO8601Duration,
  parseLastIdFromUrl,
  parseStars
} from '../src/helpers/global.helper';
import { userMock } from './mocks/user.html';

export const durationInput = [
  'PT142M',
  undefined,
  undefined,
  undefined,
  undefined,
  undefined,
  undefined,
  '142',
  undefined,
  { index: 0 },
  { input: 'PT142M' },
  { groups: undefined }
];

const result = {
  sign: '+',
  years: 0,
  months: 0,
  weeks: 0,
  days: 0,
  hours: 0,
  minutes: '142',
  seconds: 0
};

describe('Live: Fetch rating page', () => {
  test('Resolve duration', async () => {
    const resolver = getDuration(durationInput as RegExpMatchArray);
    expect(resolver).toEqual(result);
  });
});

describe('ISO 8601 Duration Parsing', () => {
  test('Parse PT142M (142 minutes)', () => {
    const duration = parseISO8601Duration('PT142M');
    expect(duration).toEqual(142);
  });

  test('Parse PT2H22M (2 hours 22 minutes)', () => {
    const duration = parseISO8601Duration('PT2H22M');
    expect(duration).toEqual(142); // 2 * 60 + 22 = 142
  });

  test('Parse PT1H (1 hour)', () => {
    const duration = parseISO8601Duration('PT1H');
    expect(duration).toEqual(60);
  });

  test('Parse PT1H30M (1 hour 30 minutes)', () => {
    const duration = parseISO8601Duration('PT1H30M');
    expect(duration).toEqual(90);
  });

  test('Parse -P1Y2M3W4DT5H6M7S (full format)', () => {
    const duration = parseISO8601Duration('-P1Y2M3W4DT5H6M7S');
    // Current parseISO8601Duration only considers hours and minutes
    expect(duration).toEqual(306);
  });
});

describe('Date Parsing', () => {
  test('Parse DD.MM.YYYY', () => {
    expect(parseDate('01.02.2023')).toEqual('2023-02-01');
    expect(parseDate('25.12.2022')).toEqual('2022-12-25');
  });

  test('Parse D.M.YYYY', () => {
    expect(parseDate('1.2.2023')).toEqual('2023-02-01');
    expect(parseDate('5.12.2022')).toEqual('2022-12-05');
  });

  test('Parse D. M. YYYY (spaces)', () => {
    expect(parseDate('1. 2. 2023')).toEqual('2023-02-01');
  });

  test('Parse MM/DD/YYYY', () => {
    expect(parseDate('02/25/2026')).toEqual('2026-02-25');
    expect(parseDate('12/05/2022')).toEqual('2022-12-05');
  });

  test('Parse YYYY', () => {
    expect(parseDate('2023')).toEqual('2023-01-01');
  });

  test('Handle invalid dates', () => {
    expect(parseDate('invalid')).toBeNull();
    expect(parseDate('')).toBeNull();
    expect(parseDate(null)).toBeNull();
  });
});

describe('parseLastIdFromUrl invalid test', () => {
  test('Should return null for invalid URL', () => {
    expect(parseLastIdFromUrl('/tvurce/xyz-invalid/')).toEqual(null);
  });
});

describe('Stars parsing', () => {
  const stars = (html: string) => parseStars(parse(html).querySelector('.stars'));

  test.each<[string, CSFDStars]>([
    ['<span class="stars stars-5"></span>', 5],
    ['<span class="stars stars-4"></span>', 4],
    ['<span class="stars stars-1"></span>', 1],
    ['<span class="stars stars-3 stars-half"><span class="star-half"></span></span>', 3.5],
    ['<span class="stars stars-0 stars-half"><span class="star-half"></span></span>', 0.5],
    ['<span class="stars stars-half stars-2"></span>', 2.5],
    ['<span class="stars trash">odpad!</span>', 0],
    ['<span class="stars stars-0-withtrash"></span>', 0],
    ['<span class="stars something-else"></span>', 0]
  ])('%s → %s', (html, expected) => {
    expect(stars(html)).toEqual(expected);
  });

  test('Missing element', () => {
    expect(parseStars(null)).toEqual<CSFDStars>(0);
  });
});

describe('Film type parsing', () => {
  test.each<[string, string, string, CSFDFilmTypes]>([
    ['TV film', 'TV movie', 'TV film', 'tv-film'],
    ['pořad', 'show', 'relácia', 'tv-show'],
    ['seriál', 'series', 'seriál', 'series'],
    ['série', 'season', 'séria', 'season'],
    ['epizoda', 'episode', 'epizóda', 'episode'],
    ['divadelní záznam', 'theatrical recording', 'divadelný záznam', 'theatrical'],
    ['koncert', 'concert', 'koncert', 'concert'],
    ['studentský film', 'student film', 'študentský film', 'student-film'],
    ['amatérský film', 'amateur film', 'amatérsky film', 'amateur-film'],
    ['hudební videoklip', 'music video', 'hudobný videoklip', 'music-video'],
    ['video kompilace', 'video compilation', 'video kompilácia', 'video-compilation']
  ])('%s / %s / %s → %s', (cs, en, sk, expected) => {
    expect([parseFilmType(cs), parseFilmType(en), parseFilmType(sk)]).toEqual([
      expected,
      expected,
      expected
    ]);
  });

  test('An unknown label is a film', () => {
    expect(parseFilmType('festival title')).toEqual<CSFDFilmTypes>('film');
  });
});

describe('CSFD setOptions', () => {
  afterEach(() => vi.restoreAllMocks());

  const withDefaults = () => {
    const instance = new Csfd(
      null as any,
      null as any,
      null as any,
      null as any,
      null as any,
      null as any
    );
    instance.setOptions({ request: { credentials: 'include' } });
    instance.setOptions({ language: 'en' });
    return instance;
  };
  const spyFetch = () => vi.spyOn(fetchers, 'fetchPage').mockResolvedValue(userMock);
  const EN_URL = 'https://www.csfd.cz/en/uzivatel/912/prehled/';

  test('Both defaults apply to a call without options', async () => {
    const spy = spyFetch();
    await withDefaults().user(912);
    expect(spy).toHaveBeenCalledWith(EN_URL, { credentials: 'include' });
  });

  test('An undefined language keeps the default (REST without ?language=)', async () => {
    const spy = spyFetch();
    await withDefaults().user(912, { language: undefined });
    expect(spy).toHaveBeenCalledWith(EN_URL, { credentials: 'include' });
  });

  test('Request options alone keep the default language', async () => {
    const spy = spyFetch();
    await withDefaults().user(912, { request: { credentials: 'omit' } });
    expect(spy).toHaveBeenCalledWith(EN_URL, { credentials: 'omit' });
  });

  test('Language passed to the call wins over the default', async () => {
    const spy = spyFetch();
    await withDefaults().user(912, { language: 'sk' });
    expect(spy).toHaveBeenCalledWith('https://www.csfd.cz/sk/uzivatel/912/prehled/', {
      credentials: 'include'
    });
  });
});

describe('CSFD userReviews with custom options', () => {
  test('Should fetch reviews with custom request options', async () => {
    const reviews = await csfd.userReviews(912, undefined, { request: { credentials: 'omit' } });
    expect(Array.isArray(reviews)).toBe(true);
  });
});
