import { test, expect } from '@playwright/test';
import { buildFailurePrompt } from '../../src/ai/failure-analyzer';

test('Should redact sensitive information from failure prompt', () => {
  const prompt = buildFailurePrompt({
    testName: 'Failed test token_TEST_NAME',
    errorMessage: 'Expected: "token_\x1b[31mUNIT_DEMO\x1b[0m"',
    stackTrace: 'Error: password=DemoStackPassword',
    sourceCode: 'const password = "DemoSourcePassword";',
  });

  expect(prompt).not.toContain('token_TEST_NAME');
  expect(prompt).not.toContain('token_UNIT_DEMO');
  expect(prompt).not.toContain('UNIT_DEMO');
  expect(prompt).not.toContain('DemoStackPassword');
  expect(prompt).not.toContain('DemoSourcePassword');
  expect(prompt).toContain('Expected: "[REDACTED]"');
});

test('Should build failure prompt without optional diagnostic data', () => {
  const prompt = buildFailurePrompt({
    testName: 'Example test',
    errorMessage: 'Example error',
  });

  expect(prompt).toContain('Example test');
  expect(prompt).toContain('Example error');
  expect(prompt).toContain('Not available');
});
