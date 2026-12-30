/**
 * <AlmaCarnet />, lot A7 : « Notre carnet » sur /alma pour un membre connecté.
 * Les moments datés lus en base. Lot ALM16 : les stades et le prochain pas n'y sont plus.
 */
import { Link } from "@/lib/router-compat";
import { bondDateLabel, type AlmaBond } from "@/lib/alma/bond";

interface Props {
  bond: AlmaBond;
}

export function AlmaCarnet({ bond }: Props) {
  return (
    <section
      id="carnet"
      aria-labelledby="alma-carnet-title"
      className="scroll-mt-4"
      data-testid="alma-carnet"
    >
      <p className="text-[10.5px] font-bold uppercase text-terra [letter-spacing:.16em]">
        Ce que nous avons vécu
      </p>
      <h2
        id="alma-carnet-title"
        className="mt-1 text-xl md:text-2xl font-semibold text-foreground"
      >
        Notre carnet
      </h2>
      {bond.memberSince && (
        <p className="mt-2 text-[15px] text-foreground/75">
          Je vous accompagne depuis le {bondDateLabel(bond.memberSince)}.
        </p>
      )}

      <ol
        className="mt-5 space-y-0 border-l border-border pl-5"
        data-testid="alma-carnet-moments"
      >
        {bond.moments.map((m) => (
          <li key={m.key} className="relative pb-4" data-moment={m.key}>
            <span
              aria-hidden
              className="absolute -left-[1.6rem] top-1.5 h-2.5 w-2.5 rounded-full bg-primary ring-4 ring-background"
            />
            <p className="text-xs font-medium uppercase tracking-wide text-muted-foreground">
              {bondDateLabel(m.date)}
            </p>
            {m.href ? (
              <Link
                to={m.href}
                className="text-sm md:text-base text-foreground underline-offset-2 hover:underline"
              >
                {m.label}
              </Link>
            ) : (
              <p className="text-sm md:text-base text-foreground">{m.label}</p>
            )}
          </li>
        ))}
      </ol>
    </section>
  );
}
