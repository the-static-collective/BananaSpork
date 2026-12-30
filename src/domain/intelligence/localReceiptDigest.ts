import type { DeterministicChangeItem } from './types';

// A projection of the existing accessible change list, not a new authority,
// receipt reader, semantic summary, or shared publication.
export function localReceiptDigest(changes: readonly DeterministicChangeItem[]) {
  const eligible = changes.filter(item =>
    item.sourceRef.display === 'available' &&
    item.sourceRef.openable === true &&
    item.sourceRef.eventId === item.id
  );
  const counts = new Map<string, number>();
  for (const item of eligible) counts.set(item.id, (counts.get(item.id) ?? 0) + 1);
  const unique = eligible.filter(item => counts.get(item.id) === 1);
  const items = unique.slice().sort((a,b) => b.sequence - a.sequence ||
    (a.id < b.id ? -1 : a.id > b.id ? 1 : 0)).slice(0,3).map(item => ({
      id: item.id, sequence: item.sequence, title: item.title,
      actorName: item.actorName, details: item.details,
      sourceRef: { ...item.sourceRef },
    }));
  return { items, eligibleCount: unique.length, mode: 'local_receipt_digest' as const };
}
