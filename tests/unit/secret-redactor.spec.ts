import { test, expect } from '@playwright/test';
import { redactSecrets, removeAnsiCodes } from '../../src/ai/secret-redactor';

test('Should redact password from key-value format', () => {
  const result = redactSecrets('password=SuperSecret123');
  expect(result).toBe('password=[REDACTED]');
});

test('Should redact bearer token', () => {
  const result = redactSecrets('Authorization: Bearer abc123SUPER_SECRET_TOKEN');
  expect(result).toBe('Authorization: Bearer [REDACTED]');
});

test('Should redact Authorization token', () => {
  const result = redactSecrets('Authorization: Token token_123456789');
  expect(result).toBe('Authorization: Token [REDACTED]');
});

test('Should redact bearer token case-insensitively', () => {
  const result = redactSecrets('authorization: bearer TOP_SECRET');
  expect(result).toContain('[REDACTED]');
  expect(result).not.toContain('TOP_SECRET');
});

test('Should redact password from source code', () => {
  const result = redactSecrets("const password = 'MySourceCodeSecret123';");
  expect(result).toBe("const password = '[REDACTED]';");
});

test('Should redact password from JSON', () => {
  const result = redactSecrets('{"username":"Jacob","password":"SuperSecret123"}');
  expect(result).toBe('{"username":"Jacob","password":"[REDACTED]"}');
});

test('Should redact double-quoted password from source code', () => {
  const result = redactSecrets(`const password = "secret123";`);
  expect(result).toBe('const password = "[REDACTED]";');
});

test('Should redact backtick-quoted password from source code', () => {
  const result = redactSecrets('const password = `secret123`;');
  expect(result).toBe('const password = `[REDACTED]`;');
});

test('Should remove ANSI codes', () => {
  const result = removeAnsiCodes('\x1B[31mExpected\x1B[39m');
  expect(result).toBe('Expected');
});

test('Should remove ANSI codes with multiple parameters', () => {
  const result = removeAnsiCodes('\x1B[1;31mExpected\x1B[0m');
  expect(result).toBe('Expected');
});

test('Should redact standalone RealWorld token', () => {
  const result = redactSecrets('Expected: "token_UNIT_DEMO"');
  expect(result).toBe('Expected: "[REDACTED]"');
});

test('Should redact token from JSON', () => {
  const result = redactSecrets('{"token":"secret123"}');
  expect(result).toBe('{"token":"[REDACTED]"}');
});

test('Should redact password containing an apostrophe', () => {
  const result = redactSecrets(`const password = "secret'123";`);
  expect(result).toBe('const password = "[REDACTED]";');
});

test('Should redact password containing an escaped quote', () => {
  const result = redactSecrets(String.raw`const password = "secret\"123";`);
  expect(result).toBe('const password = "[REDACTED]";');
});

test('Should redact password with an escaped quote from JSON', () => {
  const result = redactSecrets(JSON.stringify({ password: 'secret"123' }));
  expect(result).toBe('{"password":"[REDACTED]"}');
});

test('Should redact JSON-formatted Authorization header', () => {
  const result = redactSecrets('{"Authorization":"Bearer secret123"}');
  expect(result).toBe('{"Authorization":"Bearer [REDACTED]"}');
});

test('Should redact standalone JWT token', () => {
  const result = redactSecrets('Received: "eyJhbGciOiJIUzI1NiJ9.eyJzdWIiOiIxIn0.signature"');
  expect(result).toBe('Received: "[REDACTED]"');
});

test('Should redact OpenAI API key from key-value format', () => {
  const result = redactSecrets('OPENAI_API_KEY=sk-demo-just-a-test');
  expect(result).toBe('OPENAI_API_KEY=[REDACTED]');
});
