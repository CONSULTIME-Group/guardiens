import { useState } from "react";
import { Ban } from "lucide-react";
import { useAuth } from "@/contexts/AuthContext";
import { useNavigate } from "@/lib/router-compat";
import BlockMemberDialog from "./BlockMemberDialog";

/** Lot BLK1 : bloquer depuis la fiche d'un membre, sans conversation préalable. */
export default function BlockMemberLink({ userId, name }: { userId: string; name: string }) {
  const { user } = useAuth();
  const navigate = useNavigate();
  const [open, setOpen] = useState(false);
  if (!user) return null;
  return (
    <>
      <button
        type="button"
        onClick={() => setOpen(true)}
        className="inline-flex min-h-[44px] w-full items-center gap-2 rounded-md px-1 text-[13px] text-slate-500 underline underline-offset-4 transition-colors hover:text-slate-700 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring"
      >
        <Ban className="h-3.5 w-3.5 shrink-0" aria-hidden="true" />
        Bloquer {name}
      </button>
      <BlockMemberDialog userId={userId} name={name} open={open} onOpenChange={setOpen} onBlocked={() => navigate("/dashboard")} />
    </>
  );
}
