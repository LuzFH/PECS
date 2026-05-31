import { paletteFor } from "@/data/pictograms";

/**
 * Tira de frase: muestra el starter activo (si hay) seguido de pictogramas.
 * Cada bloque pictograma se puede tocar para quitarlo. El starter solo se
 * desactiva tocando su botón en el selector.
 */
export const SentenceStrip = ({ starterDisplay, sentence, onRemoveSlot }) => {
  const hasContent = !!starterDisplay || sentence.length > 0;
  if (!hasContent) return null;

  return (
    <section
      data-testid="sentence-strip"
      className="bg-white rounded-3xl border-4 border-slate-200 shadow-sm p-3 sm:p-4"
    >
      <div className="flex flex-wrap gap-2 sm:gap-3">
        {starterDisplay && (
          <div
            data-testid="sentence-starter-block"
            className="h-20 w-20 sm:h-28 sm:w-28 rounded-2xl border-4 shadow-sm flex flex-col items-center justify-center gap-1 bg-emerald-100 border-emerald-500 text-emerald-900 select-none"
            aria-label={`Inicio: ${starterDisplay.label}`}
          >
            <span
              className="text-3xl sm:text-5xl leading-none"
              aria-hidden="true"
            >
              {starterDisplay.emoji}
            </span>
            <span className="text-[10px] sm:text-xs font-extrabold uppercase tracking-wide text-center px-1 leading-tight truncate w-full">
              {starterDisplay.label}
            </span>
          </div>
        )}
        {sentence.map((p, idx) => {
          const palette = paletteFor(p.category);
          return (
            <button
              key={`${p.id}-${idx}`}
              type="button"
              data-testid={`sentence-slot-${idx}`}
              onClick={() => onRemoveSlot(idx)}
              className="h-20 w-20 sm:h-28 sm:w-28 rounded-2xl border-4 shadow-sm flex flex-col items-center justify-center gap-1 transition-transform hover:scale-105 active:scale-95"
              style={{
                backgroundColor: palette.bg,
                borderColor: palette.border,
                color: palette.text,
              }}
              title="Toca para quitar"
            >
              <span className="text-3xl sm:text-5xl leading-none">{p.emoji}</span>
              <span className="text-[10px] sm:text-xs font-extrabold uppercase tracking-wide text-center px-1 leading-tight truncate w-full">
                {p.label}
              </span>
            </button>
          );
        })}
      </div>
    </section>
  );
};

export default SentenceStrip;
