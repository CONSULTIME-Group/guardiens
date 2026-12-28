/**
 * Router-compat shim, bridges React Router v6 call sites to
 * @tanstack/react-router without hand-rewriting every component.
 */
import { reportSsrRedirect } from "@/lib/ssr/sink";
import { isUncrawledTarget, withNofollow } from "@/lib/crawlHints";
import {
  useNavigate as tsNavigate,
  useLocation as tsLocation,
  useParams as tsParams,
  useRouter,
  useLinkProps,
  Link as TSLink,
  Outlet as TSOutlet,
} from "@tanstack/react-router";
import {
  useMemo,
  useCallback,
  useLayoutEffect,
  useRef,
  forwardRef,
  type ComponentProps,
  type CSSProperties,
  type ReactNode,
} from "react";

// ---------- shared URL parsing ----------

function parseTo(to: string): { pathname: string; search?: Record<string, string>; hash?: string } {
  const [beforeHash = "", hashStr] = (to ?? "").split("#");
  const [pathname, searchStr] = beforeHash.split("?");
  return {
    // react-router keeps the current path for search-only ("?a=1") and
    // hash-only ("#section") targets; TanStack's "." means current route.
    pathname: pathname || ".",
    ...(searchStr ? { search: Object.fromEntries(new URLSearchParams(searchStr)) } : {}),
    ...(hashStr ? { hash: hashStr } : {}),
  };
}

