import { test, expect } from '@playwright/test';
import { extractSourceCode } from '../../src/ai/source-code-extractor';

test('Should extract source code from an allowed TypeScript file', async () => {
  const result = await extractSourceCode({
    filePath: 'src/config/env.ts',
    line: 2,
    column: 1,
  });

  expect(result).toContain('> 2 | dotenv.config();');
});

test('Should reject extraction from an environment file', async () => {
  const result = await extractSourceCode({
    filePath: '.env.example',
    line: 1,
    column: 1,
  });

  expect(result).toBeUndefined();
});
