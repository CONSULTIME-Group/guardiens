/**
 * Lot ALMA4 (13/11/2026, arène « Alma vivante », lot L4) : l'aperçu qui se
 * répond. Les règles vivent dans supabase/functions/_shared/alma-reply-chip.ts,
 * lues aussi par alma-chat ; ce module les réexporte et ajoute la mise en
 * page de l'aperçu.
 */
import { isActionSurface } from "../../../supabase/functions/_shared/alma-reply-chip.ts";

export {
  isActionSurface,
  isReplyFactCompatible,
  isInSeason,
  pickReplyFact,
  replyActionChip,
  replyChipForWhisper,
  replyChipKindForFact,
  REPLY_CHIP_ACTION_SURFACES,
  REPLY_CHIP_DAILY_LIMIT,
  REPLY_CHIP_EMPTY_ANSWER,
  REPLY_CHIP_HUMOR_TYPE,
  REPLY_CHIP_INPUT_MODE,
  REPLY_CHIP_LABELS,
  type ReplyChipKind,
} from "../../../supabase/functions/_shared/alma-reply-chip.ts";
