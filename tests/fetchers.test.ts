import { beforeAll, describe, expect, test } from 'vitest';
import type { CSFDUserRatings } from '../src';
import { csfd, CsfdError } from '../src';
import type { CSFDCinema } from '../src/dto/cinema';
import type { CSFDCreator, CSFDCreatorScreening } from '../src/dto/creator';
import type { CSFDColorRating, CSFDFilmTypes } from '../src/dto/global';
import type { CSFDMovie } from '../src/dto/movie';
import { fetchPage } from '../src/fetchers';
import { movieUrl, userRatingsUrl } from '../src/vars';
const badId = 999999999999999;

// User Ratings
describe('Live: Fetch rating page', () => {
  let movies: CSFDUserRatings[];
  beforeAll(async () => {
    movies = await csfd.userRatings('912-bart');
  });
  test('Check length', () => {
    expect(movies.length).toEqual(50);
  });
  test('Fetch `912-bart` user and check some movie', () => {
    const MOVIE_NAME = 'Fjord';

    const movieSelected = movies.filter((x) => x.title === MOVIE_NAME)[0];
    expect(movies.map((x) => x.title)).toEqual(expect.arrayContaining([MOVIE_NAME]));
    expect(movieSelected?.id).toEqual<number>(1677585);
    expect(movieSelected?.year).toEqual<number>(2026);
    expect(movieSelected?.type).toEqual<CSFDFilmTypes>('film');
    expect(movieSelected?.userDate).toContain<string>('2026');
    expect(movies.length).toEqual(50);
  });
});

describe('Fetch generic page', () => {
  test('Fetch main page and check html logic', async () => {
    const html = await fetchPage('https://www.csfd.cz/');
    expect(html).toContain('csfd');
  });
});

// Movie
describe('Live: Movie page. Fetch `10135-forrest-gump`', () => {
  let movie: CSFDMovie = {} as CSFDMovie;
  beforeAll(async () => {
    movie = await csfd.movie(10135);
  });
  test('Title', () => {
    expect(movie.title).toEqual<string>('Forrest Gump');
  });
  test('Rating', () => {
    expect(movie.rating).toBeGreaterThan(90);
  });
  test('Rating count', () => {
    expect(movie.ratingCount).toBeGreaterThan(100000);
  });
  test('Poster', () => {
    expect(movie.poster).toContain('.jpg');
  });
  test('Photo', () => {
    expect(movie.photo).toContain('.jpg');
  });
  test('Descriptions', () => {
    expect(movie.descriptions[0].split(' ').length).toBeGreaterThan(10);
  });
  test('Trivia', () => {
    expect(movie.trivia.length).toBeGreaterThan(2);
  });
  test('Genres', () => {
    expect(movie.genres.length).toBeGreaterThan(2);
  });
  test('Tags', () => {
    expect(movie.tags.length).toBeGreaterThan(3);
  });
  test('Year', () => {
    expect(movie.year).toEqual(1994);
  });
  test('Type', () => {
    expect(movie.type).toEqual<CSFDFilmTypes>('film');
  });
  test('Duration', () => {
    expect(movie.duration).toBeGreaterThan(140);
  });
  test('Premieres', () => {
    expect(movie.premieres.length).toBeGreaterThan(1);
  });
  test('Color Rating', () => {
    expect(movie.colorRating).toEqual<CSFDColorRating>('good');
  });
  test('Directors', () => {
    expect(movie.creators.directors[0]?.name).toEqual('Robert Zemeckis');
  });
  test('Origins', () => {
    expect(movie.origins[0]).toEqual<string>('USA');
  });
  test('VODs', () => {
    expect(movie.vod.length).toBeGreaterThan(0);
  });
  test('Related movies', () => {
    expect(movie.related.length).toBeGreaterThan(0);
  });
  test('Similar movies', () => {
    expect(movie.similar.length).toBeGreaterThan(0);
  });
  test('Other titles', () => {
    expect(movie.titlesOther.length).toBeGreaterThan(2);
  });
  test('Creators: Actors', () => {
    expect(movie.creators.actors.map((x) => x.name)).toEqual<string[]>(
      expect.arrayContaining(['Tom Hanks', 'Robin Wright'])
    );
  });
  test('Creators: Writers', () => {
    expect(movie.creators.writers.map((x) => x.name)).toEqual<string[]>(
      expect.arrayContaining(['Eric Roth'])
    );
  });
  test('Creators: Music', () => {
    expect(movie.creators.music.map((x) => x.name)).toEqual<string[]>(
      expect.arrayContaining(['Alan Silvestri'])
    );
  });
  test('Creators: Cinematography', () => {
    expect(movie.creators.cinematography.map((x) => x.name)).toEqual<string[]>(
      expect.arrayContaining(['Don Burgess'])
    );
  });
  test('Creators: Based On', () => {
    expect(movie.creators.basedOn.map((x) => x.name)).toEqual<string[]>(
      expect.arrayContaining(['Winston Groom'])
    );
  });
  test('Creators: Producers', () => {
    expect(movie.creators.producers.map((x) => x.name)).toEqual<string[]>(
      expect.arrayContaining(['Wendy Finerman'])
    );
  });
  test('Creators: Film Editing', () => {
    expect(movie.creators.filmEditing.map((x) => x.name)).toEqual<string[]>(
      expect.arrayContaining(['Arthur Schmidt'])
    );
  });
  test('Creators: Costume Design', () => {
    expect(movie.creators.costumeDesign.map((x) => x.name)).toEqual<string[]>(
      expect.arrayContaining(['Joanna Johnston'])
    );
  });
  test('Creators: Production Design', () => {
    expect(movie.creators.productionDesign.map((x) => x.name)).toEqual<string[]>(
      expect.arrayContaining(['Rick Carter'])
    );
  });
  test('Creators: No empty groups', () => {
    const creators = movie.creators;
    for (const key in creators) {
      const group = creators[key as keyof typeof creators];
      expect(group).toBeDefined();
      expect(group.length).toBeGreaterThan(0);
    }
  });
  test('Parent is null for film', () => {
    expect(movie.parent).toBeNull();
  });
});

