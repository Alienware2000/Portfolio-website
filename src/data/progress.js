// Dates indicate when a note was added to the portfolio. The most recent
// entry stays visible and previous entries stay with the same project.
export function currentProgress(records) {
  const groups = new Map();
  for (const record of records) {
    const key = record.slug || record.tag;
    if (!groups.has(key)) groups.set(key, { ...record, previous: [] });
    else groups.get(key).previous.push(record);
  }
  return Array.from(groups.values());
}
