import { VARIANT_LABEL, type Variant } from "@/lib/games/packs";

interface Props {
  number: number;
  name: string;
  variant: Variant;
  /**
   * The secret slot. Blacked out entirely — no name, no variant, just ??? —
   * so nobody learns what card #100 is until they pull it.
   */
  mystery?: boolean;
}

/**
 * A gap in the binder: a card in the set that has not been pulled yet. It
 * stays blank rather than showing a greyed-out photo, but keeps the number,
 * the name and the variant so you can see what you are still chasing.
 */
export function EmptySlot({ number, name, variant, mystery = false }: Props) {
  if (mystery) {
    return (
      <div className="rounded-lg border-2 border-dashed border-ndl-surface/60 bg-black p-3">
        <div className="relative aspect-[3/4] w-full rounded bg-black flex items-center justify-center">
          <span className="font-heading font-black text-3xl text-ndl-surface tracking-widest">
            ???
          </span>
        </div>

        <p className="mt-2 text-[9px] font-heading font-bold tracking-[0.2em] text-ndl-surface">
          #{String(number).padStart(3, "0")}
        </p>
        <p className="mt-0.5 font-heading font-bold text-xs uppercase tracking-wider text-ndl-surface leading-tight">
          ???
        </p>
        <p className="text-[10px] text-ndl-muted/40 mt-0.5 truncate">&nbsp;</p>
        <p className="mt-1 text-[10px] font-heading font-bold uppercase tracking-[0.2em] text-ndl-surface">
          ???
        </p>
      </div>
    );
  }

  return (
    <div className="rounded-lg border-2 border-dashed border-ndl-surface/60 bg-ndl-primary/40 p-3">
      <div className="relative aspect-[3/4] w-full rounded border border-ndl-surface/30 bg-ndl-primary/60 flex items-center justify-center">
        <span className="font-heading font-black text-2xl text-ndl-surface">
          {String(number).padStart(3, "0")}
        </span>
      </div>

      <p className="mt-2 text-[9px] font-heading font-bold tracking-[0.2em] text-ndl-surface">
        #{String(number).padStart(3, "0")}
      </p>
      <p className="mt-0.5 font-heading font-bold text-xs uppercase tracking-wider text-ndl-muted/70 leading-tight">
        {name}
      </p>
      <p className="text-[10px] text-ndl-muted/50 mt-0.5 truncate">&nbsp;</p>
      <p className="mt-1 text-[10px] font-heading font-bold uppercase tracking-[0.2em] text-ndl-surface">
        {VARIANT_LABEL[variant]}
      </p>
    </div>
  );
}
