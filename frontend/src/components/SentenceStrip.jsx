import { Volume2, Undo2, Trash2 } from "lucide-react";
import { paletteFor } from "@/data/pictograms";
import { cn } from "@/lib/utils";

export const SentenceStrip = ({
  sentence,
  preview,
  starterDisplay,
  onRemoveSlot,
  onSpeak,
  onUndo,
  onClear,
}) => {
  const isEmpty = sentence.length === 0;
  const showStarter = !!starterDisplay && !isEmpty;

  return (
    <section
      data-testid="sentence-strip"
      className="bg-white rounded-3xl border-4 border-slate-200 shadow-sm p-4 sm:p-6"
    >
      <div className="flex flex-col lg:flex-row gap-4">
        <div
          className={cn(
            "flex-1 min-h-[112px] sm:min-h-[144px] rounded-2xl border-2 border-dashed flex items-center p-3",
            isEmpty ? "border-slate-300 bg-slate-50 justify-center" : "border-slate-200 bg-slate-50"
          )}
        >
          {isEmpty ? (
            <p className="text-slate-500 text-center font-semibold text-sm sm:text-base px-2">
              Toca un pictograma para empezar tu frase
            </p>
          ) : (
            <div className="flex flex-wrap gap-2 sm:gap-3 w-full">
              {showStarter && (
                <div
                  data-testid="sentence-starter-block"
                  className="h-20 w-20 sm:h-28 sm:w-28 rounded-2xl border-4 shadow-sm flex flex-col items-center justify-center gap-1 bg-emerald-100 border-emerald-500 text-emerald-900 select-none"
                  aria-label={`Inicio: ${starterDisplay.label}`}
                >
                  <span className="text-3xl sm:text-5xl leading-none" aria-hidden="true">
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
          )}
        </div>

        <div className="flex flex-row lg:flex-col gap-3 lg:w-44">
          <button
            type="button"
            data-testid="speak-button"
            onClick={onSpeak}
            disabled={isEmpty}
            className="flex-1 min-h-[80px] rounded-2xl bg-emerald-500 hover:bg-emerald-600 text-white font-extrabold text-lg sm:text-xl shadow-md flex items-center justify-center gap-2 transition-colors disabled:opacity-40 disabled:cursor-not-allowed"
          >
            <Volume2 className="h-6 w-6" />
            HABLAR
          </button>
          <div className="flex flex-row lg:flex-row gap-3 lg:gap-2">
            <button
              type="button"
              data-testid="delete-last-button"
              onClick={onUndo}
              disabled={isEmpty}
              className="h-16 w-16 sm:h-20 sm:w-20 rounded-2xl bg-amber-400 hover:bg-amber-500 text-amber-900 font-extrabold flex items-center justify-center shadow-md transition-colors disabled:opacity-40 disabled:cursor-not-allowed"
              aria-label="Deshacer"
            >
              <Undo2 className="h-7 w-7" />
            </button>
            <button
              type="button"
              data-testid="clear-all-button"
              onClick={onClear}
              disabled={isEmpty}
              className="h-16 w-16 sm:h-20 sm:w-20 rounded-2xl bg-rose-400 hover:bg-rose-500 text-white font-extrabold flex items-center justify-center shadow-md transition-colors disabled:opacity-40 disabled:cursor-not-allowed"
              aria-label="Limpiar"
            >
              <Trash2 className="h-7 w-7" />
            </button>
          </div>
        </div>
      </div>

      {!isEmpty && preview && (
        <p
          data-testid="sentence-preview"
          className="mt-4 text-lg sm:text-2xl font-extrabold text-slate-800 italic px-1"
        >
          “{preview}”
        </p>
      )}
    </section>
  );
};

export default SentenceStrip;
