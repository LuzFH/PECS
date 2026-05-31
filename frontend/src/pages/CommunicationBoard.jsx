import { useEffect, useMemo, useState } from "react";
import { Sparkles, Lock } from "lucide-react";
import { toast } from "sonner";

import PictogramCard from "@/components/PictogramCard";
import SentenceStrip from "@/components/SentenceStrip";
import CategoryTabs from "@/components/CategoryTabs";
import SentenceStarterSelector from "@/components/SentenceStarterSelector";
import QuickResponse from "@/components/QuickResponse";
import AdminDialog from "@/components/AdminDialog";

import { CATEGORIES } from "@/data/pictograms";
import { getStarterById } from "@/data/starters";
import { loadPrefix, savePrefix } from "@/lib/storage";
import { speak } from "@/lib/speech";
import { fetchPictograms, fetchAdminStatus } from "@/lib/api";

const capitalize = (s) => s.charAt(0).toUpperCase() + s.slice(1);

// Construye texto a verbalizar a partir del prefix activo y los pictogramas en la frase.
const buildPhrase = (prefixId, sentence) => {
  const parts = sentence.map((p) => p.sentence || p.label.toLowerCase());
  if (prefixId === "quiero" || prefixId === "estoy") {
    const prefix = prefixId === "quiero" ? "Quiero" : "Estoy";
    if (parts.length === 0) return `${prefix}.`;
    return `${prefix} ${parts.join(" ")}.`;
  }
  if (parts.length === 0) return "";
  const joined = parts.join(" ");
  return capitalize(joined) + ".";
};

