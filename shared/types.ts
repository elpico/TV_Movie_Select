
/**
 * NOTE FOR LLM: 
 * We use a local Prisma Client output to avoid IDE resolution issues with @prisma/client.
 * The source of truth is /server/prisma/schema.prisma. 
 * After schema changes, run 'npx prisma generate' in the /server directory.
 * Types are generated to /server/src/generated/client and imported here.
 */
import { 
  FamilyMember as PrismaFamilyMember, 
  Session as PrismaSession, 
  SessionMember as PrismaSessionMember,
  Movie as PrismaMovie, 
  Vote as PrismaVote 
} from '../server/src/generated/client';

/** * DATABASE MODELS
 * We re-export these from Prisma to ensure your UI matches your DB perfectly.
 */

// We use "Omit" or "type" to align the database strings with your strict UI unions
export type Session = PrismaSession & {
    status: 'active' | 'inactive'; // Overrides string with your specific union
};

export type FamilyMember = PrismaFamilyMember & {
    votes?: Vote[];
    sessionMembers?: SessionMember[];
};

export type SessionMember = PrismaSessionMember & {
    session?: Session;
    member?: FamilyMember;
};

export type Movie = PrismaMovie & {
    type: 'movie' | 'series'; // Overrides string with your specific union
};

export type Vote = PrismaVote & {
    category: 'next_movie' | 'next_series'; // Overrides string with your specific union
    member?: FamilyMember;
    movie?: Movie;
    session?: Session;
};

/**
 * UI & API TYPES
 * These stay as standard interfaces because they aren't in your Database.
 */

export interface VoteStats {
    movie: Movie;
    count: number;
    percentage: number;
}

export interface SearchResult {
    id: number;
    title?: string;
    name?: string;
    overview?: string;
    poster_path: string | null;
    vote_average: number;
    release_date?: string;
    first_air_date?: string;
    media_type: 'movie' | 'tv';
    type: 'movie' | 'series';
    popularity: number;
}

export interface SearchResponse {
    results: SearchResult[];
}

export interface TMDBMovie {
    id: number;
    title: string;
    overview: string;
    poster_path: string | null;
    vote_average: number;
    release_date: string;
    genres: { name: string }[];
    videos: { results: { key: string; type: string; site: string }[] };
}

export interface TMDBTV {
    id: number;
    name: string;
    overview: string;
    poster_path: string | null;
    vote_average: number;
    first_air_date: string;
    genres: { name: string }[];
    videos: { results: { key: string; type: string; site: string }[] };
}