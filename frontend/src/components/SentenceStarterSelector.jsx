import { SENTENCE_STARTERS } from "@/data/starters";
import { cn } from "@/lib/utils";

/**
 * Modificador de habla (opcional).
 * - Ningún starter activo → la app lee la palabra del pictograma sola.
 * - QUIERO activo  → antepone "Quiero" a cualquier pictograma.
 * - ESTOY activo   → antepone "Estoy" solo si el pictograma es de emociones.
 *
 * Tocar el starter ya activo lo desactiva (vuelve a "solo palabras").
 */
export const SentenceStarterSelector = ({ prefixId, onPrefixChange }) => {
  const toggle = (id) => {
    if (prefixId === id) onPrefixChange(null);
    else onPrefixChange(id);
  };

  return (
    <section
      data-testid="starter-selector"
      className="bg-white rounded-3xl border-4 border-slate-200 shadow-sm p-4 sm:p-5"
    >
      <p className="text-xs sm:text-sm font-extrabold uppercase tracking-wide text-slate-500 mb-3">
        Modo de habla (opcional)
      </p>
      <div className="flex flex-wrap gap-3">
        {SENTENCE_STARTERS.map((s) => {
          const active = s.id === prefixId;
          return (
            <button
              key={s.id}
              type="button"
              data-testid={`starter-${s.id}`}
              onClick={() => toggle(s.id)}
              aria-pressed={active}
              className={cn(
                "min-w-[120px] sm:min-w-[140px] rounded-3xl border-4 px-4 py-3 flex flex-col items-center justify-center gap-1 transition-all duration-150 active:scale-95 shadow-sm",
                active
                  ? "bg-emerald-100 border-emerald-500 text-emerald-900 shadow-md"
                  : "bg-white border-slate-200 text-slate-700 hover:border-emerald-300"
              )}
            >
              <span
                className="text-4xl sm:text-5xl leading-none"
                aria-hidden="true"
              >
                {s.emoji}
              </span>
              <span className="font-extrabold uppercase tracking-wide text-sm sm:text-base">
                {s.label}
              </span>
            </button>
          );
        })}
      </div>
      <p className="mt-3 text-xs sm:text-sm text-slate-500 font-semibold">
        Toca un pictograma para escucharlo.
      </p>
    </section>
  );
};

export default SentenceStarterSelector;
