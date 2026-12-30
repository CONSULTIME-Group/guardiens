/** Lot ERR4 : une page refaite par React dit où, et un fichier reçu vide se recharge une fois. */
import { act } from "react";
import { hydrateRoot } from "react-dom/client";
import { expect, it, vi } from "vitest";

const { rpc } = vi.hoisted(() => ({ rpc: vi.fn(async (_n: string, _p: { _context: { componentStack?: string; page_age_ms?: number } }) => ({ data: null, error: null })) }));
vi.mock("@/integrations/supabase/client", () => ({ supabase: { rpc, auth: { getSession: async () => ({ data: { session: null } }) } } }));

import { installGlobalErrorLogger, rememberRedrawPlace } from "@/lib/errorLogger";
import { isStaleChunkError } from "@/lib/staleChunk";

it("l'endroit donné par React part avec l'erreur", async () => {
  installGlobalErrorLogger();
  const CarteDeTest = () => <p>navigateur</p>;
  const host = document.createElement("div");
  host.innerHTML = "<p>serveur</p>";
  document.body.append(host);
  await act(async () => {
    hydrateRoot(host, <CarteDeTest />, {
      onRecoverableError(error, info) {
        rememberRedrawPlace(error, info.componentStack);
        // En production, React donne son code : le message de développement ne le porte pas.
        window.dispatchEvent(new ErrorEvent("error", { error, message: "Minified React error #418; visit https://react.dev/errors/418?args[]=text" }));
      },
    });
  });
  await vi.waitFor(() => expect(rpc).toHaveBeenCalled());
  const context = rpc.mock.calls[0][1]._context;
  expect(context.componentStack).toContain("CarteDeTest");
  expect(context.page_age_ms).toEqual(expect.any(Number));
});

it.each([
  "The requested module './legalPageVersion-Bcl6xkNP.js' does not provide an export named 'n'",
  "The requested module 'x' doesn't provide an export named: 'n'",
  "Importing binding name 'n' is not found.",
])("fichier vide ou d'une autre version : %s", (m) => expect(isStaleChunkError(new SyntaxError(m))).toBe(true));
