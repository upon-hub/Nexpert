/**
 * Worker bindings and shared types.
 */
export interface Bindings {
  ENVIRONMENT?: string;
  DB?: D1Database;
  JWT_SECRET?: string;
  FRONTEND_URL?: string;
  CACHE?: KVNamespace;
}
