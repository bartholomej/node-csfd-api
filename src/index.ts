import type { CSFDChartCategory, CSFDChartConfig, CSFDChartItem, CSFDChartType } from './dto/chart';
import type { CSFDCinemaConfig, CSFDCinemaPeriod, CSFDCinemaProgram } from './dto/cinema';
import type { CSFDCreator } from './dto/creator';
import type { CSFDMovie } from './dto/movie';
import type { CSFDSearch } from './dto/search';
import type { CSFDUser } from './dto/user';
import type { CSFDUserRatingConfig, CSFDUserRatings } from './dto/user-ratings';
import type { CSFDUserReviews, CSFDUserReviewsConfig } from './dto/user-reviews';
import { ChartScraper } from './services/chart.service';
import { CinemaScraper } from './services/cinema.service';
import { CreatorScraper } from './services/creator.service';
import { MovieScraper } from './services/movie.service';
import { SearchScraper } from './services/search.service';
import { UserScraper } from './services/user.service';
import { UserRatingsScraper } from './services/user-ratings.service';
import { UserReviewsScraper } from './services/user-reviews.service';
import type { CSFDOptions } from './types';

export class Csfd {
  private defaultOptions?: CSFDOptions;

  /** @hidden */
  constructor(
    private userRatingsService: UserRatingsScraper,
    private userReviewsService: UserReviewsScraper,
    private movieService: MovieScraper,
    private creatorService: CreatorScraper,
    private searchService: SearchScraper,
    private cinemaService: CinemaScraper,
    defaultOptions?: CSFDOptions,
    // Last and defaulted, so existing positional calls keep working
    private userService: UserScraper = new UserScraper(),
    private chartService: ChartScraper = new ChartScraper()
  ) {
    this.defaultOptions = defaultOptions;
  }

  public setOptions({ request, language }: CSFDOptions): void {
    if (request !== undefined) {
      this.defaultOptions = { ...this.defaultOptions, request };
    }
    if (language !== undefined) {
      this.defaultOptions = { ...this.defaultOptions, language };
    }
  }

  // Per field, so { language: undefined } or { request } alone keeps the other defaults
  private resolveOptions(options?: CSFDOptions): CSFDOptions {
    return {
      language: options?.language ?? this.defaultOptions?.language,
      request: options?.request ?? this.defaultOptions?.request
    };
  }

  public async user(user: string | number, options?: CSFDOptions): Promise<CSFDUser> {
    const opts = this.resolveOptions(options);
    return this.userService.user(user, opts);
  }

  public async userRatings(
    user: string | number,
    config?: CSFDUserRatingConfig,
    options?: CSFDOptions
  ): Promise<CSFDUserRatings[]> {
    const opts = this.resolveOptions(options);
    return this.userRatingsService.userRatings(user, config, opts);
  }

  public async userReviews(
    user: string | number,
    config?: CSFDUserReviewsConfig,
    options?: CSFDOptions
  ): Promise<CSFDUserReviews[]> {
    const opts = this.resolveOptions(options);
    return this.userReviewsService.userReviews(user, config, opts);
  }

  public async movie(movie: number | string, options?: CSFDOptions): Promise<CSFDMovie> {
    const opts = this.resolveOptions(options);
    return this.movieService.movie(movie, opts);
  }

  public async creator(creator: number | string, options?: CSFDOptions): Promise<CSFDCreator> {
    const opts = this.resolveOptions(options);
    return this.creatorService.creator(creator, opts);
  }

  public async search(text: string, options?: CSFDOptions): Promise<CSFDSearch> {
    const opts = this.resolveOptions(options);
    return this.searchService.search(text, opts);
  }

  /** The cinemas and ČSFD's "hottest in cinemas today", optionally only some films */
  public async cinema(
    district: number | string,
    period: CSFDCinemaPeriod,
    config?: CSFDCinemaConfig,
    options?: CSFDOptions
  ): Promise<CSFDCinemaProgram> {
    const opts = this.resolveOptions(options);
    return this.cinemaService.cinemas(+district, period, config, opts);
  }

  public async chart(
    type: CSFDChartType,
    category: CSFDChartCategory,
    config?: CSFDChartConfig,
    options?: CSFDOptions
  ): Promise<CSFDChartItem[]> {
    const opts = this.resolveOptions(options);
    return this.chartService.chart(type, category, config, opts);
  }
}

const movieScraper = new MovieScraper();
const userRatingsScraper = new UserRatingsScraper();
const userReviewsScraper = new UserReviewsScraper();
const cinemaScraper = new CinemaScraper();
const creatorScraper = new CreatorScraper();
const searchScraper = new SearchScraper();

export const csfd = new Csfd(
  userRatingsScraper,
  userReviewsScraper,
  movieScraper,
  creatorScraper,
  searchScraper,
  cinemaScraper
);

export { CsfdError } from './errors';
export type { CsfdErrorReason } from './errors';
export { fetchPage, getAnubisCookie, resetAnubisCookie, setAnubisCookie } from './fetchers';
export type * from './dto';
