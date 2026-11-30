import { describe, expect, it } from 'vitest';
import { parseNamesList } from '@/shared/utils/parse-names-list';

describe('parseNamesList', () => {
  it('separa por saltos de línea y comas', () => {
    expect(parseNamesList('Ana, Beto\nCarla')).toEqual(['Ana', 'Beto', 'Carla']);
  });

  it('quita viñetas y numeración al inicio', () => {
    expect(parseNamesList('1. Ana\n2) Beto\n- Carla\n• Diego\n* Eva')).toEqual([
      'Ana',
      'Beto',
      'Carla',
      'Diego',
      'Eva',
    ]);
  });

  it('quita el punto final suelto pero respeta los internos', () => {
    expect(parseNamesList('Okito.\nK. Vindas')).toEqual(['Okito', 'K. Vindas']);
  });

  it('descarta vacíos y espacios', () => {
    expect(parseNamesList('  \n\r\n Ana ,, \n')).toEqual(['Ana']);
  });
});
