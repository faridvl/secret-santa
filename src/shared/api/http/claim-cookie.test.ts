import { describe, expect, it } from 'vitest';
import { buildClaimCookie, readClaimToken } from './claim-cookie';

function requestWithCookie(cookie: string): Request {
  return new Request('http://localhost/api', { headers: { cookie } });
}

describe('readClaimToken', () => {
  it('lee el token de la cookie del grupo', () => {
    const cookie = buildClaimCookie('abc', 'tok en').split(';')[0];
    expect(readClaimToken(requestWithCookie(cookie), 'abc')).toBe('tok en');
  });

  it('una cookie mal codificada cuenta como sin cookie', () => {
    expect(readClaimToken(requestWithCookie('ss_abc=%E0'), 'abc')).toBeNull();
  });

  it('sin la cookie del grupo devuelve null', () => {
    expect(readClaimToken(requestWithCookie('ss_otro=x'), 'abc')).toBeNull();
  });
});
