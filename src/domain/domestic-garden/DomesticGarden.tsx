import React, { useRef, useState } from 'react';
import { importAttention, draftAttention } from './attention.mjs';
import { heartbeat, localReviewDate } from './heartbeat.mjs';

const labels: Record<string, string> = {
  homestead: 'Homestead paperwork', deed: 'Property records', consent: 'Owner decisions',
  tax: 'Property taxes', insurance: 'Insurance', utility: 'Utilities and repairs',
  poa: 'Administrative authority', office: 'Office permission', trust: 'Succession planning',
  monthly: 'Owner report',
};

const bandLabels: Record<string, string> = {
  overdue: 'Recorded deadline passed', today: 'Due on review date',
  'next-7-days': 'Next 7 days', 'next-30-days': '8–30 days',
  later: 'Later', undated: 'No recorded deadline',
};
const cadenceLabels: Record<string, string> = {
  annual: 'Annual review', monthly: 'Monthly review', weekly: 'Weekly review', event: 'When circumstances change',
};

export function DomesticGarden() {
  const [view, setView] = useState<ReturnType<typeof importAttention>>();
  const [draft, setDraft] = useState<string>();
  const [error, setError] = useState(false);
  const [busy, setBusy] = useState(false);
  const generation = useRef(0);
  const [asOf, setAsOf] = useState(localReviewDate);
  const review = view ? heartbeat(view, asOf) : undefined;

  function clear() {
    generation.current++;
    setView(undefined);
    setDraft(undefined);
    setError(false);
    setBusy(false);
    setAsOf(localReviewDate());
  }

  async function load(file?: File) {
    clear();
    if (!file) return;
    const token = generation.current;
    setBusy(true);
    try {
      if (file.size > 65536) throw Error('Too large');
      const raw = await file.text();
      const result = importAttention(raw);
      if (token === generation.current) setView(result);
    } catch {
      if (token === generation.current) setError(true);
    } finally {
      if (token === generation.current) setBusy(false);
    }
  }

  return (
    <section className="rounded-3xl border border-emerald-300 bg-white p-4 space-y-3 shadow-xs" aria-labelledby="domestic-garden-heading">
      <div>
        <p className="text-[11px] font-bold uppercase tracking-widest text-emerald-800">Memoria Domus · Private preview</p>
        <h3 id="domestic-garden-heading" className="font-black text-emerald-950">Our Home</h3>
        <p className="text-xs text-slate-700">Review a local ADMINISTRATIO backup. Import is not publication, and nothing here grants authority.</p>
      </div>
      <p className="text-xs text-slate-700">Use only a backup you have permission to read, on a trusted device. The preview lasts until cleared or unmounted. No automatic sharing or saving. Keep original records in ADMINISTRATIO.</p>
      <div className="flex flex-wrap gap-2 items-center">
        <label className="inline-flex items-center min-h-[44px] rounded-xl bg-emerald-900 px-3 text-xs font-bold text-white">
          Open local backup
          <input className="sr-only" type="file" accept=".json,application/json" onChange={event => { const f = event.target.files?.[0]; event.target.value = ''; void load(f); }} />
        </label>
        <button type="button" onClick={clear} className="min-h-[44px] rounded-xl border border-emerald-300 px-3 text-xs font-bold text-emerald-900">Clear private view</button>
      </div>
      {busy && <p role="status" className="text-xs">Reading local backup…</p>}
      {error && <p role="alert" className="text-xs font-bold text-red-800">Backup refused. Use a supported ADMINISTRATIO v1 export under 64 KiB.</p>}
      {view && review && (
        <div className="space-y-2">
          <div className="rounded-2xl border border-emerald-200 bg-emerald-50 p-3 space-y-2">
            <h4 className="font-bold text-sm text-emerald-950">Household Heartbeat</h4>
            <div className="flex items-center flex-wrap gap-2">
              <span className="text-xs">Review date: {review.asOf}</span>
              <button type="button" onClick={() => setAsOf(localReviewDate())} className="min-h-[44px] rounded-xl bg-white border border-emerald-300 px-3 text-xs font-bold">Refresh review date</button>
            </div>
            <p className="text-xs">{review.cards.length} open · {review.awaitingConfirmation} awaiting confirmation</p>
            <p className="text-xs font-bold">Daily check-in</p>
            <p className="text-xs">Is there enough food, safe warmth, water and sanitation today? Ask the household directly; no condition is inferred from paperwork.</p>
            <p className="text-[11px] text-slate-600">Manual review only. No recurring reminders scheduled. Dates and statuses come from your imported backup, not verified approvals.</p>
          </div>
          {review.cards.length === 0 && <p className="text-xs">No open tasks in this backup. This does not verify that the household is safe or all obligations are satisfied.</p>}
          {review.groups.filter(group => group.cards.length > 0).map(group => (
            <div key={group.band} className="space-y-2">
              <h4 className="text-xs font-black text-emerald-950">{bandLabels[group.band]} · {group.cards.length}</h4>
              {group.cards.map(card => (
            <div key={card.localId} className="rounded-xl border border-emerald-100 bg-emerald-50 p-3 space-y-2">
              <div className="flex justify-between gap-2">
                <strong className="text-sm">{labels[card.localId] ?? 'Household task'}</strong>
                <span className="text-xs">{card.status}</span>
              </div>
              {card.deadline && <p className="text-xs">Recorded deadline: {card.deadline}</p>}
              <p className="text-[11px] text-slate-600">{cadenceLabels[card.cadence]} · suggested review rhythm, not a due date</p>
              <button type="button" className="min-h-[44px] rounded-xl border border-emerald-300 bg-white px-3 text-xs font-bold" onClick={() => { try { setDraft(draftAttention(view, card.localId).text); } catch { setDraft(undefined); setError(true); } }}>Prepare optional help draft</button>
            </div>
              ))}
            </div>
          ))}
        </div>
      )}
      {draft && <div className="rounded-xl border border-amber-300 bg-amber-50 p-3 space-y-2">
        <strong className="text-xs text-amber-950">HOLD · Not shared</strong>
        <p className="text-xs">{draft}</p>
        <p className="text-[11px]">Review and obtain permission before manually sharing. This is not a Help Slip, pledge, or Campfire command.</p>
        <button type="button" onClick={() => setDraft(undefined)} className="min-h-[44px] rounded-xl border border-amber-300 bg-white px-3 text-xs">Dismiss draft</button>
      </div>}
    </section>
  );
}
