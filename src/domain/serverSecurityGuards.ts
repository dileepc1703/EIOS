/**
 * EIOS — Server Security, Epistemic Integrity & Input Validation Guards
 * Pure, dependency-free (Node built-in crypto only) security controls for
 * rate limiting, real SHA-256 integrity hashing, RBAC mutation enforcement,
 * and input sanitization.
 */

import crypto from 'node:crypto';
import type { RbacRole } from './eiosTypes';

export type MutationAction =
  | 'OCR_CORRECTION'
  | 'TRACE_RECONCILE'
  | 'CMS_IMPORT'
  | 'CONSTITUENCY_ENRICH'
  | 'SOURCE_PULSE';

const ROLE_PERMISSIONS: Record<MutationAction, ReadonlySet<RbacRole>> = {
  OCR_CORRECTION: new Set<RbacRole>(['Verifier', 'Publisher', 'Admin', 'Research Lead']),
  TRACE_RECONCILE: new Set<RbacRole>(['Analyst', 'Research Lead', 'Verifier', 'Publisher', 'Admin']),
  CMS_IMPORT: new Set<RbacRole>(['Research Lead', 'Verifier', 'Publisher', 'Admin']),
  CONSTITUENCY_ENRICH: new Set<RbacRole>(['Research Lead', 'Verifier', 'Publisher', 'Admin']),
  SOURCE_PULSE: new Set<RbacRole>(['Analyst', 'Research Lead', 'Verifier', 'Publisher', 'Admin']),
};

export interface RoleAuthResult {
  allowed: boolean;
  normalizedRole: RbacRole;
  reason?: string;
}

const VALID_RBAC_ROLES: ReadonlySet<string> = new Set([
  'Viewer',
  'Analyst',
  'Research Lead',
  'Verifier',
  'Publisher',
  'Admin',
  'Auditor',
]);

/**
 * Enforces explicit mutation authorization rules.
 * Note: Full identity verification requires Firebase Auth / OIDC tokens (Stage B);
 * this guard blocks unauthorized workspace roles (e.g. Viewer, Auditor, unknown values)
 * from mutating canonical or staging records.
 */
export function authorizeMutationRole(
  rawRole: unknown,
  action: MutationAction
): RoleAuthResult {
  const roleStr = typeof rawRole === 'string' ? rawRole.trim() : '';
  if (!VALID_RBAC_ROLES.has(roleStr)) {
    return {
      allowed: false,
      normalizedRole: 'Viewer',
      reason: `Unrecognized RBAC role "${roleStr || 'empty'}". Write action "${action}" denied.`,
    };
  }
  const role = roleStr as RbacRole;
  const allowedRoles = ROLE_PERMISSIONS[action];
  if (!allowedRoles.has(role)) {
    return {
      allowed: false,
      normalizedRole: role,
      reason: `Role "${role}" is read-only for "${action}". Permitted roles: ${Array.from(allowedRoles).join(', ')}.`,
    };
  }
  return { allowed: true, normalizedRole: role };
}

/**
 * Computes a real cryptographic SHA-256 digest prefixed with "sha256:".
 */
export function computeRealSha256(payload: unknown): string {
  const serialized = typeof payload === 'string' ? payload : JSON.stringify(payload);
  const hex = crypto.createHash('sha256').update(serialized, 'utf8').digest('hex');
  return `sha256:${hex}`;
}

/**
 * Validates and bounds free-text prompt / query inputs to prevent prompt-flooding DoS.
 */
export function validatePromptInput(
  raw: unknown,
  options: { fieldName: string; minLength?: number; maxLength?: number }
): { valid: true; value: string } | { valid: false; error: string } {
  const minLength = options.minLength ?? 2;
  const maxLength = options.maxLength ?? 1500;
  if (typeof raw !== 'string') {
    return { valid: false, error: `${options.fieldName} must be a non-empty string.` };
  }
  // Strip null bytes & control chars except newlines/tabs
  const cleaned = raw.replace(/[\u0000-\u0008\u000B\u000C\u000E-\u001F\u007F]/g, '').trim();
  if (cleaned.length < minLength) {
    return {
      valid: false,
      error: `${options.fieldName} must be at least ${minLength} characters.`,
    };
  }
  if (cleaned.length > maxLength) {
    return {
      valid: false,
      error: `${options.fieldName} exceeds maximum length of ${maxLength} characters.`,
    };
  }
  return { valid: true, value: cleaned };
}

/**
 * Sanitizes Wikipedia page titles to prevent SSRF / path-traversal / query injection.
 */
export function sanitizeWikipediaTitle(rawTitle: unknown): string | null {
  if (typeof rawTitle !== 'string') return null;
  const cleaned = rawTitle
    .replace(/[\u0000-\u001F\u007F]/g, '')
    .replace(/\.\./g, '')
    .replace(/[/?#\\]/g, ' ')
    .replace(/\s+/g, ' ')
    .trim();
  if (!cleaned || cleaned.length > 160) return null;
  return cleaned;
}

/**
 * Pure in-memory sliding-window rate limiter keyed by client IP + route bucket.
 */
export class SlidingWindowRateLimiter {
  private readonly hits = new Map<string, number[]>();
  private readonly maxRequests: number;
  private readonly windowMs: number;

  constructor(maxRequests: number, windowMs: number) {
    this.maxRequests = Math.max(1, maxRequests);
    this.windowMs = Math.max(1000, windowMs);
  }

  check(key: string, nowMs = Date.now()): {
    allowed: boolean;
    remaining: number;
    retryAfterSec: number;
  } {
    const cutoff = nowMs - this.windowMs;
    const prev = this.hits.get(key) || [];
    const active = prev.filter((ts) => ts > cutoff);

    if (active.length >= this.maxRequests) {
      const oldestActive = active[0];
      const retryAfterMs = Math.max(1000, oldestActive + this.windowMs - nowMs);
      this.hits.set(key, active);
      return {
        allowed: false,
        remaining: 0,
        retryAfterSec: Math.ceil(retryAfterMs / 1000),
      };
    }

    active.push(nowMs);
    this.hits.set(key, active);

    // Prevent unbounded map growth across random IPs
    if (this.hits.size > 2000) {
      for (const [k, timestamps] of this.hits.entries()) {
        if (timestamps.every((ts) => ts <= cutoff)) {
          this.hits.delete(k);
        }
      }
    }

    return {
      allowed: true,
      remaining: Math.max(0, this.maxRequests - active.length),
      retryAfterSec: 0,
    };
  }
}

/**
 * Clamps an array to a maximum length to prevent unbounded in-memory growth.
 */
export function capArrayLength<T>(items: T[], maxLen: number): T[] {
  return items.length > maxLen ? items.slice(0, maxLen) : items;
}

/**
 * Validates an untrusted external URL so only safe http/https URLs are stored or linked.
 * Blocks javascript:, data:, vbscript:, file:, and malformed URLs.
 */
export function sanitizeExternalHttpUrl(rawUrl: unknown): string | null {
  if (typeof rawUrl !== 'string') return null;
  const trimmed = rawUrl.trim();
  if (!trimmed || trimmed.length > 2048) return null;
  try {
    const parsed = new URL(trimmed);
    if (parsed.protocol !== 'http:' && parsed.protocol !== 'https:') {
      return null;
    }
    return parsed.toString();
  } catch {
    return null;
  }
}
