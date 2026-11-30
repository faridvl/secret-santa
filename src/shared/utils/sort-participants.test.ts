import { describe, expect, it } from 'vitest';
import { sortByName } from '@/shared/utils/sort-participants';

describe('sortByName', () => {
  it('ordena alfabético en español, con tildes y la ñ en su lugar, sin mutar la entrada', () => {
    const input = [
      { name: 'Óscar' },
      { name: 'Zoe' },
      { name: 'Ñandú' },
      { name: 'ana' },
      { name: 'Nora' },
    ];
    const sorted = sortByName(input).map((item) => item.name);
    expect(sorted).toEqual(
      ['ana', 'Ñandú', 'Nora', 'Óscar', 'Zoe'].toSorted((a, b) => a.localeCompare(b, 'es')),
    );
    expect(sorted.indexOf('Nora')).toBeLessThan(sorted.indexOf('Ñandú') + 1);
    expect(input[0].name).toBe('Óscar');
  });
});
