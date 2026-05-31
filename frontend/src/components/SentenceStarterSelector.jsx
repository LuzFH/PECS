import { SENTENCE_STARTERS } from "@/data/starters";
import { cn } from "@/lib/utils";

export const SentenceStarterSelector = ({
  starterId,
  mode,
  onStarterChange,
  onModeChange,
}) => {
  const isFrase = mode === "frase";

  return (
    <section
      data-testid="starter-selector"
      className="bg-white rounded-3xl border-4 border-slate-200 shadow-sm p-4 sm:p-5"
    >
      <div className="flex items-center justify-between gap-3 flex-wrap">
        <div className="flex items-center gap-3">
          <span className="h-9 w-9 rounded-full bg-emerald-500 text-white font-extrabold flex items-center justify-center">
            1
          </span>
          <h2 className="font-extrabold uppercase tracking-wide text-slate-800 text-sm sm:text-base">
            {isFrase ? "Empieza tu frase con…" : "Modo palabras sueltas"}
          </h2>
        </div>

        <div
          data-testid="mode-toggle"
          className="inline-flex bg-slate-100 rounded-full p-1"
        >
          <button
            type="button"
            data-testid="mode-frase"
            onClick={() => onModeChange("frase")}
            className={cn(
              "px-4 py-2 rounded-full font-extrabold text-xs sm:text-sm uppercase tracking-wide transition-all",
              isFrase
                ? "bg-white text-slate-900 shadow"
                : "text-slate-500 hover:text-slate-700"
            )}
          >
            Frase
          </button>
          <button
            type="button"
            data-testid="mode-palabras"
            onClick={() => onModeChange("palabras")}
            className={cn(
              "px-4 py-2 rounded-full font-extrabold text-xs sm:text-sm uppercase tracking-wide transition-all",
              !isFrase
                ? "bg-white text-slate-900 shadow"
                : "text-slate-500 hover:text-slate-700"
            )}
          >
            Palabras
          </button>
        </div>
      </div>

      {isFrase ? (
        <>
          <div className="mt-4 flex flex-wrap gap-3">
            {SENTENCE_STARTERS.map((s) => {
              const active = s.id === starterId;
              return (
                <button
                  key={s.id}
                  type="button"
                  data-testid={`starter-${s.id}`}
                  onClick={() => onStarterChange(s.id)}
                  className={cn(
                    "px-6 py-3 rounded-full border-4 font-extrabold uppercase tracking-wide text-base sm:text-lg transition-all active:scale-95",
                    active
                      ? "bg-emerald-500 border-emerald-600 text-white shadow-md"
                      : "bg-white border-slate-200 text-slate-700 hover:border-emerald-300"
                  )}
                >
                  {s.label}
                </button>
              );
            })}
          </div>
          <p
            data-testid="level-hint"
            className="mt-3 text-xs sm:text-sm text-slate-500 font-semibold"
          >
            Nivel 2: starter + pictograma · Nivel 3: starter + verbo + pictograma.
          </p>
        </>
      ) : (
        <p
          data-testid="palabras-hint"
          className="mt-4 text-xs sm:text-sm text-slate-500 font-semibold"
        >
          Nivel 1: palabra suelta. Solo se leerán los pictogramas seleccionados.
        </p>
      )}
    </section>
  );
};

export default SentenceStarterSelector;