describe('Live: Film parent must be null', () => {
  test('Fitzcarraldo (4270) - parent is null', async () => {
    const movie = await csfd.movie(4270);
    expect(movie.type).toEqual<CSFDFilmTypes>('film');
    expect(movie.title).toEqual('Fitzcarraldo');
    expect(movie.parent).toBeNull();
  });
});

describe('Live: Series parent must be null', () => {
  test('Simpsonovi (72489) - parent is null', async () => {
    const movie = await csfd.movie(72489);
    expect(movie.type).toEqual<CSFDFilmTypes>('series');
    expect(movie.parent).toBeNull();
  });
});

describe('Live: Series Patterns', () => {
  // Pattern 1: Series with Seasons (The Simpsons)
  describe('Series with Seasons (The Simpsons)', () => {
    let movie: CSFDMovie;
    beforeAll(async () => {
      movie = await csfd.movie(72489);
    });
    test('Type and Title', () => {
      expect(movie.type).toEqual<CSFDFilmTypes>('series');
      expect(movie.title).toEqual('Simpsonovi');
    });
    test('Seasons', () => {
      expect(movie.seasons).toBeDefined();
      expect(movie.seasons!.length).toBeGreaterThan(20);
    });
    test('No Episodes on main page', () => {
      expect(movie.episodes).toBeNull();
    });
  });

  // Pattern 1: Season Page (The Simpsons S01)
  describe('Season Page (The Simpsons S01)', () => {
    let movie: CSFDMovie;
    beforeAll(async () => {
      movie = await csfd.movie(474212);
    });
    test('Type and Title', () => {
      expect(movie.type).toEqual<CSFDFilmTypes>('season');
      expect(movie.title).toEqual('Simpsonovi');
      expect(movie.seasonName).toEqual('Série 1');
    });
    test('Parent Series', () => {
      expect(movie.parent?.series?.id).toEqual(72489);
      expect(movie.parent?.season).toBeNull();
    });
    test('Episodes', () => {
      expect(movie.episodes).toBeDefined();
      expect(movie.episodes!.length).toBeGreaterThan(0);
    });
  });

  // Pattern 1: Episode Page (The Simpsons S01E08)
  describe('Episode Page (The Simpsons S01E08)', () => {
    let movie: CSFDMovie;
    beforeAll(async () => {
      movie = await csfd.movie(474220);
    });
    test('Type and Title', () => {
      expect(movie.type).toEqual<CSFDFilmTypes>('episode');
      expect(movie.title).toEqual('Mluvící hlava');
    });
    test('Episode Code', () => {
      expect(movie.episodeCode).toEqual('S01E08');
    });
    test('Parents', () => {
      expect(movie.parent?.series?.id).toEqual(72489);
      expect(movie.parent?.series?.title).toEqual('Simpsonovi');
      expect(movie.parent?.season?.id).toEqual(474212);
      expect(movie.parent?.season?.title).toEqual('Série 1');
    });
  });

  // Pattern 2: Series without Seasons (The Curse)
  describe('Series without Seasons (The Curse)', () => {
    let movie: CSFDMovie;
    beforeAll(async () => {
      movie = await csfd.movie(1431651);
    });
    test('Type and Title', () => {
      expect(movie.type).toEqual<CSFDFilmTypes>('series');
      expect(movie.title).toEqual('The Curse');
    });
    test('Episodes directly', () => {
      expect(movie.episodes).toBeDefined();
      expect(movie.episodes!.length).toBeGreaterThan(0);
    });
    test('No Seasons', () => {
      expect(movie.seasons).toBeNull();
    });
  });

  // Pattern 2: Episode without Season (The Curse E01)
  describe('Episode without Season (The Curse E01)', () => {
    let movie: CSFDMovie;
    beforeAll(async () => {
      movie = await csfd.movie(1436408);
    });
    test('Type and Title', () => {
      expect(movie.type).toEqual<CSFDFilmTypes>('episode');
      expect(movie.title).toEqual('Kouzelná země');
    });
    test('Episode Code', () => {
      expect(movie.episodeCode).toEqual('E01');
    });
    test('Parents', () => {
      expect(movie.parent?.series?.id).toEqual(1431651);
      expect(movie.parent?.season).toBeNull();
    });
  });
});

