export function redactSecrets(value: string): string {
  let redacted = value;

  // Redacts tokens from plain and JSON-formatted Authorization headers.
  redacted = redacted.replace(
    /(\bAuthorization["']?\s*:\s*["']?(?:Bearer|Token)\s+)(?:\[REDACTED\]|[^\s"']+)/gi,
    '$1[REDACTED]',
  );

  // Redacts quoted credentials, including escaped characters.
  redacted = redacted.replace(
    /((?:password|token|api[_-]?key)\s*=\s*)(['"`])(?:\\[\s\S]|(?!\2)[^\\])*\2/gi,
    '$1$2[REDACTED]$2',
  );

  // Redacts unquoted credentials in key-value format.
  redacted = redacted.replace(/((?:password|token|api[_-]?key)\s*=\s*)[^'"`\s]+/gi, '$1[REDACTED]');

  // Redacts credentials stored as JSON string values.
  redacted = redacted.replace(
    /("(?:password|token|jwtToken|accessToken|refreshToken|apiKey|OPENAI_API_KEY)"\s*:\s*)"(?:\\[\s\S]|[^"\\])*"/gi,
    '$1"[REDACTED]"',
  );

  // Redacts standalone RealWorld tokens.
  redacted = redacted.replace(/\btoken_[a-z0-9_-]+/gi, '[REDACTED]');

  // Redacts standalone JWT tokens.
  redacted = redacted.replace(/\beyJ[a-z0-9_-]+\.[a-z0-9_-]+\.[a-z0-9_-]+/gi, '[REDACTED]');

  return redacted;
}

export function removeAnsiCodes(value: string): string {
  let cleanText = value;
  // Removes terminal formatting codes to keep AI input clean and readable.
  cleanText = cleanText.replace(/\x1B\[[\d;]+m/g, '');
  return cleanText;
}
