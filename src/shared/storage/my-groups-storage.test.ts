import { describe, expect, it } from 'vitest';
import {
  MY_GROUPS_MAX,
  parseSavedGroups,
  removeSavedGroup,
  upsertSavedGroup,
  type SavedGroup,
} from '@/shared/storage/my-groups-storage';

const build = (token: string, savedAt = 1): SavedGroup => ({
  token,
  slug: `slug-${token}`,
  name: `Grupo ${token}`,
  savedAt,
});

describe('my-groups-storage', () => {
  it('parsea datos dañados como lista vacía', () => {
    expect(parseSavedGroups(null)).toEqual([]);
    expect(parseSavedGroups('{no es json')).toEqual([]);
    expect(parseSavedGroups('{"a":1}')).toEqual([]);
  });

  it('descarta entradas inválidas y conserva las buenas', () => {
    const raw = JSON.stringify([build('a'), { token: 1 }]);
    expect(parseSavedGroups(raw)).toEqual([build('a')]);
  });

  it('pone el más reciente primero y no duplica por token', () => {
    const result = upsertSavedGroup(
      [build('a'), build('b')],
      { token: 'b', slug: 's', name: 'Nuevo' },
      9,
    );
    expect(result.map((group) => group.token)).toEqual(['b', 'a']);
    expect(result[0]).toEqual({ token: 'b', slug: 's', name: 'Nuevo', savedAt: 9 });
  });

  it('guarda un grupo de participante sin token y no duplica por slug', () => {
    const result = upsertSavedGroup([build('a')], { slug: 'slug-a', name: 'Otro' }, 5);
    expect(result).toEqual([{ token: 'a', slug: 'slug-a', name: 'Otro', savedAt: 5 }]);
    const fresh = upsertSavedGroup([], { slug: 'x', name: 'X' }, 5);
    expect(fresh[0].token).toBeNull();
  });

  it('acepta entradas guardadas sin token', () => {
    const raw = JSON.stringify([{ token: null, slug: 's', name: 'N', savedAt: 1 }]);
    expect(parseSavedGroups(raw)).toHaveLength(1);
  });

  it('respeta el tope', () => {
    const many = Array.from({ length: MY_GROUPS_MAX }, (_, index) => build(`t${index}`));
    const result = upsertSavedGroup(many, { token: 'nuevo', slug: 's', name: 'N' }, 2);
    expect(result).toHaveLength(MY_GROUPS_MAX);
    expect(result[0].token).toBe('nuevo');
  });

  it('quita por token', () => {
    expect(removeSavedGroup([build('a'), build('b')], 'a')).toEqual([build('b')]);
  });
});
