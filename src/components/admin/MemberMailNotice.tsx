/** Lot ANN10 : un email qui n'arrive pas se voit là où l'on décide d'écrire. */
import { Badge } from "@/components/ui/badge";
import type { MailProblem } from "@/lib/admin/memberMail";

export const MailProblemBadge = ({ problem }: { problem: MailProblem }) => (
  <div className="mt-1 space-y-1" data-testid="mail-problem" data-kind={problem.kind}>
    <Badge variant="outline" className="whitespace-normal border-destructive/30 bg-destructive/10 text-[13px] font-semibold text-destructive">{problem.label}</Badge>
    <p className="text-sm text-muted-foreground">{problem.detail}</p>
  </div>
);

export const MailCutNotice = ({ who, since }: { who: string; since: string }) => (
  <div role="status" className="rounded-xl bg-destructive/10 px-4 py-3 text-sm leading-relaxed text-foreground" data-testid="mail-cut-notice">
    <p className="font-semibold text-destructive">{who} ne reçoit plus nos emails depuis le {since}.</p>
    <p>Votre message ira dans sa messagerie Guardiens, à lire à sa prochaine visite.</p>
  </div>
);
