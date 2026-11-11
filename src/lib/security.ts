/**
 * Security and sanitization utilities to prevent Script Injection (XSS),
 * malicious HTML attribute injection, and dangerous URI schemes.
 */

export interface SanitizeOptions {
  /** If true, converts HTML special characters to HTML entities. Default: false */
  escapeSpecialChars?: boolean;
  /** If true, completely strips all HTML tags leaving only text content. Default: false */
  stripAllTags?: boolean;
  /** If true, trims surrounding whitespace. Default: true */
  trim?: boolean;
}

// Regex matching complete script tags and their inner content
const SCRIPT_TAG_REGEX = /<script\b[^>]*>([\s\S]*?)<\/script>/gi;
// Unclosed script tags that run to the end of string or unclosed tag
const UNCLOSED_SCRIPT_WITH_CONTENT_REGEX = /<script\b[^>]*>[\s\S]*$/gi;
const UNCLOSED_SCRIPT_REGEX = /<script\b[^>]*>/gi;
const CLOSE_SCRIPT_REGEX = /<\/script>/gi;
// Residual broken script tag starts like <scr or <script
const BROKEN_SCRIPT_START_REGEX = /<scr(?:ipt)?\b[^>]*$/gi;

// Dangerous elements that should never be present in user inputs
const DANGEROUS_TAGS_REGEX = /<\/?(?:iframe|object|embed|applet|meta|link|style|form|base|frame|frameset)\b[^>]*>/gi;

// Inline event handlers: onload, onerror, onclick, onmouseover, onfocus, ontoggle, etc.
const EVENT_HANDLER_REGEX = /\s*on[a-zA-Z]+\s*=\s*(?:"[^"]*"|'[^']*'|[^\s>]+)/gi;

// Dangerous protocols: javascript:, vbscript:, data:text/html, data:application/javascript
const DANGEROUS_PROTOCOL_REGEX = /(?:javascript|vbscript)\s*:|(?:data\s*:\s*(?:text\/html|application\/javascript)[^,]*[,;:])|(?:data\s*:\s*text\/html)/gi;

// HTML special characters map for escaping
const HTML_ESCAPE_MAP: Record<string, string> = {
  "&": "&amp;",
  "<": "&lt;",
  ">": "&gt;",
  '"': "&quot;",
  "'": "&#x27;",
};

/**
 * Escapes HTML special characters into their safe entity equivalents.
 */
export function escapeHtml(str: string): string {
  if (typeof str !== "string") return "";
  return str.replace(/[&<>"']/g, (match) => HTML_ESCAPE_MAP[match] || match);
}

/**
 * Sanitizes an input string to eliminate script injection and XSS attack vectors.
 * Recursively cleans nested or obfuscated script patterns (e.g., <<script>script>).
 */
export function sanitizeInput(input: unknown, options: SanitizeOptions = {}): string {
  if (input === null || input === undefined) return "";
  let value = String(input);

  // Remove null bytes and dangerous control characters
  value = value.replace(/\0/g, "");

  // Iteratively remove script tags to prevent bypasses like <scr<script>ipt>
  let prevValue = "";
  while (prevValue !== value) {
    prevValue = value;
    value = value
      .replace(SCRIPT_TAG_REGEX, "")
      .replace(UNCLOSED_SCRIPT_WITH_CONTENT_REGEX, "")
      .replace(UNCLOSED_SCRIPT_REGEX, "")
      .replace(CLOSE_SCRIPT_REGEX, "");
  }

  // Remove broken residual script starters left from nested bypass attempts
  value = value.replace(BROKEN_SCRIPT_START_REGEX, "");

  // Remove dangerous executable / frame tags
  prevValue = "";
  while (prevValue !== value) {
    prevValue = value;
    value = value.replace(DANGEROUS_TAGS_REGEX, "");
  }

  // Strip event handler attributes (onerror=, onload=, onclick=, etc.)
  value = value.replace(EVENT_HANDLER_REGEX, "");

  // Neutralize dangerous pseudo-protocols like javascript:, vbscript:, data:text/html
  value = value.replace(DANGEROUS_PROTOCOL_REGEX, "");

  // Optional: strip all HTML tags if specified
  if (options.stripAllTags) {
    value = value.replace(/<[^>]*>/g, "");
  }

  // Optional: escape special HTML characters
  if (options.escapeSpecialChars) {
    value = escapeHtml(value);
  }

  if (options.trim !== false) {
    value = value.trim();
  }

  return value;
}

/**
 * Sanitizes URLs to prevent javascript:, vbscript:, and dangerous data: schemes.
 */
export function sanitizeUrl(url: unknown, defaultUrl = "#"): string {
  if (typeof url !== "string") return defaultUrl;
  const trimmed = url.trim();

  // Check for dangerous protocol patterns
  if (/^(?:javascript|vbscript|data\s*:\s*(?:text\/html|application\/javascript))/i.test(trimmed)) {
    return defaultUrl;
  }

  return trimmed;
}

/**
 * Scans an input string to detect script injection / XSS signatures.
 */
export function detectScriptInjection(input: unknown): { hasInjection: boolean; patterns: string[] } {
  if (typeof input !== "string") return { hasInjection: false, patterns: [] };

  const patterns: string[] = [];

  if (/<script\b/i.test(input)) patterns.push("script_tag");
  if (/\bon[a-zA-Z]+\s*=/i.test(input)) patterns.push("event_handler");
  if (/(?:javascript|vbscript)\s*:/i.test(input) || /data\s*:\s*text\/html/i.test(input)) patterns.push("dangerous_protocol");
  if (/<\/?(?:iframe|object|embed)\b/i.test(input)) patterns.push("dangerous_tag");

  return {
    hasInjection: patterns.length > 0,
    patterns,
  };
}

/**
 * Recursively sanitizes all string fields within an object, array, or primitive.
 */
export function sanitizeObject<T>(obj: T, options?: SanitizeOptions): T {
  if (obj === null || obj === undefined) return obj;

  if (typeof obj === "string") {
    return sanitizeInput(obj, options) as unknown as T;
  }

  if (Array.isArray(obj)) {
    return obj.map((item) => sanitizeObject(item, options)) as unknown as T;
  }

  if (typeof obj === "object" && !(obj instanceof Date) && !(obj instanceof RegExp)) {
    const result: Record<string, unknown> = {};
    for (const [key, value] of Object.entries(obj)) {
      result[key] = sanitizeObject(value, options);
    }
    return result as T;
  }

  return obj;
}
