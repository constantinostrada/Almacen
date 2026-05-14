import { strict as assert } from 'node:assert';
import { readFile } from 'node:fs/promises';
import { dirname, resolve } from 'node:path';
import { fileURLToPath } from 'node:url';
import { describe, it } from 'node:test';

const __filename = fileURLToPath(import.meta.url);
const __dirname = dirname(__filename);
const PAGE_PATH = resolve(__dirname, 'page.tsx');

describe('src/app/page.tsx — Dashboard page', () => {
  it('AC3 page — exports dynamic = "force-dynamic" so Next.js fetches fresh data per request', async () => {
    const source = await readFile(PAGE_PATH, 'utf8');
    assert.match(
      source,
      /export\s+const\s+dynamic\s*=\s*['"]force-dynamic['"]/,
      'page must opt out of static caching with `export const dynamic = "force-dynamic"`',
    );
  });

  it('AC1 page — invokes the dashboard use case factory and maps a card per summary', async () => {
    const source = await readFile(PAGE_PATH, 'utf8');
    assert.match(
      source,
      /makeGetBranchMonthlyExpenseSummary\s*\(\s*\)/,
      'page must call the dashboard use case factory',
    );
    assert.match(
      source,
      /summaries\.map\s*\(/,
      'page must render one card per summary entry',
    );
    assert.match(source, /data-testid=['"]branch-card['"]/);
    assert.match(source, /data-testid=['"]branch-name['"]/);
    assert.match(source, /data-testid=['"]branch-total['"]/);
  });
});
