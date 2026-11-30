import { DrizzleQueryError } from 'drizzle-orm/errors';
import { describe, expect, it } from 'vitest';
import { describeErrorForLog } from './route-handler';

describe('describeErrorForLog', () => {
  it('un error de base no deja pasar la consulta ni sus parámetros', () => {
    const cause = Object.assign(new Error('duplicate key'), { code: '23505' });
    const error = new DrizzleQueryError(
      'select * from participants where id = $1',
      ['secreto'],
      cause,
    );
    const described = describeErrorForLog(error);
    expect(described.code).toBe('23505');
    expect(JSON.stringify(described)).not.toMatch(/secreto|participants|select/i);
  });

  it('un error común conserva nombre y mensaje', () => {
    expect(describeErrorForLog(new TypeError('x'))).toEqual({ name: 'TypeError', message: 'x' });
  });
});
