import { describe, expect, it } from 'vitest';
import { stripEmoji } from './strip-emoji';

describe('stripEmoji', () => {
  it('quita emojis con tono de piel, uniones y banderas', () => {
    expect(stripEmoji('✨💃🏼🕺🏻🤹🏻Locos pero cuerdos 🔥🍻🎤🤹🏻‍♀️')).toBe('Locos pero cuerdos');
    expect(stripEmoji('Familia 🇨🇷 2026')).toBe('Familia 2026');
  });

  it('deja intactos los nombres sin emojis', () => {
    expect(stripEmoji('Oficina Ñandú #3')).toBe('Oficina Ñandú #3');
  });

  it('devuelve vacío si el nombre es solo emojis', () => {
    expect(stripEmoji('🎄🎁')).toBe('');
  });
});
