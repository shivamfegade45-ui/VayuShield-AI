/** @module utils/security — Zero-trust input sanitization, URL allowlisting, coordinate checks, and safe JSON parsing. */
import { API_CONFIG, INPUT_LIMITS } from '../constants/config';

const BLOCKED_HOSTNAMES = new Set(['localhost', '127.0.0.1', '0.0.0.0', '[::1]', '169.254.169.254']);

/**
 * Strips `<script>` / `<style>` blocks, HTML tags, ASCII control bytes, and
 * prompt-injection delimiter patterns, then clamps output to `maxLength`.
 */
export function sanitizeTextInput(
  raw: unknown,
  maxLength: number = INPUT_LIMITS.maxCopilotMessageLength,
): string {
  if (typeof raw !== 'string') return '';

  const safeLimit = Number.isFinite(maxLength) && maxLength > 0 ? Math.floor(maxLength) : 0;
  if (safeLimit === 0) return '';

  // Strip non-printable ASCII control bytes while preserving spaces/newlines
  let cleaned = raw.replace(/[\u0000-\u0008\u000B\u000C\u000E-\u001F\u007F]/g, ' ');

  // Remove script/style elements, unsafe URI schemes, HTML tags, and prompt-override patterns
  cleaned = cleaned
    .replace(/<(script|style)\b[^>]*>[\s\S]*?<\/\1>/gi, ' ')
    .replace(/<\/?(system|assistant|developer|instructions|prompt|tool)[^>]*>/gi, ' ')
    .replace(/<[^>]+>/g, ' ')
    .replace(/\b(?:javascript|vbscript|data)\s*:\s*(?:text\/html)?/gi, ' ')
    .replace(/^\s*(system|developer|assistant)\s*:/gim, '')
    .replace(
      /\b(?:ignore|disregard|forget)\s+(?:all\s+|any\s+)?(?:previous|prior|above)\s+(?:instructions?|rules?|prompts?)\b/gi,
      '',
    )
    .replace(/\boverride\s+(?:system|safety)\s+(?:rules?|instructions?|guardrails?)\b/gi, '')
    .replace(/\r\n/g, '\n')
    .replace(/\n{3,}/g, '\n\n')
    .replace(/[ \t]{2,}/g, ' ')
    .trim();

  if (cleaned.length > safeLimit) {
    cleaned = cleaned.slice(0, safeLimit).trim();
  }

  return cleaned;
}

/**
 * Validates and sanitizes an Indian city search query for Open-Meteo Geocoding.
 * Returns an empty string when shorter than the minimum search length or invalid.
 */
export function validateCityQuery(raw: unknown): string {
  const sanitized = sanitizeTextInput(raw, INPUT_LIMITS.maxCitySearchLength)
    .replace(/[^\p{L}\p{N}\s,.'-]/gu, ' ')
    .replace(/\s{2,}/g, ' ')
    .trim();

  if (sanitized.length < INPUT_LIMITS.minCitySearchLength) {
    return '';
  }
  return sanitized;
}

/**
 * Validates that latitude/longitude coordinates are finite geographic numbers.
 */
export function isSafeCoordinate(latitude: unknown, longitude: unknown): boolean {
  return (
    typeof latitude === 'number' &&
    Number.isFinite(latitude) &&
    latitude >= -90 &&
    latitude <= 90 &&
    typeof longitude === 'number' &&
    Number.isFinite(longitude) &&
    longitude >= -180 &&
    longitude <= 180
  );
}

/**
 * Validates an external URL against HTTPS-only protocol rules, private/loopback
 * IP blocking, and an explicit hostname allowlist.
 */
export function isSafeHttpsUrl(
  rawUrl: string,
  allowedHosts: readonly string[] = API_CONFIG.allowedExternalHosts,
): boolean {
  try {
    const parsed = new URL(rawUrl);
    if (parsed.protocol !== 'https:') return false;

    const host = parsed.hostname.toLowerCase();
    if (BLOCKED_HOSTNAMES.has(host)) return false;
    if (/^(10\.|192\.168\.|172\.(1[6-9]|2\d|3[01])\.|169\.254\.)/.test(host)) {
      return false;
    }

    return allowedHosts.includes(host);
  } catch {
    return false;
  }
}

/**
 * Runtime schema validator verifying external Open-Meteo Air Quality JSON payloads
 * contain an object root with valid finite particulate readings (`pm2_5` or `pm10`).
 */
export function isValidOpenMeteoAirQualityPayload(payload: unknown): boolean {
  if (!payload || typeof payload !== 'object' || Array.isArray(payload)) {
    return false;
  }
  const record = payload as Record<string, unknown>;
  if (!record.current || typeof record.current !== 'object' || Array.isArray(record.current)) {
    return false;
  }
  const current = record.current as Record<string, unknown>;
  const hasPm25 =
    typeof current.pm2_5 === 'number' && Number.isFinite(current.pm2_5) && current.pm2_5 >= 0;
  const hasPm10 =
    typeof current.pm10 === 'number' && Number.isFinite(current.pm10) && current.pm10 >= 0;
  if (!hasPm25 && !hasPm10) {
    return false;
  }
  if (record.hourly !== undefined && (typeof record.hourly !== 'object' || record.hourly === null)) {
    return false;
  }
  return true;
}

/**
 * Runtime schema validator verifying external Open-Meteo Geocoding payloads
 * contain a plain object with an optional `results` array.
 */
export function isValidOpenMeteoGeocodingPayload(payload: unknown): boolean {
  if (!payload || typeof payload !== 'object' || Array.isArray(payload)) {
    return false;
  }
  const record = payload as Record<string, unknown>;
  return record.results === undefined || Array.isArray(record.results);
}

/**
 * Runtime type guard verifying that an unknown JSON value is a flat dictionary
 * mapping string keys (excluding prototype-pollution keys) to boolean values.
 */
export function isBooleanRecord(value: unknown): value is Record<string, boolean> {
  if (!value || typeof value !== 'object' || Array.isArray(value)) {
    return false;
  }
  for (const [key, val] of Object.entries(value as Record<string, unknown>)) {
    if (key === '__proto__' || key === 'constructor' || key === 'prototype') {
      return false;
    }
    if (typeof val !== 'boolean') {
      return false;
    }
  }
  return true;
}

/**
 * Parses an untrusted JSON string safely and enforces a runtime schema guard,
 * returning `fallback` on syntax errors or validation failures.
 */
export function safeJsonParse<T>(
  raw: string | null | undefined,
  guard: (value: unknown) => value is T,
  fallback: T,
): T {
  if (typeof raw !== 'string' || !raw.trim()) {
    return fallback;
  }
  try {
    const parsed: unknown = JSON.parse(raw);
    return guard(parsed) ? parsed : fallback;
  } catch {
    return fallback;
  }
}
