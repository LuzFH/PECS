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
import {
  DEFAULT_MODE,
  DEFAULT_STARTER_ID,
  getStarterById,
} from "@/data/starters";
import {
  loadStarter,
  saveStarter,
  loadMode,
  saveMode,
} from "@/lib/storage";
import { speak } from "@/lib/speech";
import { fetchPictograms, fetchAdminStatus } from "@/lib/api";

export default function CommunicationBoard() {
  const [pictograms, setPictograms] = useState([]);
  const [loading, setLoading] = useState(true);

  const [adminConfigured, setAdminConfigured] = useState(false);
  const [authedPin, setAuthedPin] = useState(null);
  const [adminOpen, setAdminOpen] = useState(false);

  const [starterId, setStarterId] = useState(() => loadStarter(DEFAULT_STARTER_ID));
  const [mode, setMode] = useState(() => loadMode(DEFAULT_MODE));
  const [activeCategory, setActiveCategory] = useState("comida");
  const [sentence, setSentence] = useState([]);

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

  const handleStarterChange = (id) => {
    setStarterId(id);
    saveStarter(id);
  };

  const handleModeChange = (m) => {
    setMode(m);
    saveMode(m);
  };

  const handlePictogramClick = (p) => {
    setSentence((prev) => [...prev, p]);
  };

  const handleRemoveSlot = (idx) => {
    setSentence((prev) => prev.filter((_, i) => i !== idx));
  };

  const handleUndo = () => setSentence((prev) => prev.slice(0, -1));
  const handleClear = () => setSentence([]);

  const preview = useMemo(() => {
    if (sentence.length === 0) return "";
    const parts = sentence.map((p) => p.sentence || p.label.toLowerCase());
    if (mode === "palabras") {
      const joined = parts.join(" ");
      return joined.charAt(0).toUpperCase() + joined.slice(1) + ".";
    }
    const prefix = getStarterById(starterId).text;
    return `${prefix} ${parts.join(" ")}.`;
  }, [sentence, mode, starterId]);

  const handleSpeak = () => {
    if (!preview) return;
    speak(preview);
  };

  const visiblePictograms = useMemo(
    () => pictograms.filter((p) => p.category === activeCategory),
    [pictograms, activeCategory],
  );

  const starterDisplay =
    mode === "frase" ? getStarterById(starterId) : null;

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
          starterId={starterId}
          mode={mode}
          onStarterChange={handleStarterChange}
          onModeChange={handleModeChange}
        />

        <SentenceStrip
          sentence={sentence}
          preview={preview}
          starterDisplay={starterDisplay}
          onRemoveSlot={handleRemoveSlot}
          onSpeak={handleSpeak}
          onUndo={handleUndo}
          onClear={handleClear}
        />

        <CategoryTabs
          activeCategory={activeCategory}
          onChange={setActiveCategory}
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
                onClick={handlePictogramClick}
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
