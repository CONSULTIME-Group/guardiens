/// <reference types="npm:@types/react@18.3.1" />
import * as React from 'npm:react@18.3.1'

export interface TemplateEntry {
  component: React.ComponentType<any>
  subject: string | ((data: Record<string, any>) => string)
  to?: string
  displayName?: string
  previewData?: Record<string, any>
}

import { template as reportResolved } from './report-resolved.tsx'
import { template as moderationDecision } from './moderation-decision.tsx'
import { template as reviewRefused } from './review-refused.tsx'
import { template as newApplication } from './new-application.tsx'
import { template as applicationDeclined } from './application-declined.tsx'
import { template as applicationClosedListingWithdrawn } from './application-closed-listing-withdrawn.tsx'
import { template as applicationUnderReview } from './application-under-review.tsx'
import { template as applicationAccepted } from './application-accepted.tsx'
import { template as accordReadyForSitter } from './accord-ready-for-sitter.tsx'
import { template as accordSignedBySitter } from './accord-signed-by-sitter.tsx'
import { template as newMessage } from './new-message.tsx'
import { template as subscriptionExpires30d } from './subscription-expires-30d.tsx'
import { template as subscriptionExpires7d } from './subscription-expires-7d.tsx'
import { template as subscriptionExpired } from './subscription-expired.tsx'
import { template as identityVerified } from './identity-verified.tsx'
import { template as identityRejected } from './identity-rejected.tsx'
import { template as reviewReminder } from './review-reminder.tsx'
import { template as missionResponse } from './mission-response.tsx'
import { template as missionMeetupConfirmOwner } from './mission-meetup-confirm-owner.tsx'
import { template as missionChooseHelper } from './mission-choose-helper.tsx'
import { template as missionMeetupConfirmHelper } from './mission-meetup-confirm-helper.tsx'
import { template as cancellationByOwner } from './cancellation-by-owner.tsx'
import { template as cancellationBySitter } from './cancellation-by-sitter.tsx'
import { template as cancellationReviewPublished } from './cancellation-review-published.tsx'
import { template as cancellationResponsePublished } from './cancellation-response-published.tsx'
import { template as onboardingJ1 } from './onboarding-j1.tsx'
import { template as contactReply } from './contact-reply.tsx'
import { template as relanceCpManquant } from './relance-cp-manquant.tsx'
import { template as reviewReceived } from './review-received.tsx'
import { template as disputeResolved } from './dispute-resolved.tsx'
import { template as relanceProfilIncomplet } from './relance-profil-incomplet.tsx'
import { template as nearbySitAlert } from './nearby-sit-alert.tsx'
import { template as sitConfirmed } from './sit-confirmed.tsx'
import { template as conseilsAnnoncePersonnalises } from './conseils-annonce-personnalises.tsx'
import { template as conseilsPublicationAnnonce } from './conseils-publication-annonce.tsx'
import { template as relancePieceIdentite } from './relance-piece-identite.tsx'
import { template as availabilityNudge } from './availability-nudge.tsx'
import { template as reactivationD30 } from './reactivation-d30.tsx'
import { template as reactivationD60 } from './reactivation-d60.tsx'
import { template as discoverEntraide } from './discover-entraide.tsx'
import { template as discoverSorties } from './discover-sorties.tsx'
import { template as sitterEncourageCandidature } from './sitter-encourage-candidature.tsx'
import { template as discoverMutualAid1 } from './discover-mutual-aid-1.tsx'
import { template as discoverMutualAid2 } from './discover-mutual-aid-2.tsx'
import { template as discoverMutualAid0 } from './discover-mutual-aid-0.tsx'
import { template as sitInvitation } from './sit-invitation.tsx'
import { template as listingUnpublishedFeedback } from './listing-unpublished-feedback.tsx'
import { template as missionInvitation } from './mission-invitation.tsx'
import { template as unreadMessagesReminder } from './unread-messages-reminder.tsx'
import { template as missionProposalAccepted } from './mission-proposal-accepted.tsx'
import { template as missionProposalDeclined } from './mission-proposal-declined.tsx'
import { template as missionResponseWithdrawn } from './mission-response-withdrawn.tsx'
import { template as ownerNoSitJ3 } from './owner-no-sit-j3.tsx'
import { template as ownerEnviesJ3 } from './owner-envies-j3.tsx'
import { template as referralBoostMonthly } from './referral-boost-monthly.tsx'
import { template as summerListingReminder } from './summer-listing-reminder.tsx'
import { template as sitterMutualAidInvite } from './sitter-mutual-aid-invite.tsx'
import { template as analysisRequestsDigest } from './analysis-requests-digest.tsx'
import { template as sitDraftReminder } from './sit-draft-reminder.tsx'
import { template as sitterDailyDigest } from './sitter-daily-digest.tsx'
import { template as adminDeliveryAlert } from './admin-delivery-alert.tsx'
import { template as adminSignalsDigest } from './admin-signals-digest.tsx'
import { template as adminTeamAlert } from './admin-team-alert.tsx'
import { template as memberCheckUpdate } from './member-check-update.tsx'
import { template as outingUpdate } from './outing-update.tsx'
import { template as outingAlert } from './outing-alert.tsx'
import { template as groupUpdate } from './group-update.tsx'
import { template as groupNews } from './group-news.tsx'
import { template as associationCall } from './association-call.tsx'
import { template as contentQualityDigest } from './content-quality-digest.tsx'
import { template as missionFeedbackReceived } from './mission-feedback-received.tsx'
import { template as missionThanksReceived } from './mission-thanks-received.tsx'
import { template as missionDailyDigest } from './mission-daily-digest.tsx'
import { template as missionAutoClosed } from './mission-auto-closed.tsx'
import { template as missionNudgeFeedback } from './mission-nudge-feedback.tsx'
import { template as missionNudgeFeedbackHelper } from './mission-nudge-feedback-helper.tsx'
import { template as missionNudgeClose } from './mission-nudge-close.tsx'
import { template as missionNudgeNoResponse } from './mission-nudge-no-response.tsx'
import { template as mutualAidWeeklyDigest } from './mutual-aid-weekly-digest.tsx'
import { template as nearbyDailyDigest } from './nearby-daily-digest.tsx'
import { template as weeklyNearbyDigest } from './weekly-nearby-digest.tsx'
import { template as firstApplicationReceived } from './first-application-received.tsx'
import { template as nudgeMissingPhoto } from './nudge-missing-photo.tsx'
import { template as nudgeSitterGalleryPhoto } from './nudge-sitter-gallery-photo.tsx'
import { template as ownerActivationNudge } from './owner-activation-nudge.tsx'
import { template as sitReminderJ7 } from './sit-reminder-j7.tsx'
import { template as sitReminderJ48 } from './sit-reminder-j48.tsx'
import { template as alertDigest } from './alert-digest.tsx'
import { template as applicationMessageRestored } from './application-message-restored.tsx'
import { template as applicationReopened } from './application-reopened.tsx'
import { template as helpDuringSit } from './help-during-sit.tsx'
import { template as affinityCompletionSitter } from './affinity-completion-sitter.tsx'
import { template as affinityCompletionOwner } from './affinity-completion-owner.tsx'
import { template as missionResponseReceived } from './mission-response-received.tsx'
import { template as missionQuestionReceived } from './mission-question-received.tsx'
import { template as missionQuestionAnswered } from './mission-question-answered.tsx'
import { template as missionResponseWaiting } from './mission-response-waiting.tsx'
import { template as questionAnswerReceived } from './question-answer-received.tsx'
import { template as helperToGuard } from './helper-to-guard.tsx'
import { template as dormantSitterNudge } from './dormant-sitter-nudge.tsx'
import { template as affinityOnboardingNudge } from './affinity-onboarding-nudge.tsx'
import { template as accountDeleted } from './account-deleted.tsx'
import { template as unsubscribeLink } from './unsubscribe-link.tsx'
import { template as ownerPendingApplicationNudge } from './owner-pending-application-nudge.tsx'
import { template as ownerPendingApplicationsSecondNudge } from './owner-pending-applications-second-nudge.tsx'
import { template as applicationOwnerSilent } from './application-owner-silent.tsx'
import { template as sitDraftAlmostReady } from './sit-draft-almost-ready.tsx'
import { template as ownerSitUnconfirmed } from './owner-sit-unconfirmed.tsx'
import { template as entraideLigneHelpsWith } from './entraide-ligne-helps-with.tsx'
import { template as entraideLigneRelance } from './entraide-ligne-relance.tsx'
import { template as lettreMembresNovembre } from './lettre-membres-novembre.tsx'
import { template as lancementLesCles } from './lancement-les-cles.tsx'
import { template as enquetePremiersMembres } from './enquete-premiers-membres.tsx'
import { template as invitationTrustpilot } from './invitation-trustpilot.tsx'
import { template as voeux2027 } from './voeux-2027.tsx'
import { template as voeux2027Actifs } from './voeux-2027-actifs.tsx'
import { template as voeux2027Avis } from './voeux-2027-avis.tsx'
import { template as ownerNoel2026 } from './owner-noel-2026.tsx'
import { template as ownerNoelV3Pret } from './owner-noel-v3-pret.tsx'
import { template as ownerNoelV3Photo } from './owner-noel-v3-photo.tsx'
import { template as ownerNoelV3Logement } from './owner-noel-v3-logement.tsx'
import { template as ownerNoelV3Relance } from './owner-noel-v3-relance.tsx'
import { template as ownerDepartureQuestion } from './owner-departure-question.tsx'
import { template as entraideDemanderCoupDeMain } from './entraide-demander-coup-de-main.tsx'
import { template as discussionStalledNudge } from './discussion-stalled-nudge.tsx'
import { template as founderPersonalNotice } from './founder-personal-notice.tsx'
import { template as adminPersonalMessage } from './admin-personal-message.tsx'
import { template as seasonalNurture } from './seasonal-nurture.tsx'
import { template as missionHelpNeeded } from './mission-help-needed.tsx'
import { template as missionWaveStatus } from './mission-wave-status.tsx'




