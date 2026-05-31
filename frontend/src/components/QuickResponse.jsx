import { ThumbsUp, ThumbsDown } from "lucide-react";

export const QuickResponse = ({ onYes, onNo }) => {
  return (
    <section className="bg-white rounded-3xl border-4 border-slate-200 shadow-sm p-3 sm:p-4">
      <div className="grid grid-cols-2 gap-3 sm:gap-4">
        <button
          type="button"
          data-testid="quick-yes"
          onClick={onYes}
          className="min-h-[80px] sm:min-h-[96px] rounded-2xl bg-emerald-500 hover:bg-emerald-600 active:scale-[0.98] transition-all text-white font-extrabold text-2xl sm:text-3xl shadow-md flex items-center justify-center gap-3"
        >
          <ThumbsUp className="h-8 w-8 sm:h-10 sm:w-10" />
          SÍ
        </button>
        <button
          type="button"
          data-testid="quick-no"
          onClick={onNo}
          className="min-h-[80px] sm:min-h-[96px] rounded-2xl bg-rose-500 hover:bg-rose-600 active:scale-[0.98] transition-all text-white font-extrabold text-2xl sm:text-3xl shadow-md flex items-center justify-center gap-3"
        >
          <ThumbsDown className="h-8 w-8 sm:h-10 sm:w-10" />
          NO
        </button>
      </div>
    </section>
  );
};

export default QuickResponse;