// Search
describe('Live: Search', () => {
  test('Search matrix', async () => {
    const search = await csfd.search('matrix');
    const matrix = search.movies.find((x) => x.title === 'Matrix');
    expect(matrix?.year).toEqual<number>(1999);
    expect(matrix?.creators?.directors.map((x) => x.name)).toEqual<string[]>(
      expect.arrayContaining(['Lilly Wachowski'])
    );
  });
  test('Search quentin', async () => {
    const search = await csfd.search('quentin');
    const quentin = search.creators.find((x) => x.name === 'Quentin Tarantino');
    expect(quentin?.name).toEqual<string>('Quentin Tarantino');
    expect(quentin?.id).toEqual<number>(2120);
    expect(quentin?.image).toContain('.jpg');
  });
});

// Search
describe('Live: Cinemas', () => {
  let cinemas: CSFDCinema[];
  beforeAll(async () => {
    ({ cinemas } = await csfd.cinema(1, 'today'));
  });
  test('Check city', async () => {
    const pragueCinemas = cinemas.filter((x) => x.city.includes('Praha'));
    expect(pragueCinemas.length).toBeGreaterThan(0);
  });
  test('Check screenings', async () => {
    const screenings = cinemas[0].screenings;
    expect(screenings.length).toBeGreaterThan(0);
  });
  test('Check screenings', async () => {
    const film = cinemas[0].screenings[0].films[0];
    expect(film.id).toBeDefined();
    expect(film.meta).toBeDefined();
    expect(film.title).toBeDefined();
    expect(film.url).toContain('/film/');
  });
  test('Check showtimes', async () => {
    const film = cinemas[0].screenings[0].films[1].showTimes[0];
    expect(film).toBeDefined();
  });
});

// Creator
describe('Live: Creator page', () => {
  let creator: CSFDCreator;
  beforeAll(async () => {
    creator = await csfd.creator(2018);
  });
  test('Name', () => {
    expect(creator.name).toEqual<string>('Jan Werich');
  });
  test('Birthday', () => {
    expect(creator.birthday).toEqual('1905-02-06');
  });
  test('Birthplace', () => {
    expect(creator.birthplace).toContain('Rakousko-Uhersko');
    expect(creator.birthplace).toContain('Praha');
  });
  test('Filmography', () => {
    expect(creator.films.length).toBeGreaterThan(0);
  });
  test('Filmography: Hej-rup!', () => {
    expect(creator.films.find((film) => film.title === 'Hej-rup!')).toEqual<CSFDCreatorScreening>({
      id: 3106,
      title: 'Hej-rup!',
      year: 1934,
      type: 'film',
      colorRating: 'good',
      notes: [],
      category: 'film'
    });
  });
  test('Biography', () => {
    expect(creator.bio).toContain('Jan Werich se narodil');
  });
  test('Fetch not number', async () => {
    await expect(csfd.creator('test' as any)).rejects.toThrow(Error);
  });
});

describe('Live: User Reviews page', () => {
  test('Fetch reviews for user', async () => {
    const reviews = await csfd.userReviews(195357);
    expect(reviews.length).toBeGreaterThan(0);
  });
});

// Edge cases
describe('User page 404', () => {
  test('Rejects with a typed error instead of a placeholder body', async () => {
    const error = await fetchPage(userRatingsUrl(badId)).catch((e: unknown) => e);
    expect(error).toBeInstanceOf(CsfdError);
    expect((error as CsfdError).reason).toBe('not-found');
    expect((error as CsfdError).status).toBe(404);
    expect((error as CsfdError).url).toContain(String(badId));
  });
});

describe('Movie page 404', () => {
  test('Rejects with a typed error instead of a placeholder body', async () => {
    const error = await fetchPage(movieUrl(badId, {})).catch((e: unknown) => e);
    expect(error).toBeInstanceOf(CsfdError);
    expect((error as CsfdError).reason).toBe('not-found');
  });
});

describe('Fetch with custom headers', () => {
  test('Should fetch page with custom headers', async () => {
    const url = userRatingsUrl(912);
    const html = await fetchPage(url, {
      headers: {
        'X-Custom-Header': 'test-value'
      }
    });
    expect(html).toContain('BART!');
  });
});
