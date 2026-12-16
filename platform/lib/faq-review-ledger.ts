/**
 * Return a complete, bounded, uniquely ordered ledger or fail closed.
 * An exact PostgREST count detects server-side page limits and row-count drift.
 * This is not a transactional database snapshot.
 */
export async function readCompleteLedger<T>(
  read: (from: number, to: number) => PromiseLike<{ data: T[] | null; error: unknown; count: number | null }>,
  key: (row: T) => string,
  errorKey: string,
  maxRows: number,
  pageSize = 500
): Promise<T[]> {
  const rows: T[] = [];
  const keys = new Set<string>();
  let expected: number | null = null;
  for (let offset = 0; offset <= maxRows; offset += pageSize) {
    const { data, error, count } = await read(offset, offset + pageSize - 1);
    if (error || !Array.isArray(data) || count === null || !Number.isInteger(count) || count < 0) {
      throw new Error(errorKey);
    }
    if (expected === null) expected = count;
    if (count !== expected || count > maxRows) throw new Error(errorKey + "_count_changed_or_limit");
    if (data.length !== Math.min(pageSize, expected - offset)) throw new Error(errorKey + "_incomplete_page");
    for (const row of data) {
      const id = key(row);
      if (!id || keys.has(id)) throw new Error(errorKey + "_duplicate_or_missing_key");
      keys.add(id);
      rows.push(row);
    }
    if (rows.length === expected) return rows;
  }
  throw new Error(errorKey + "_limit_exceeded");
}