function withPrefix(value: string | undefined | null, prefix: "?" | "#"): string {
  const bare = (value ?? "").replace(prefix === "?" ? /^\?+/ : /^#+/, "");
  return bare ? prefix + bare : "";
}

// ---------- useNavigate ----------

/** keepScroll : l'adresse change sans remonter en haut de la page (réponse touchée, frappe). */
export type NavigateOptions = { replace?: boolean; state?: unknown; keepScroll?: boolean };

export type NavigateFunction = {
  (to: string | number, options?: NavigateOptions): void;
  (delta: number): void;
};

export function useNavigate(): NavigateFunction {
  const tsNav = tsNavigate();
  const router = useRouter();
  return useCallback((to: string | number, options?: NavigateOptions) => {
    if (typeof to === "number") {
      router.history.go(to);
      return;
    }
    const { pathname, search, hash } = parseTo(to);
    tsNav({
      to: pathname,
      ...(search ? { search: search as never } : {}),
      ...(hash ? { hash } : {}),
      ...(options?.keepScroll ? { resetScroll: false } : {}),
      ...(options?.state !== undefined ? { state: options.state as never } : {}),
      ...(options?.replace !== undefined ? { replace: options.replace } : {}),
    });
  }, [tsNav, router]) as NavigateFunction;
}

// ---------- useLocation ----------

export function useLocation() {
  const loc = tsLocation();
  return useMemo(
    () => ({
      pathname: loc.pathname,
      // Meme forme que l'ancien routeur : "?a=1" et "#ancre", ou chaine vide. Le routeur actuel
      // donne deja le "?" et donne l'ancre sans "#" ; sans cette mise en forme, les adresses
      // recomposees portaient "??" et perdaient le "#".
      search: withPrefix(loc.searchStr, "?"),
      hash: withPrefix(loc.hash, "#"),
      state: (loc.state ?? null) as unknown,
      key: loc.pathname + (loc.searchStr ?? ""),
    }),
    [loc.pathname, loc.searchStr, loc.hash, loc.state],
  );
}

// ---------- useParams ----------

export function useParams<T extends Record<string, string | undefined> = Record<string, string | undefined>>(): T {
  return tsParams({ strict: false } as never) as T;
}


// ---------- useSearchParams ----------

export function useSearchParams(): [URLSearchParams, (init: URLSearchParams | Record<string, string> | ((prev: URLSearchParams) => URLSearchParams), opts?: { replace?: boolean }) => void] {
  const loc = tsLocation();
  const nav = tsNavigate();
  const router = useRouter();
  const params = useMemo(() => new URLSearchParams(loc.searchStr ?? ""), [loc.searchStr]);
  const setParams = useCallback(
    (
      init: URLSearchParams | Record<string, string> | ((prev: URLSearchParams) => URLSearchParams),
      opts?: { replace?: boolean },
    ) => {
      // Functional updaters read the router's live location, not the render
      // snapshot, react-router passes call-time params, and chained updates
      // within one tick must see each other's writes.
      const live = router.state.location;
      const current = new URLSearchParams(live.searchStr ?? "");
      const next =
        typeof init === "function"
          ? init(current)
          : init instanceof URLSearchParams
            ? init
            : new URLSearchParams(init);
      const searchObj: Record<string, string> = {};
      next.forEach((v, k) => { searchObj[k] = v; });
      nav({
        to: live.pathname,
        search: searchObj as never,
        ...(opts?.replace !== undefined ? { replace: opts.replace } : {}),
      });
    },
    [nav, router],
  );
  return [params, setParams];
}

// ---------- Link ----------

export type LinkProps = Omit<ComponentProps<typeof TSLink>, "to" | "replace" | "state" | "children"> & {
  to: string;
  replace?: boolean;
  state?: unknown;
  children?: ReactNode;
};

export const Link = forwardRef<HTMLAnchorElement, LinkProps>(function Link(
  { to, replace, state, children, "aria-current": ariaCurrent, rel, ...rest },
  ref,
) {
  const { pathname, search, hash } = parseTo(to);
  const linkRel = isUncrawledTarget(to) ? withNofollow(rel) : rel;
  // TanStack marks the active link with a class, aria-current and data-status; react-router's Link adds none.
  const {
    "aria-current": _ariaCurrent,
    "data-status": _dataStatus,
    ...anchorProps
  } = useLinkProps(
    {
      to: pathname,
      activeProps: {},
      ...(search ? { search } : {}),
      ...(hash ? { hash } : {}),
      ...(replace !== undefined ? { replace } : {}),
      ...(state !== undefined ? { state } : {}),
      ...rest,
      ...(linkRel !== undefined ? { rel: linkRel } : {}),
    } as never,
    ref as never,
  ) as ComponentProps<"a"> & { "data-status"?: string };
  return (
    <a {...anchorProps} {...(ariaCurrent !== undefined ? { "aria-current": ariaCurrent } : {})}>
      {children as ReactNode}
    </a>
  );
});

// ---------- Navigate ----------

export function Navigate({ to, replace, state }: { to: string; replace?: boolean; state?: unknown }) {
  // Rendu serveur : la redirection devient une vraie reponse 302 (src/server.ts). Avant le
  // 20/12/2026, le serveur rendait une coquille vide en 200 et seul le navigateur redirigeait.
  if (typeof window === "undefined") reportSsrRedirect(to);
  // La redirection part une seule fois, avec la cible du premier rendu. Le composant du routeur
  // la relance a chaque rendu : la garde d'acces, qui lit l'adresse en cours, se rendait a
  // nouveau des le depart de la navigation (l'adresse lue devient aussitot celle de la cible),
  // relancait la redirection, annulait la precedente, et la page restait figee (tableau de bord,
  // messagerie et toute page sous session ouverte sans session). Une cible recalculee pendant
  // la navigation est ignoree : elle perdait l'adresse de retour (?redirect=).
  const navigate = useNavigate();
  const sent = useRef(false);
  useLayoutEffect(() => {
    if (sent.current) return;
    sent.current = true;
    navigate(to, {
      ...(replace !== undefined ? { replace } : {}),
      ...(state !== undefined ? { state } : {}),
    });
  }, [to, replace, state, navigate]);
  return null;
}

// ---------- Outlet ----------

export const Outlet = TSOutlet;

// ---------- NavLink ----------

type NavLinkRenderProps = { isActive: boolean; isPending: boolean };

export type NavLinkProps = Omit<LinkProps, "className" | "style" | "children"> & {
  end?: boolean;
  caseSensitive?: boolean;
  className?: string | ((props: NavLinkRenderProps) => string | undefined);
  style?: CSSProperties | ((props: NavLinkRenderProps) => CSSProperties | undefined);
  children?: ReactNode | ((props: NavLinkRenderProps) => ReactNode);
};

export const NavLink = forwardRef<HTMLAnchorElement, NavLinkProps>(function NavLink(
  { to, end = false, caseSensitive = false, className, style, children, "aria-current": ariaCurrent = "page", ...rest },
  ref,
) {
  const router = useRouter();
  const loc = tsLocation();
  let current = loc.pathname;
  let target = router.buildLocation({ to: parseTo(to).pathname as never }).pathname;
  if (!caseSensitive) {
    current = current.toLowerCase();
    target = target.toLowerCase();
  }
  const endSlash = target !== "/" && target.endsWith("/") ? target.length - 1 : target.length;
  const isActive =
    current === target || (!end && current.startsWith(target) && current.charAt(endSlash) === "/");
  // isPending is always false: react-router sets it only under a data router.
  const renderProps: NavLinkRenderProps = { isActive, isPending: false };
  const resolvedClassName =
    typeof className === "function"
      ? className(renderProps)
      : [className, isActive ? "active" : null].filter(Boolean).join(" ") || undefined;
  const resolvedStyle = typeof style === "function" ? style(renderProps) : style;
  return (
    <Link
      ref={ref}
      to={to}
      {...(resolvedClassName ? { className: resolvedClassName } : {})}
      {...(resolvedStyle ? { style: resolvedStyle } : {})}
      {...(isActive ? { "aria-current": ariaCurrent } : {})}
      {...(rest as Record<string, unknown>)}
    >
      {typeof children === "function" ? children(renderProps) : children}
    </Link>
  );
});
