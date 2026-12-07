import { McpServer } from '@modelcontextprotocol/sdk/server/mcp.js';
import type { CallToolResult } from '@modelcontextprotocol/sdk/types.js';
import { z } from 'zod';
import {
  chartOutput,
  cinemasOutput,
  creatorOutput,
  movieOutput,
  searchOutput,
  userOutput,
  userRatingsOutput,
  userReviewsOutput
} from './mcp-schemas';
import packageJson from '../../package.json' with { type: 'json' };
import { csfd, CsfdError } from '../index.js';

export const TOOL_ERROR_REASON = 'node-csfd-api/reason';

function toolError(message: string, error: unknown): CallToolResult {
  return {
    content: [{ type: 'text', text: `${message}: ${error}` }],
    isError: true,
    _meta: { [TOOL_ERROR_REASON]: error instanceof CsfdError ? error.reason : 'internal' }
  };
}

export function createMcpServer(): McpServer {
  const server = new McpServer({
    name: packageJson.name,
    version: packageJson.version
  });

  /**
   * TOOL 1: Search
   * Description: Essential first step to get IDs for movies or creators.
   */
  server.registerTool(
    'search',
    {
      title: 'Search',
      description:
        'Searches for a movie, TV series, or person on CSFD.cz. Returns a list of results with IDs. Use this tool FIRST to find the ID needed for other tools.',
      inputSchema: {
        query: z
          .string()
          .describe('Search query (movie title, series, or actor, director, etc. name)')
      },
      outputSchema: searchOutput,
      annotations: {
        readOnlyHint: true,
        idempotentHint: true,
        openWorldHint: false
      }
    },
    async ({ query }) => {
      try {
        const results = await csfd.search(query);

        return {
          structuredContent: results as unknown as Record<string, unknown>,
          content: [
            {
              type: 'text',
              text: `Found ${results.movies.length} movies, ${results.tvSeries.length} TV series, and ${results.users.length} users.`
            }
          ]
        };
      } catch (error) {
        return toolError('Error during search', error);
      }
    }
  );

  /**
   * TOOL 2: Movie Details
   * Description: Returns detailed info about a specific movie/series.
   */
  server.registerTool(
    'get_movie',
    {
      title: 'Get Movie',
      description:
        'Retrieves detailed information about a specific movie or series, including rating, plot, genres, and actors. Requires a numeric CSFD ID.',
      inputSchema: {
        id: z.number().describe("CSFD Movie ID (found using the 'search' tool)")
      },
      outputSchema: movieOutput,
      annotations: {
        readOnlyHint: true,
        idempotentHint: true,
        openWorldHint: false
      }
    },
    async ({ id }) => {
      try {
        const movie = await csfd.movie(id);
        return {
          structuredContent: movie as unknown as Record<string, unknown>,
          content: [
            {
              type: 'text',
              text: `Movie ${movie.title} (${movie.year}) with rating ${movie.rating} retrieved successfully.`
            }
          ]
        };
      } catch (error) {
        return toolError('Error retrieving movie details', error);
      }
    }
  );

  /**
   * TOOL 3: Creator Details
   * Description: Returns detailed info about a person (actor, director).
   */
  server.registerTool(
    'get_creator',
    {
      title: 'Get Creator',
      description:
        'Retrieves information about a specific creator (actor, director, etc.), including their biography and filmography. Requires a numeric CSFD ID.',
      inputSchema: {
        id: z.number().describe('CSFD Creator ID')
      },
      outputSchema: creatorOutput,
      annotations: {
        readOnlyHint: true,
        idempotentHint: true,
        openWorldHint: false
      }
    },
    async ({ id }) => {
      try {
        const creator = await csfd.creator(id);
        return {
          structuredContent: creator as unknown as Record<string, unknown>,
          content: [
            {
              type: 'text',
              text: `Creator ${creator.name} retrieved successfully.`
            }
          ]
        };
      } catch (error) {
        return toolError('Error retrieving creator details', error);
      }
    }
  );

  /**
   * TOOL 4: User Profile
   * Description: Returns a CSFD user's public profile and totals.
   */
  server.registerTool(
    'get_user',
    {
      title: 'Get User',
      description:
        "Retrieves a CSFD user's public profile: nickname, real name, location, member since, and the total number of ratings, reviews and fans. Use get_user_ratings or get_user_reviews for the ratings and reviews themselves.",
      inputSchema: {
        user: z
          .union([z.string(), z.number()])
          .describe('CSFD User ID (numeric), a slug like 912-bart, or a profile URL')
      },
      outputSchema: userOutput,
      annotations: {
        readOnlyHint: true,
        idempotentHint: true,
        openWorldHint: false
      }
    },
    async ({ user }) => {
      try {
        const profile = await csfd.user(user);
        return {
          structuredContent: profile as unknown as Record<string, unknown>,
          content: [
            {
              type: 'text',
              text: `User ${profile.user} (ID ${profile.id}) retrieved successfully.`
            }
          ]
        };
      } catch (error) {
        return toolError('Error retrieving user profile', error);
      }
    }
  );

  /**
   * TOOL 5: User Ratings
   * Description: Returns ratings from a specific CSFD user.
   */
  server.registerTool(
    'get_user_ratings',
    {
      title: 'Get User Ratings',
      description:
        'Retrieves movie ratings from a specific CSFD user. Returns a list of movies with their user rating (0-5 stars). Supports pagination and filtering by film type.',
      inputSchema: {
        user: z.union([z.string(), z.number()]).describe('CSFD User ID (numeric) or username'),
        page: z.number().optional().describe('Page number to fetch (default: 1)'),
        allPages: z
          .boolean()
          .optional()
          .describe('Fetch all pages at once (use wisely, may be slow)'),
        allPagesDelay: z
          .number()
          .optional()
          .describe('Delay in ms between page requests when using allPages'),
        excludes: z
          .array(z.string())
          .optional()
          .describe('Film types to exclude (e.g. "series", "tv-film")'),
        includesOnly: z
          .array(z.string())
          .optional()
          .describe('Only include these film types (e.g. "film")')
      },
      outputSchema: userRatingsOutput,
      annotations: {
        readOnlyHint: true,
        idempotentHint: true,
        openWorldHint: false
      }
    },
    async ({ user, page, allPages, allPagesDelay, excludes, includesOnly }) => {
      try {
        const results = await csfd.userRatings(user, {
          page,
          allPages,
          allPagesDelay,
          excludes: excludes as any,
          includesOnly: includesOnly as any
        });
        return {
          structuredContent: { results },
          content: [
            {
              type: 'text',
              text: `Retrieved ${results.length} user ratings successfully.`
            }
          ]
        };
      } catch (error) {
        return toolError('Error retrieving user ratings', error);
      }
    }
  );

  /**
   * TOOL 6: User Reviews
   * Description: Returns reviews written by a specific CSFD user.
   */
  server.registerTool(
    'get_user_reviews',
    {
      title: 'Get User Reviews',
      description:
        'Retrieves movie reviews written by a specific CSFD user. Returns a list of movies with their review text and rating.',
      inputSchema: {
        user: z.union([z.string(), z.number()]).describe('CSFD User ID (numeric) or username'),
        page: z.number().optional().describe('Page number to fetch (default: 1)'),
        allPages: z
          .boolean()
          .optional()
          .describe('Fetch all pages at once (use wisely, may be slow)'),
        allPagesDelay: z
          .number()
          .optional()
          .describe('Delay in ms between page requests when using allPages'),
        excludes: z
          .array(z.string())
          .optional()
          .describe('Film types to exclude (e.g. "series", "tv-film")'),
        includesOnly: z
          .array(z.string())
          .optional()
          .describe('Only include these film types (e.g. "film")')
      },
      outputSchema: userReviewsOutput,
      annotations: {
        readOnlyHint: true,
        idempotentHint: true,
        openWorldHint: false
      }
    },
    async ({ user, page, allPages, allPagesDelay, excludes, includesOnly }) => {
      try {
        const results = await csfd.userReviews(user, {
          page,
          allPages,
          allPagesDelay,
          excludes: excludes as any,
          includesOnly: includesOnly as any
        });
        return {
          structuredContent: { results },
          content: [
            {
              type: 'text',
              text: `Retrieved ${results.length} user reviews successfully.`
            }
          ]
        };
      } catch (error) {
        return toolError('Error retrieving user reviews', error);
      }
    }
  );

  /**
   * TOOL 7: Cinemas
   * Description: Returns cinema screenings for a given district and time period.
   */
  server.registerTool(
    'get_cinemas',
    {
      title: 'Get Cinemas',
      description:
        'Retrieves cinema screenings for a given district in Czech Republic. Returns a list of cinemas with their current screenings, showtimes, and movie names and ids.',
      inputSchema: {
        district: z.union([z.number(), z.string()]).describe('District ID (numeric) or name'),
        period: z
          .enum(['today', 'tomorrow', 'weekend', 'week', 'month', 'all'])
          .describe('Time period for screenings')
      },
      outputSchema: cinemasOutput,
      annotations: {
        readOnlyHint: true,
        idempotentHint: true,
        openWorldHint: false
      }
    },
    async ({ district, period }) => {
      try {
        const { cinemas, trending } = await csfd.cinema(district, period);
        return {
          structuredContent: { results: cinemas, trending },
          content: [
            {
              type: 'text',
              text: `Retrieved ${cinemas.length} cinema screenings successfully.`
            }
          ]
        };
      } catch (error) {
        return toolError('Error retrieving cinema data', error);
      }
    }
  );

  /**
   * TOOL 8: Charts
   * Description: Returns one of CSFD's charts of movies or series.
   */
  server.registerTool(
    'get_chart',
    {
      title: 'Get Chart',
      description:
        "Retrieves one of CSFD's charts of movies or TV series: the best or worst rated, the most favourite or the most controversial. Returns the places in order with ID, title, year, rating, genres, countries, directors and actors. Without a limit it returns the first page, places 1–99, in one request to CSFD; each further hundred costs another request. The best chart can be narrowed to years, e.g. the best films of 2025 with yearFrom and yearTo both 2025; its first page then holds places 1–100.",
      inputSchema: {
        type: z.enum(['movies', 'series']).describe('Movies or TV series'),
        category: z
          .enum(['best', 'worst', 'favorite', 'controversial'])
          .describe(
            'best or worst rated; favorite ranks by fans and has no rating; controversial ranks the most divided ratings'
          ),
        limit: z
          .number()
          .int()
          .min(1)
          .max(1000)
          .optional()
          .describe('How many places from the top (default 99, or 100 with years; max 1000)'),
        yearFrom: z
          .number()
          .int()
          .optional()
          .describe('Only titles from this year on; best chart only'),
        yearTo: z
          .number()
          .int()
          .optional()
          .describe('Only titles up to this year, included; best chart only')
      },
      outputSchema: chartOutput,
      annotations: {
        readOnlyHint: true,
        idempotentHint: true,
        openWorldHint: false
      }
    },
    async ({ type, category, limit, yearFrom, yearTo }) => {
      try {
        const results = await csfd.chart(type, category, { limit, yearFrom, yearTo });
        return {
          structuredContent: { results },
          content: [
            {
              type: 'text',
              text: `Retrieved ${results.length} places of the ${category} ${type} chart.`
            }
          ]
        };
      } catch (error) {
        return toolError('Error retrieving the chart', error);
      }
    }
  );

  /**
   * PROMPT: Actor's Top Rated Works
   * Example: "Find movies starring Mads Mikkelsen and give me the top 5 sorted by rating."
   */
  server.registerPrompt(
    'actor-top-rated',
    {
      title: 'Actor Top Rated',
      description: 'Finds and ranks the best movies of a specific actor or creator.',
      argsSchema: {
        actorName: z.string().describe('Name of the actor or director')
      }
    },
    async ({ actorName }) => {
      return {
        messages: [
          {
            role: 'user',
            content: {
              type: 'text',
              text: `First, search for the person "${actorName}" to get their ID. Then, retrieve their full profile to see their filmography. From the results, identify the top 5 highest-rated movies they acted in. Finally, provide a bulleted list with the movie titles, years, and their CSFD ratings.`
            }
          }
        ]
      };
    }
  );

  return server;
}
