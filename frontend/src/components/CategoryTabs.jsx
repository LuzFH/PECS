import { CATEGORIES, paletteFor } from "@/data/pictograms";

export const CategoryTabs = ({ activeCategory, onChange }) => {
  return (
    <div
      data-testid="category-tabs"
      className="flex gap-2 sm:gap-3 overflow-x-auto no-scrollbar pb-1 -mx-1 px-1"
    >
      {CATEGORIES.map((cat) => {
        const palette = paletteFor(cat.id);
        const active = cat.id === activeCategory;
        return (
          <button
            key={cat.id}
            type="button"
            data-testid={`category-tab-${cat.id}`}
            onClick={() => onChange(cat.id)}
            className="shrink-0 min-w-[100px] sm:min-w-[120px] min-h-[72px] sm:min-h-[80px] rounded-2xl border-4 px-3 py-2 flex flex-col items-center justify-center gap-1 font-extrabold uppercase tracking-wide text-xs sm:text-sm transition-all duration-150 active:scale-95"
            style={
              active
                ? {
                    backgroundColor: palette.bg,
                    borderColor: palette.border,
                    color: palette.text,
                  }
                : {
                    backgroundColor: "#FFFFFF",
                    borderColor: "#E5E7EB",
                    color: "#475569",
                  }
            }
            onMouseEnter={(e) => {
              if (!active) e.currentTarget.style.borderColor = palette.border;
            }}
            onMouseLeave={(e) => {
              if (!active) e.currentTarget.style.borderColor = "#E5E7EB";
            }}
          >
            <span className="text-2xl sm:text-3xl leading-none" aria-hidden="true">
              {cat.emoji}
            </span>
            <span className="text-center leading-tight">{cat.label}</span>
          </button>
        );
      })}
    </div>
  );
};

export default CategoryTabs;
