import { describe, expect, it } from 'vitest';
import { jsonLd } from '../src/lib/seo';

describe('jsonLd', () => {
  it('escapes "<" so data cannot close the script tag', () => {
    const output = jsonLd({ name: '</script><script>alert(1)</script>' });
    expect(output).not.toContain('<');
    expect(JSON.parse(output).name).toBe('</script><script>alert(1)</script>');
  });
});
