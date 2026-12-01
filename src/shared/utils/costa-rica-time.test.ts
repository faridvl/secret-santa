import { describe, expect, it } from 'vitest';
import {
  costaRicaInputToIso,
  formatCostaRicaDateTime,
  isoToCostaRicaInput,
} from './costa-rica-time';

describe('hora de Costa Rica', () => {
  it('convierte la hora local de Costa Rica a UTC', () => {
    expect(costaRicaInputToIso('2026-12-10T18:00')).toBe('2026-12-11T00:00:00.000Z');
    expect(costaRicaInputToIso('2026-12-10T00:00')).toBe('2026-12-10T06:00:00.000Z');
  });

  it('va y vuelve sin cambiar el valor', () => {
    for (const local of ['2026-12-10T18:00', '2026-01-01T00:00', '2026-12-31T23:59']) {
      const iso = costaRicaInputToIso(local);
      expect(iso).not.toBeNull();
      expect(isoToCostaRicaInput(iso as string)).toBe(local);
    }
  });

  it('rechaza un valor que no es fecha y hora', () => {
    expect(costaRicaInputToIso('')).toBeNull();
    expect(costaRicaInputToIso('2026-12-10')).toBeNull();
    expect(costaRicaInputToIso('2026-13-40T99:99')).toBeNull();
  });

  it('formatea en español de Costa Rica, 12 horas', () => {
    expect(formatCostaRicaDateTime('2026-12-11T00:00:00.000Z').replace(/\s/g, ' ')).toBe(
      '10 de diciembre, 6:00 p. m.',
    );
    expect(formatCostaRicaDateTime('2026-12-10T15:30:00.000Z').replace(/\s/g, ' ')).toBe(
      '10 de diciembre, 9:30 a. m.',
    );
  });
});
