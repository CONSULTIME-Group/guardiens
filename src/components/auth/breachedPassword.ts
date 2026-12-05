/** Lot INS4 (05/12/2026) : la règle tient sur une ligne au téléphone (360 px et plus). */
export const PASSWORD_RULE_SHORT = "8 caractères au moins, propre à Guardiens.";
export const PASSWORD_RULE = "8 caractères au moins. Les mots de passe déjà apparus dans une fuite de données sont refusés : choisissez-en un que vous n'utilisez nulle part ailleurs.";
export const BREACHED_PASSWORD_MESSAGE = "Ce mot de passe figure dans une fuite connue, choisissez-en un autre.";

// INS3: only the hash prefix leaves the browser; no password or hash is stored.
export async function isBreachedPassword(password: string): Promise<boolean> {
  if (password.length < 8) return false;
  const controller = new AbortController();
  let timer: ReturnType<typeof setTimeout> | undefined;
  const timeout = new Promise<boolean>((resolve) => {
    timer = setTimeout(() => { controller.abort(); resolve(false); }, 3000);
  });
  const check = async () => {
    try {
      const digest = await crypto.subtle.digest("SHA-1", new TextEncoder().encode(password));
      if (controller.signal.aborted) return false;
      const hash = Array.from(new Uint8Array(digest), (b) => b.toString(16).padStart(2, "0")).join("").toUpperCase();
      const response = await fetch(`https://api.pwnedpasswords.com/range/${hash.slice(0, 5)}`, {
        headers: { "Add-Padding": "true" }, signal: controller.signal,
        credentials: "omit", referrerPolicy: "no-referrer",
      });
      if (!response.ok) return false;
      return (await response.text()).split(/\r?\n/).some((line) => {
        const [suffix, count] = line.trim().split(":");
        return suffix?.toUpperCase() === hash.slice(5) && Number(count) > 0;
      });
    } catch { return false; }
  };
  try { return await Promise.race([check(), timeout]); }
  finally { clearTimeout(timer); }
}