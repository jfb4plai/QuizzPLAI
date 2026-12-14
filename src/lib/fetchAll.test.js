import { describe, it, expect } from 'vitest';
import { fetchAllRows } from './fetchAll';

// Faux serveur qui plafonne chaque réponse, comme Supabase.
const server = (total, cap) => () => ({
  range: async (from, to) => ({
    data: Array.from({ length: total }, (_, i) => i).slice(from, Math.min(to + 1, from + cap)),
    error: null,
  }),
});

describe('fetchAllRows', () => {
  it('rassemble toutes les lignes au-delà du plafond', async () => {
    const { data } = await fetchAllRows(server(2500, 1000));
    expect(data).toHaveLength(2500);
    expect(data[2499]).toBe(2499);
  });

  it('n\'oublie rien si le plafond du serveur est plus bas', async () => {
    const { data } = await fetchAllRows(server(1200, 500));
    expect(data).toHaveLength(1200);
  });

  it('remonte l\'erreur', async () => {
    const failing = () => ({ range: async () => ({ data: null, error: { message: 'x' } }) });
    expect(await fetchAllRows(failing)).toEqual({ data: null, error: { message: 'x' } });
  });
});
