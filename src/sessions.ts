/**
 * Shared in-memory session store.
 * Imported by auth and users modules to avoid circular dependencies.
 */
export const sessions: Record<string, { userId: number; expiresAt: number }> = {};