export const TEMPLATES: Record<string, TemplateEntry> = {
  'founder-personal-notice': founderPersonalNotice,
  'admin-personal-message': adminPersonalMessage,
  'nearby-sit-alert': nearbySitAlert,
  'sit-confirmed': sitConfirmed,
  'dispute-resolved': disputeResolved,
  'report-resolved': reportResolved,
  'moderation-decision': moderationDecision,
  'review-refused': reviewRefused,
  'new-application': newApplication,
  'application-declined': applicationDeclined,
  'application-closed-listing-withdrawn': applicationClosedListingWithdrawn,
  'application-under-review': applicationUnderReview,
  'application-accepted': applicationAccepted,
  'accord-ready-for-sitter': accordReadyForSitter,
  'accord-signed-by-sitter': accordSignedBySitter,
  'new-message': newMessage,
  'subscription-expires-30d': subscriptionExpires30d,
  'subscription-expires-7d': subscriptionExpires7d,
  'subscription-expired': subscriptionExpired,
  'identity-verified': identityVerified,
  'identity-rejected': identityRejected,
  'review-reminder': reviewReminder,
  'mission-response': missionResponse,
  'mission-meetup-confirm-owner': missionMeetupConfirmOwner,
  'mission-choose-helper': missionChooseHelper,
  'mission-meetup-confirm-helper': missionMeetupConfirmHelper,
  'cancellation-by-owner': cancellationByOwner,
  'cancellation-by-sitter': cancellationBySitter,
  'cancellation-review-published': cancellationReviewPublished,
  'cancellation-response-published': cancellationResponsePublished,
  'onboarding-j1': onboardingJ1,
  'contact-reply': contactReply,
  'relance-cp-manquant': relanceCpManquant,
  'review-received': reviewReceived,
  'relance-profil-incomplet': relanceProfilIncomplet,
  'conseils-annonce-personnalises': conseilsAnnoncePersonnalises,
  'conseils-publication-annonce': conseilsPublicationAnnonce,
  'relance-piece-identite': relancePieceIdentite,
  'availability-nudge': availabilityNudge,
  'reactivation-d30': reactivationD30,
  'reactivation-d60': reactivationD60,
  'discover-entraide': discoverEntraide,
  'discover-sorties': discoverSorties,
  'sitter-encourage-candidature': sitterEncourageCandidature,
  'discover-mutual-aid-1': discoverMutualAid1,
  'discover-mutual-aid-2': discoverMutualAid2,
  'discover-mutual-aid-0': discoverMutualAid0,
  'sit-invitation': sitInvitation,
  'listing-unpublished-feedback': listingUnpublishedFeedback,
  'mission-invitation': missionInvitation,
  'mission-help-needed': missionHelpNeeded,
  'mission-wave-status': missionWaveStatus,
  'unread-messages-reminder': unreadMessagesReminder,
  'mission-proposal-accepted': missionProposalAccepted,
  'mission-proposal-declined': missionProposalDeclined,
  'mission-response-withdrawn': missionResponseWithdrawn,
  'owner-no-sit-j3': ownerNoSitJ3,
  'owner-envies-j3': ownerEnviesJ3,
  'referral-boost-monthly': referralBoostMonthly,
  'summer-listing-reminder': summerListingReminder,
  'sitter-mutual-aid-invite': sitterMutualAidInvite,
  'analysis-requests-digest': analysisRequestsDigest,
  'sit-draft-reminder': sitDraftReminder,
  'sitter-daily-digest': sitterDailyDigest,
  'admin-delivery-alert': adminDeliveryAlert,
  'admin-signals-digest': adminSignalsDigest,
  'admin-team-alert': adminTeamAlert,
  // Lot SORT3 : suivi d'une sortie (inscription, changement, annulation, rappel).
  'outing-update': outingUpdate,
  // Lot OUT2 : décision ou demande sur un dossier du membre.
  'member-check-update': memberCheckUpdate,
  // Lot SORT4 : alerte « nouvelle sortie ».
  'outing-alert': outingAlert,
  'group-update': groupUpdate,
  'group-news': groupNews,
  'association-call': associationCall,
  'content-quality-digest': contentQualityDigest,
  'mission-feedback-received': missionFeedbackReceived,
  'mission-thanks-received': missionThanksReceived,
  'mission-daily-digest': missionDailyDigest,
  'mission-auto-closed': missionAutoClosed,
  'mission-nudge-feedback': missionNudgeFeedback,
  'mission-nudge-feedback-helper': missionNudgeFeedbackHelper,
  'mission-nudge-close': missionNudgeClose,
  'mission-nudge-no-response': missionNudgeNoResponse,
  'mutual-aid-weekly-digest': mutualAidWeeklyDigest,
  'seasonal-nurture': seasonalNurture,
  'nearby-daily-digest': nearbyDailyDigest,
  'weekly-nearby-digest': weeklyNearbyDigest,
  'first-application-received': firstApplicationReceived,
  'nudge-missing-photo': nudgeMissingPhoto,
  'nudge-sitter-gallery-photo': nudgeSitterGalleryPhoto,
  'owner-activation-nudge': ownerActivationNudge,
  'sit-reminder-j7': sitReminderJ7,
  'sit-reminder-j48': sitReminderJ48,
  'alert-digest': alertDigest,
  'application-message-restored': applicationMessageRestored,
  'application-reopened': applicationReopened,
  'help-during-sit': helpDuringSit,
  'affinity-completion-sitter': affinityCompletionSitter,
  'affinity-completion-owner': affinityCompletionOwner,
  'mission-response-received': missionResponseReceived,
  'mission-question-received': missionQuestionReceived,
  'mission-question-answered': missionQuestionAnswered,
  'mission-response-waiting': missionResponseWaiting,
  'question-answer-received': questionAnswerReceived,
  'helper-to-guard': helperToGuard,
  'dormant-sitter-nudge': dormantSitterNudge,
  'affinity-onboarding-nudge': affinityOnboardingNudge,
  'unsubscribe-link': unsubscribeLink,
  'account-deleted': accountDeleted,
  'owner-pending-application-nudge': ownerPendingApplicationNudge,
  // Lot REL1 (12/11/2026)
  'owner-pending-applications-second-nudge': ownerPendingApplicationsSecondNudge,
  'application-owner-silent': applicationOwnerSilent,
  'sit-draft-almost-ready': sitDraftAlmostReady,
  'owner-sit-unconfirmed': ownerSitUnconfirmed,
  'discussion-stalled-nudge': discussionStalledNudge,
  'entraide-ligne-helps-with': entraideLigneHelpsWith,
  'entraide-ligne-relance': entraideLigneRelance,
  'lettre-membres-novembre': lettreMembresNovembre,
  'lancement-les-cles': lancementLesCles,
  'enquete-premiers-membres': enquetePremiersMembres,
  'invitation-trustpilot': invitationTrustpilot,
  'voeux-2027': voeux2027,
  'voeux-2027-actifs': voeux2027Actifs,
  'voeux-2027-avis': voeux2027Avis,
  'owner-noel-2026': ownerNoel2026,
  'owner-noel-v3-pret': ownerNoelV3Pret,
  'owner-noel-v3-photo': ownerNoelV3Photo,
  'owner-noel-v3-logement': ownerNoelV3Logement,
  'owner-noel-v3-relance': ownerNoelV3Relance,
  'owner-departure-question': ownerDepartureQuestion,
  'entraide-demander-coup-de-main': entraideDemanderCoupDeMain,
}