export default function CommunicationBoard() {
  const [pictograms, setPictograms] = useState([]);
  const [loading, setLoading] = useState(true);

  const [adminConfigured, setAdminConfigured] = useState(false);
  const [authedPin, setAuthedPin] = useState(null);
  const [adminOpen, setAdminOpen] = useState(false);

  const [prefixId, setPrefixIdState] = useState(() => {
    // Solo persiste QUIERO; ESTOY no es válido en la categoría por defecto (comida).
    const persisted = loadPrefix();
    return persisted === "estoy" ? null : persisted;
  });
  const [sentence, setSentence] = useState([]);
  const [activeCategory, setActiveCategoryState] = useState("comida");

  useEffect(() => {
    let cancelled = false;
    Promise.all([fetchPictograms(), fetchAdminStatus()])
      .then(([picts, status]) => {
        if (cancelled) return;
        setPictograms(picts);
        setAdminConfigured(!!status.configured);
      })
      .catch((err) => {
        console.error("Error al cargar datos iniciales", err);
        toast.error("No se pudieron cargar los pictogramas.");
      })
      .finally(() => {
        if (!cancelled) setLoading(false);
      });
    return () => {
      cancelled = true;
    };
  }, []);

  // Restricción contextual: QUIERO no es válido en emociones; ESTOY solo en emociones.
  const isPrefixAllowed = (pid, category) => {
    if (pid === "quiero") return category !== "emociones";
    if (pid === "estoy") return category === "emociones";
    return true;
  };

  const setPrefix = (id) => {
    setPrefixIdState(id);
    savePrefix(id);
  };

  const handlePrefixChange = (id) => {
    // Tocar el starter actualmente activo lo desactiva y limpia la frase.
    if (id === null) {
      setPrefix(null);
      setSentence([]);
      return;
    }
    // Activar un nuevo starter: limpia frase previa, fija prefix y verbaliza.
    setPrefix(id);
    setSentence([]);
    speak(id === "quiero" ? "Quiero" : "Estoy");
  };

  const handleCategoryChange = (cat) => {
    setActiveCategoryState(cat);
    // Si el prefix actual deja de ser válido en la nueva categoría, limpiar.
    if (prefixId && !isPrefixAllowed(prefixId, cat)) {
      setPrefix(null);
      setSentence([]);
    }
  };

  const handlePictogramTap = (p) => {
    if (prefixId === null) {
      // Sin starter: 1 toque = 1 palabra. No se acumula en la frase.
      const word = p.sentence || p.label.toLowerCase();
      speak(capitalize(word) + ".");
      return;
    }
    // Con starter: añade el pictograma a la frase y verbaliza el conjunto.
    const next = [...sentence, p];
    setSentence(next);
    speak(buildPhrase(prefixId, next));
  };

  const handleRemoveSlot = (idx) => {
    setSentence((prev) => prev.filter((_, i) => i !== idx));
  };

  const starterDisplay = prefixId ? getStarterById(prefixId) : null;

  const visiblePictograms = useMemo(
    () => pictograms.filter((p) => p.category === activeCategory),
    [pictograms, activeCategory],
  );

  return (
    <div className="min-h-screen w-full pb-32">
      {/* Header */}
      <header className="bg-white border-b border-slate-200 sticky top-0 z-10">
        <div className="max-w-6xl mx-auto px-3 sm:px-6 py-3 sm:py-4 flex items-center justify-between gap-3">
          <div className="flex items-center gap-3 min-w-0">
            <div className="h-10 w-10 sm:h-12 sm:w-12 rounded-2xl bg-emerald-100 text-emerald-600 flex items-center justify-center shrink-0">
              <Sparkles className="h-6 w-6 sm:h-7 sm:w-7" />
            </div>
            <div className="min-w-0">
              <h1 className="text-xl sm:text-3xl font-extrabold text-slate-800 leading-tight truncate">
                PECS Comunica
              </h1>
              <p className="text-xs sm:text-sm text-slate-500 font-semibold truncate">
                Comunicación con pictogramas
              </p>
            </div>
          </div>
          <button
            type="button"
            data-testid="admin-lock-button"
            onClick={() => setAdminOpen(true)}
            className="h-11 px-3 sm:px-4 rounded-xl bg-slate-100 hover:bg-slate-200 text-slate-700 font-extrabold uppercase tracking-wide text-xs sm:text-sm flex items-center gap-2 transition-colors"
          >
            <Lock className="h-4 w-4" />
            <span className="hidden sm:inline">Admin</span>
          </button>
        </div>
      </header>

      <main className="max-w-6xl mx-auto px-3 sm:px-6 pt-4 sm:pt-6 space-y-4 sm:space-y-6">
        <QuickResponse
          onYes={() => speak("Sí")}
          onNo={() => speak("No")}
        />

        <SentenceStarterSelector
          prefixId={prefixId}
          activeCategory={activeCategory}
          onPrefixChange={handlePrefixChange}
        />

        <SentenceStrip
          starterDisplay={starterDisplay}
          sentence={sentence}
          onRemoveSlot={handleRemoveSlot}
        />

        <CategoryTabs
          activeCategory={activeCategory}
          onChange={handleCategoryChange}
        />

        <section
          data-testid="pictogram-board"
          className="grid grid-cols-2 sm:grid-cols-3 md:grid-cols-4 lg:grid-cols-5 gap-3 sm:gap-4"
        >
          {loading ? (
            <div className="col-span-full bg-white border-4 border-slate-200 rounded-3xl p-8 flex items-center justify-center text-slate-500 font-bold">
              <span className="inline-block h-5 w-5 mr-3 rounded-full border-2 border-slate-300 border-t-emerald-500 animate-spin" />
              Cargando pictogramas…
            </div>
          ) : visiblePictograms.length === 0 ? (
            <div className="col-span-full bg-white border-4 border-dashed border-slate-200 rounded-3xl p-8 text-center text-slate-500 font-semibold">
              No hay pictogramas en esta categoría. El Admin puede añadir nuevos.
            </div>
          ) : (
            visiblePictograms.map((p) => (
              <PictogramCard
                key={p.id}
                pictogram={p}
                onClick={handlePictogramTap}
              />
            ))
          )}
        </section>

        <p className="text-center text-xs text-slate-400 font-semibold pt-4">
          PECS Comunica · {CATEGORIES.length} categorías · {pictograms.length} pictogramas
        </p>
      </main>

      <AdminDialog
        open={adminOpen}
        onOpenChange={(o) => {
          setAdminOpen(o);
          if (!o) setAuthedPin(null);
        }}
        adminConfigured={adminConfigured}
        onAdminConfiguredChange={setAdminConfigured}
        authedPin={authedPin}
        onAuthedPinChange={setAuthedPin}
        pictograms={pictograms}
        onPictogramsChange={setPictograms}
      />
    </div>
  );
}
