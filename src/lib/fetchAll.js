/**
 * Supabase plafonne chaque réponse (1000 lignes par défaut) sans le signaler :
 * on lit par tranches jusqu'à une tranche vide. `buildQuery` doit renvoyer une
 * requête neuve, triée de façon stable.
 */
export async function fetchAllRows(buildQuery, pageSize = 1000) {
  const rows = [];
  for (;;) {
    const { data, error } = await buildQuery().range(rows.length, rows.length + pageSize - 1);
    if (error) return { data: null, error };
    if (data.length === 0) return { data: rows, error: null };
    rows.push(...data);
  }
}
