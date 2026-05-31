import type { Winback } from '../types/analysis';
import SeekBtn from './SeekBtn';
import SectionTitle from './SectionTitle';

export default function WinbackView({ wb }: { wb: Winback }) {
  if (!wb.burnt_customer && !wb.trust_concerns?.length) return null;
  return (
    <div>
      <SectionTitle title="Win-back playbook" />
      {wb.summary && <p className="text-sm text-zinc-500 italic mb-5 leading-relaxed">{wb.summary}</p>}

      <div className="space-y-4">
        {wb.trust_concerns?.map((c, i) => (
          <div key={i} className="bg-white border border-zinc-200 rounded-xl overflow-hidden">
            {/* header */}
            <div className={`flex items-center gap-2.5 px-4 py-2.5 border-b border-zinc-100
              ${c.rep_handled_well ? 'bg-emerald-50' : 'bg-amber-50'}`}>
              <SeekBtn sec={c.at_sec} />
              <span className="text-xs font-semibold text-zinc-700 flex-1 leading-snug">{c.concern}</span>
              <span className={`text-[10px] font-medium ${c.rep_handled_well ? 'text-emerald-600' : 'text-amber-600'}`}>
                {c.rep_handled_well ? 'handled' : 'needs work'}
              </span>
            </div>

            <div className="p-4 space-y-3">
              <div>
                <div className="label mb-1">Customer said</div>
                <p className="text-xs text-zinc-500 italic leading-relaxed">"{c.customer_quote}"</p>
              </div>
              <div>
                <div className="label mb-1">Rep answered</div>
                <p className="text-xs text-zinc-500 leading-relaxed">{c.how_rep_answered}</p>
              </div>
              <div className="bg-emerald-50 border border-emerald-100 rounded-xl p-3">
                <div className="label text-emerald-700 mb-1.5">Ideal company answer</div>
                <p className="text-xs text-emerald-800 leading-relaxed">{c.ideal_company_answer}</p>
              </div>
              {c.gap && (
                <div className="flex items-start gap-2 text-xs text-red-500">
                  <span className="flex-shrink-0 mt-px">↳</span>
                  <span className="leading-relaxed">{c.gap}</span>
                </div>
              )}
            </div>
          </div>
        ))}
      </div>
    </div>
  );
}
