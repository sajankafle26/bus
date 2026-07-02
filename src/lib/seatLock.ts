/**
 * In-memory seat lock store with automatic expiry.
 *
 * Locks expire after LOCK_TTL_MS (5 minutes). A periodic cleanup
 * removes expired entries every CLEANUP_INTERVAL_MS (1 minute).
 *
 * Key format: `${tripId}:${seatId}` → { userId, expiresAt }
 */

interface LockEntry {
  userId: string;
  expiresAt: number;
}

const LOCK_TTL_MS = 5 * 60 * 1000; // 5 minutes
const CLEANUP_INTERVAL_MS = 60 * 1000; // 1 minute

// Global store — survives across API route handler invocations within one process
const locks = new Map<string, LockEntry>();

// Periodic cleanup
let lastCleanup = Date.now();
function maybeCleanup() {
  const now = Date.now();
  if (now - lastCleanup < CLEANUP_INTERVAL_MS) return;
  lastCleanup = now;
  for (const [key, entry] of locks) {
    if (now > entry.expiresAt) {
      locks.delete(key);
    }
  }
}

function lockKey(tripId: string, seatId: string): string {
  return `${tripId}:${seatId}`;
}

/**
 * Attempt to lock a set of seats for a user.
 * Returns { success: true } if all seats were locked,
 * or { success: false, lockedBy: string } if any seat is already held by someone else.
 */
export function lockSeats(
  tripId: string,
  seatIds: string[],
  userId: string
): { success: true; expiresAt: number } | { success: false; conflictSeat: string; lockedBy: string } {
  maybeCleanup();
  const now = Date.now();
  const expiresAt = now + LOCK_TTL_MS;

  // First pass — check for conflicts (don't lock anything yet)
  for (const seatId of seatIds) {
    const key = lockKey(tripId, seatId);
    const existing = locks.get(key);
    if (existing && now < existing.expiresAt && existing.userId !== userId) {
      return { success: false, conflictSeat: seatId, lockedBy: existing.userId };
    }
  }

  // Second pass — acquire locks
  for (const seatId of seatIds) {
    const key = lockKey(tripId, seatId);
    locks.set(key, { userId, expiresAt });
  }

  return { success: true, expiresAt };
}

/**
 * Release locks held by a specific user for specific seats.
 */
export function unlockSeats(tripId: string, seatIds: string[], userId: string): void {
  for (const seatId of seatIds) {
    const key = lockKey(tripId, seatId);
    const existing = locks.get(key);
    if (existing && existing.userId === userId) {
      locks.delete(key);
    }
  }
}

/**
 * Release all locks held by a specific user (e.g. on disconnect or booking complete).
 */
export function unlockAllForUser(userId: string): void {
  for (const [key, entry] of locks) {
    if (entry.userId === userId) {
      locks.delete(key);
    }
  }
}

/**
 * Get all seat IDs that are currently locked for a given trip (regardless of user).
 * Expired locks are automatically skipped.
 */
export function getLockedSeats(tripId: string): string[] {
  maybeCleanup();
  const now = Date.now();
  const prefix = `${tripId}:`;
  const locked: string[] = [];

  for (const [key, entry] of locks) {
    if (key.startsWith(prefix) && now < entry.expiresAt) {
      const seatId = key.slice(prefix.length);
      locked.push(seatId);
    }
  }

  return locked;
}

/**
 * Check if specific seats are locked by someone other than the given user.
 */
export function getLockedByOthers(tripId: string, seatIds: string[], userId: string): string[] {
  maybeCleanup();
  const now = Date.now();
  const lockedByOthers: string[] = [];

  for (const seatId of seatIds) {
    const key = lockKey(tripId, seatId);
    const existing = locks.get(key);
    if (existing && now < existing.expiresAt && existing.userId !== userId) {
      lockedByOthers.push(seatId);
    }
  }

  return lockedByOthers;
}

/**
 * Extend locks (called when user is still on checkout page).
 * Returns true if locks were extended.
 */
export function extendLocks(tripId: string, seatIds: string[], userId: string): boolean {
  maybeCleanup();
  const now = Date.now();
  const expiresAt = now + LOCK_TTL_MS;

  // Verify user still holds the locks
  for (const seatId of seatIds) {
    const key = lockKey(tripId, seatId);
    const existing = locks.get(key);
    if (!existing || existing.userId !== userId || now > existing.expiresAt) {
      return false;
    }
  }

  // Extend
  for (const seatId of seatIds) {
    const key = lockKey(tripId, seatId);
    locks.set(key, { userId, expiresAt });
  }

  return true;
}

/**
 * Consume locks — called after successful booking to release them.
 */
export function consumeLocks(tripId: string, seatIds: string[], userId: string): void {
  unlockSeats(tripId, seatIds, userId);
}
