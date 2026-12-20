import { useEffect, useRef } from "react";
import { Link } from "@/lib/router-compat";
import { ChevronDown } from "lucide-react";
import { useAuth } from "@/contexts/AuthContext";
import { useQuestionDetail } from "@/hooks/useQuestionDetail";
import { questionCategoryLabel } from "@/lib/communityCategories";
import { QUESTIONS_COPY, questionMeta } from "@/lib/communityQuestions";
import { Button } from "@/components/ui/button";
import { trackEvent } from "@/lib/analytics";
import AnswerComposer from "@/components/community/AnswerComposer";
import HelpfulButton from "@/components/community/HelpfulButton";
import ReportButton from "@/components/community/ReportButton";

export interface QuestionListItem {
  id: string;
  author_id: string;
  category: string;
  title: string;
  body: string;
  city: string | null;
  answers_count: number;
}

/**
 * Lot QDC1 (08/12/2026) : une question repliée par ligne. Le titre et une ligne
 * de repères ; ouverte, ses précisions, les réponses (la plus utile en tête),
 * « Utile », « Signaler » et la réponse à écrire.
 */
const QuestionAccordionItem = ({ question, open, onToggle, onChanged }: {
  question: QuestionListItem;
  open: boolean;
  onToggle: () => void;
  onChanged: () => void;
}) => {
  const ref = useRef<HTMLLIElement>(null);
  const panelId = `question-panel-${question.id}`;
  const meta = questionMeta(question, questionCategoryLabel(question.category));

  return (
    <li ref={ref} className="scroll-mt-24 rounded-2xl border border-border bg-card" data-testid="question-item" data-open={open ? "true" : "false"}>
      <h3 className="m-0">
        <button
          type="button"
          onClick={onToggle}
          aria-expanded={open}
          aria-controls={panelId}
          className="flex min-h-[64px] w-full items-start justify-between gap-3 rounded-2xl px-4 py-3 text-left focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring sm:px-5"
          data-testid="question-toggle"
        >
          <span className="flex min-w-0 flex-col gap-1">
            <span className="font-body text-[16px] font-semibold leading-snug text-foreground">{question.title}</span>
            <span className={`text-sm ${question.answers_count > 0 ? "text-muted-foreground" : "text-primary"}`}>{meta}</span>
          </span>
          <ChevronDown aria-hidden="true" className={`mt-1 h-5 w-5 shrink-0 text-muted-foreground transition-transform motion-reduce:transition-none ${open ? "rotate-180" : ""}`} />
        </button>
      </h3>
      {open && <QuestionPanel id={panelId} question={question} anchor={ref} onChanged={onChanged} />}
    </li>
  );
};

const QuestionPanel = ({ id, question, anchor, onChanged }: {
  id: string;
  question: QuestionListItem;
  anchor: React.RefObject<HTMLLIElement | null>;
  onChanged: () => void;
}) => {
  const { user } = useAuth();
  const { answers, loading, reload } = useQuestionDetail(question.id, { live: !!user });
  const topLevel = answers.filter((a) => !a.parent_answer_id);
  const bestId = topLevel.length > 1 && topLevel[0].helpful_count > 0 ? topLevel[0].id : null;

  useEffect(() => {
    anchor.current?.scrollIntoView?.({ block: "nearest" });
  }, [anchor]);

  return (
    <div id={id} className="flex flex-col gap-4 border-t border-border px-4 pb-4 pt-3 sm:px-5" data-testid="question-panel">
      {question.body.trim() && <p className="whitespace-pre-line text-[15px] leading-relaxed text-foreground">{question.body}</p>}
      <div className="flex flex-wrap items-center gap-x-4">
        <ReportButton itemType="question" itemId={question.id} authorId={question.author_id} />
        <Link to={`/questions/${question.id}`} className="inline-flex min-h-11 items-center text-sm text-muted-foreground underline underline-offset-4">
          {QUESTIONS_COPY.openAlone}
        </Link>
      </div>

      {loading ? (
        <div className="h-16 animate-pulse rounded-xl bg-muted/50" aria-busy="true" />
      ) : topLevel.length > 0 ? (
        <ul className="flex flex-col gap-3" data-testid="question-answers">
          {topLevel.map((a) => (
            <li key={a.id} id={`answer-${a.id}`} className="rounded-xl bg-muted/40 px-3.5 py-3">
              <div className="flex flex-wrap items-center gap-2 text-sm">
                <span className="font-semibold text-foreground">{a.author_name || "Un membre"}</span>
                {a.id === bestId && (
                  <span className="rounded-full bg-primary/10 px-2 py-0.5 text-xs font-semibold text-primary" data-testid="answer-most-useful">{QUESTIONS_COPY.mostUseful}</span>
                )}
              </div>
              <p className="mt-1.5 whitespace-pre-line text-[15px] leading-relaxed text-foreground">{a.body}</p>
              <div className="mt-1 flex flex-wrap items-center gap-x-4">
                <HelpfulButton answerId={a.id} initialCount={a.helpful_count} />
                <ReportButton itemType="answer" itemId={a.id} authorId={a.author_id} />
              </div>
            </li>
          ))}
        </ul>
      ) : (
        <p className="text-sm font-semibold text-primary">{QUESTIONS_COPY.firstAnswer}</p>
      )}

      {user ? (
        user.id !== question.author_id && (
          <AnswerComposer
            questionId={question.id}
            isFirstAnswer={topLevel.length === 0}
            placeholder="Votre réponse, votre expérience, un conseil."
            onPosted={() => {
              trackEvent("answer_posted", { metadata: { question_id: question.id, is_first_answer: topLevel.length === 0, source: "questions_hub" } });
              void reload();
              onChanged();
            }}
          />
        )
      ) : (
        <Button asChild variant="outline" className="h-11 self-start rounded-xl">
          <Link to={`/login?redirect=${encodeURIComponent(`/questions?ouvrir=${question.id}`)}`}>{QUESTIONS_COPY.loginToAnswer}</Link>
        </Button>
      )}
    </div>
  );
};

export default QuestionAccordionItem;
