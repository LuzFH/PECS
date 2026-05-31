import { useEffect, useState } from "react";
import { Lock, Plus, Trash2 } from "lucide-react";
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogHeader,
  DialogTitle,
} from "@/components/ui/dialog";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Button } from "@/components/ui/button";
import { toast } from "sonner";
import { CATEGORIES, paletteFor } from "@/data/pictograms";
import { cn } from "@/lib/utils";
import {
  setupAdmin,
  verifyAdmin,
  createPictogram,
  deletePictogram,
} from "@/lib/api";

const PIN_RE = /^\d{4}$/;

export const AdminDialog = ({
  open,
  onOpenChange,
  adminConfigured,
  onAdminConfiguredChange,
  authedPin,
  onAuthedPinChange,
  pictograms,
  onPictogramsChange,
}) => {
  const initialStep = authedPin
    ? "panel"
    : adminConfigured
      ? "pin"
      : "setup";
  const [step, setStep] = useState(initialStep);

  // PIN setup state
  const [newPin, setNewPin] = useState("");
  const [confirmPin, setConfirmPin] = useState("");

  // PIN verify state
  const [pinInput, setPinInput] = useState("");

  // New pictogram state
  const [npLabel, setNpLabel] = useState("");
  const [npEmoji, setNpEmoji] = useState("");
  const [npCategory, setNpCategory] = useState("comida");

  const [busy, setBusy] = useState(false);

  // Recompute step whenever dialog re-opens
  useEffect(() => {
    if (open) {
      setStep(authedPin ? "panel" : adminConfigured ? "pin" : "setup");
      setNewPin("");
      setConfirmPin("");
      setPinInput("");
    }
  }, [open, authedPin, adminConfigured]);

  const handleSetup = async () => {
    if (!PIN_RE.test(newPin)) {
      toast.error("El PIN debe ser de 4 dígitos numéricos.");
      return;
    }
    if (newPin !== confirmPin) {
      toast.error("Los PINs no coinciden.");
      return;
    }
    setBusy(true);
    try {
      await setupAdmin(newPin);
      onAdminConfiguredChange(true);
      onAuthedPinChange(newPin);
      toast.success("PIN admin guardado");
      setStep("panel");
    } catch (err) {
      const detail = err?.response?.data?.detail || "No se pudo guardar el PIN";
      toast.error(typeof detail === "string" ? detail : "No se pudo guardar el PIN");
    } finally {
      setBusy(false);
    }
  };

  const handleVerify = async () => {
    if (!PIN_RE.test(pinInput)) {
      toast.error("El PIN debe ser de 4 dígitos numéricos.");
      return;
    }
    setBusy(true);
    try {
      await verifyAdmin(pinInput);
      onAuthedPinChange(pinInput);
      setStep("panel");
    } catch (err) {
      const status = err?.response?.status;
      if (status === 401) toast.error("PIN incorrecto");
      else toast.error("Error de autenticación");
    } finally {
      setBusy(false);
    }
  };

  const handleAdd = async () => {
    if (!npLabel.trim() || !npEmoji.trim()) {
      toast.error("Indica nombre y emoji.");
      return;
    }
    setBusy(true);
    try {
      const created = await createPictogram(
        {
          label: npLabel.trim(),
          emoji: npEmoji.trim(),
          category: npCategory,
        },
        authedPin,
      );
      onPictogramsChange([...pictograms, created]);
      setNpLabel("");
      setNpEmoji("");
      toast.success("Pictograma añadido globalmente");
    } catch (err) {
      const detail = err?.response?.data?.detail;
      toast.error(typeof detail === "string" ? detail : "No se pudo crear");
    } finally {
      setBusy(false);
    }
  };

  const handleDelete = async (id) => {
    setBusy(true);
    try {
      await deletePictogram(id, authedPin);
      onPictogramsChange(pictograms.filter((p) => p.id !== id));
      toast.success("Pictograma eliminado");
    } catch (err) {
      const detail = err?.response?.data?.detail;
      toast.error(typeof detail === "string" ? detail : "No se pudo eliminar");
    } finally {
      setBusy(false);
    }
  };

  const grouped = CATEGORIES.reduce((acc, cat) => {
    acc[cat.id] = pictograms.filter((p) => p.category === cat.id);
    return acc;
  }, {});

  return (
    <Dialog open={open} onOpenChange={onOpenChange}>
      <DialogContent
        data-testid="admin-dialog"
        className="max-w-2xl rounded-3xl p-0 overflow-hidden max-h-[90vh] flex flex-col"
      >
        <DialogHeader className="bg-gradient-to-r from-slate-50 to-slate-100 px-6 py-4 border-b border-slate-200">
          <DialogTitle className="flex items-center gap-2 text-xl font-extrabold text-slate-800">
            <Lock className="h-5 w-5" />
            Modo Admin
          </DialogTitle>
          <DialogDescription className="text-slate-600 font-semibold">
            Cambios globales: visibles para todos los usuarios.
          </DialogDescription>
        </DialogHeader>

        <div className="px-6 py-5 overflow-y-auto">
          {step === "setup" && (
            <div className="space-y-4">
              <p className="text-sm font-semibold text-slate-600">
                Crea un PIN de 4 dígitos para proteger los cambios globales.
              </p>
              <div className="space-y-2">
                <Label htmlFor="admin-pin-new" className="font-bold">
                  Nuevo PIN
                </Label>
                <Input
                  id="admin-pin-new"
                  data-testid="admin-pin-new"
                  type="password"
                  inputMode="numeric"
                  maxLength={4}
                  value={newPin}
                  onChange={(e) =>
                    setNewPin(e.target.value.replace(/\D/g, "").slice(0, 4))
                  }
                  className="text-center text-2xl tracking-[0.5em] h-12"
                />
              </div>
              <div className="space-y-2">
                <Label htmlFor="admin-pin-confirm" className="font-bold">
                  Confirmar PIN
                </Label>
                <Input
                  id="admin-pin-confirm"
                  data-testid="admin-pin-confirm"
                  type="password"
                  inputMode="numeric"
                  maxLength={4}
                  value={confirmPin}
                  onChange={(e) =>
                    setConfirmPin(e.target.value.replace(/\D/g, "").slice(0, 4))
                  }
                  className="text-center text-2xl tracking-[0.5em] h-12"
                />
              </div>
              <Button
                data-testid="admin-pin-save"
                onClick={handleSetup}
                disabled={busy}
                className="w-full h-11 bg-emerald-500 hover:bg-emerald-600 text-white font-extrabold rounded-xl"
              >
                Guardar PIN
              </Button>
            </div>
          )}

          {step === "pin" && (
            <div className="space-y-4">
              <p className="text-sm font-semibold text-slate-600">
                Introduce el PIN admin para acceder al panel.
              </p>
              <div className="space-y-2">
                <Label htmlFor="admin-pin-input" className="font-bold">
                  PIN
                </Label>
                <Input
                  id="admin-pin-input"
                  data-testid="admin-pin-input"
                  type="password"
                  inputMode="numeric"
                  maxLength={4}
                  value={pinInput}
                  onChange={(e) =>
                    setPinInput(e.target.value.replace(/\D/g, "").slice(0, 4))
                  }
                  onKeyDown={(e) => {
                    if (e.key === "Enter") handleVerify();
                  }}
                  className="text-center text-2xl tracking-[0.5em] h-12"
                />
              </div>
              <Button
                data-testid="admin-pin-submit"
                onClick={handleVerify}
                disabled={busy}
                className="w-full h-11 bg-emerald-500 hover:bg-emerald-600 text-white font-extrabold rounded-xl"
              >
                Acceder
              </Button>
            </div>
          )}

          {step === "panel" && (
            <div className="space-y-6">
              {/* Add pictogram card */}
              <section className="bg-emerald-50 border-2 border-emerald-200 rounded-2xl p-4 sm:p-5 space-y-4">
                <h3 className="font-extrabold text-emerald-900 uppercase tracking-wide text-sm sm:text-base flex items-center gap-2">
                  <Plus className="h-5 w-5" /> Añadir pictograma global
                </h3>
                <div className="grid grid-cols-1 sm:grid-cols-[1fr,120px] gap-3">
                  <div className="space-y-2">
                    <Label htmlFor="new-pictogram-label" className="font-bold">
                      Nombre
                    </Label>
                    <Input
                      id="new-pictogram-label"
                      data-testid="new-pictogram-label"
                      value={npLabel}
                      onChange={(e) => setNpLabel(e.target.value)}
                      placeholder="Ej. Galleta"
                      maxLength={40}
                      className="h-11"
                    />
                  </div>
                  <div className="space-y-2">
                    <Label htmlFor="new-pictogram-emoji" className="font-bold">
                      Emoji
                    </Label>
                    <Input
                      id="new-pictogram-emoji"
                      data-testid="new-pictogram-emoji"
                      value={npEmoji}
                      onChange={(e) => setNpEmoji(e.target.value)}
                      placeholder="🍪"
                      maxLength={4}
                      className="h-11 text-center text-2xl"
                    />
                  </div>
                </div>
                <div className="space-y-2">
                  <Label className="font-bold">Categoría</Label>
                  <div className="flex flex-wrap gap-2">
                    {CATEGORIES.map((cat) => {
                      const active = npCategory === cat.id;
                      const palette = paletteFor(cat.id);
                      return (
                        <button
                          key={cat.id}
                          type="button"
                          data-testid={`new-pictogram-cat-${cat.id}`}
                          onClick={() => setNpCategory(cat.id)}
                          className={cn(
                            "px-3 py-2 rounded-full text-xs font-extrabold uppercase tracking-wide border-2 transition-colors",
                            active
                              ? "bg-slate-800 text-white border-slate-800"
                              : "bg-white text-slate-700 border-slate-200 hover:border-slate-400",
                          )}
                          style={
                            !active
                              ? { color: palette.text }
                              : undefined
                          }
                        >
                          <span className="mr-1">{cat.emoji}</span>
                          {cat.label}
                        </button>
                      );
                    })}
                  </div>
                </div>
                <Button
                  data-testid="add-pictogram-button"
                  onClick={handleAdd}
                  disabled={busy || !npLabel.trim() || !npEmoji.trim()}
                  className="w-full h-11 bg-emerald-500 hover:bg-emerald-600 text-white font-extrabold rounded-xl"
                >
                  Añadir pictograma
                </Button>
              </section>

              {/* Manage pictograms */}
              <section className="space-y-3">
                <h3 className="font-extrabold text-slate-800 uppercase tracking-wide text-sm sm:text-base">
                  Pictogramas globales ({pictograms.length})
                </h3>
                {CATEGORIES.map((cat) => {
                  const items = grouped[cat.id] || [];
                  if (items.length === 0) return null;
                  return (
                    <div key={cat.id} className="space-y-2">
                      <p className="text-xs font-extrabold uppercase tracking-wide text-slate-500">
                        {cat.emoji} {cat.label} ({items.length})
                      </p>
                      <ul className="space-y-1">
                        {items.map((p) => (
                          <li
                            key={p.id}
                            data-testid={`manage-pictogram-${p.id}`}
                            className="flex items-center justify-between gap-3 bg-white border border-slate-200 rounded-xl px-3 py-2"
                          >
                            <span className="flex items-center gap-3 min-w-0">
                              <span className="text-2xl shrink-0">{p.emoji}</span>
                              <span className="font-bold text-slate-700 truncate">
                                {p.label}
                              </span>
                            </span>
                            <button
                              type="button"
                              data-testid={`delete-pictogram-${p.id}`}
                              onClick={() => handleDelete(p.id)}
                              disabled={busy}
                              className="h-9 w-9 rounded-lg bg-rose-100 hover:bg-rose-200 text-rose-600 flex items-center justify-center transition-colors disabled:opacity-40"
                              aria-label={`Eliminar ${p.label}`}
                            >
                              <Trash2 className="h-4 w-4" />
                            </button>
                          </li>
                        ))}
                      </ul>
                    </div>
                  );
                })}
              </section>
            </div>
          )}
        </div>
      </DialogContent>
    </Dialog>
  );
};

export default AdminDialog;
