import { paletteFor } from "@/data/pictograms";

export const PictogramCard = ({ pictogram, onClick }) => {
  const palette = paletteFor(pictogram.category);
  return (
    <button
      type="button"
      data-testid={`pictogram-${pictogram.id}`}
      onClick={() => onClick(pictogram)}
      className="aspect-square w-full rounded-3xl border-4 shadow-sm flex flex-col items-center justify-center gap-2 p-2 sm:p-3 transition-transform duration-150 hover:-translate-y-0.5 hover:shadow-md active:scale-95 focus:outline-none focus-visible:ring-4 focus-visible:ring-emerald-300"
      style={{
        backgroundColor: palette.bg,
        borderColor: palette.border,
        color: palette.text,
        minHeight: "80px",
      }}
    >
      <span className="text-5xl sm:text-7xl leading-none select-none" aria-hidden="true">
        {pictogram.emoji}
      </span>
      <span className="font-extrabold uppercase tracking-wide text-base sm:text-xl text-center break-words leading-tight">
        {pictogram.label}
      </span>
    </button>
  );
};

export default PictogramCard;
