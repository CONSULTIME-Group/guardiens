import { i as __toESM } from "../_runtime.mjs";
import { t as require_react } from "../_libs/react.mjs";
import { t as require_jsx_runtime } from "../_libs/react2.mjs";
import { c as useSearchParams, o as useNavigate$1 } from "./router-compat-DEGK96FF.mjs";
import { t as cn } from "./utils-C_uf36nf.mjs";
import { i as supabase } from "./client-Bv9QVBNY.mjs";
import { t as Button } from "./button-CtTYFzzY.mjs";
import { c as trackEvent } from "./analytics-B-PSPMub.mjs";
import { t as LoaderCircle } from "../_libs/lucide-react100.mjs";
import { n as Mic, t as Square } from "../_libs/lucide-react114.mjs";
import { t as Sparkles } from "../_libs/lucide-react143.mjs";
import { t as Textarea } from "./textarea-BQPxnZTI.mjs";
import { n as useToast } from "./use-toast-KrvZ-dr_.mjs";
import { n as AlmaAvatarAnimated } from "./AlmaAvatarAnimated-IRP2TIZI.mjs";
import { d as useAlmaEvolution } from "./useAlmaEvolution-OtxKF4oC.mjs";
import { n as trackCowrite } from "./cowrite-BG2h8nIh.mjs";
//#region node_modules/.nitro/vite/services/ssr/assets/SitDraftFromPrompt-6c3sD-Jt.js
var import_react = /* @__PURE__ */ __toESM(require_react());
var import_jsx_runtime = require_jsx_runtime();
/**
* <AlmaAnimated />, façade historique.
*
* Alma n'a plus qu'un seul visage : le SVG stage-aware. Ce wrapper est
* conservé pour les points d'appel qui rendaient auparavant le plein
* corps (SitDraftFromPrompt, etc.). Il délègue à <AlmaAvatarAnimated />
* en grand format.
*/
function toAnimatedMood(mood) {
	if (mood === "attention") return "attentive";
	return mood;
}
function AlmaAnimated({ size = 96, className, mood = "idle", stage, showHalo }) {
	return /* @__PURE__ */ (0, import_jsx_runtime.jsx)(AlmaAvatarAnimated, {
		size,
		mood: toAnimatedMood(mood),
		stage,
		showHalo,
		className: cn(className)
	});
}
/**
* Owner Pass 3, Concierge IA : composant "décrivez votre absence en 1 phrase".
*
* Appelle l'edge function `draft-sit-from-prompt` qui génère un brouillon
* complet et l'insère en DB. Redirection vers /sits/create?draftId=... où
* l'owner relit et publie. Rate limit 3/heure côté serveur.
*/
var PLACEHOLDER = "Exemple : Je pars 15 jours en août avec 2 chats à Lyon, je cherche quelqu'un de calme qui télétravaille.";
function SitDraftFromPrompt({ secondary = false, demoted = false, primary = null, layout = "card" } = {}) {
	const [prompt, setPrompt] = (0, import_react.useState)("");
	const [loading, setLoading] = (0, import_react.useState)(false);
	const [almaMood, setAlmaMood] = (0, import_react.useState)("attentive");
	const [recording, setRecording] = (0, import_react.useState)(false);
	const [transcribing, setTranscribing] = (0, import_react.useState)(false);
	const [searchParams] = useSearchParams();
	const navigate = useNavigate$1();
	const { data: almaEvo } = useAlmaEvolution();
	const almaStage = almaEvo?.stage;
	const { toast } = useToast();
	const textareaRef = (0, import_react.useRef)(null);
	const seenRef = (0, import_react.useRef)(false);
	const mediaRecorderRef = (0, import_react.useRef)(null);
	const mediaStreamRef = (0, import_react.useRef)(null);
	const chunksRef = (0, import_react.useRef)([]);
	(0, import_react.useEffect)(() => {
		if (!seenRef.current) {
			seenRef.current = true;
			trackEvent("owner_draft_from_prompt_input_seen", { metadata: { secondary } });
		}
		if (searchParams.get("intent") === "draft_from_prompt") {
			trackEvent("owner_intent_draft_from_prompt_from_email");
			setTimeout(() => textareaRef.current?.focus(), 200);
		}
	}, [searchParams, secondary]);
	const handleGenerate = (0, import_react.useCallback)(async () => {
		const clean = prompt.trim();
		if (clean.length < 10) return;
		setLoading(true);
		setAlmaMood("thinking");
		try {
			const { data, error } = await supabase.functions.invoke("draft-sit-from-prompt", { body: { prompt: clean } });
			if (error || !data?.draftId) {
				const msg = data?.error || error?.message || "Génération impossible pour le moment.";
				toast({
					variant: "destructive",
					title: "Brouillon non généré",
					description: msg
				});
				setAlmaMood("attentive");
				setLoading(false);
				return;
			}
			setAlmaMood("happy");
			window.setTimeout(() => setAlmaMood("attentive"), 1200);
			trackCowrite("used", "annonce", { draft_id: data.draftId });
			trackEvent("owner_draft_from_prompt_generated", { metadata: {
				prompt_length: clean.length,
				generated_length: data.generated_length ?? null,
				confidence: data.confidence ?? null,
				draft_id: data.draftId
			} });
			if (Array.isArray(data.warnings) && data.warnings.length > 0) toast({
				title: "Votre brouillon est prêt",
				description: "Quelques éléments à vérifier manuellement avant de publier."
			});
			else toast({
				title: "Brouillon prêt",
				description: "Vous la relisez, puis vous la publiez."
			});
			navigate(`/sits/create?draftId=${data.draftId}&source=ai_prompt`);
		} catch (e) {
			toast({
				variant: "destructive",
				title: "Erreur inattendue",
				description: e instanceof Error ? e.message : "Réessayez dans un instant."
			});
			setAlmaMood("attentive");
			setLoading(false);
		}
	}, [
		prompt,
		navigate,
		toast
	]);
	const stopStream = (0, import_react.useCallback)(() => {
		mediaStreamRef.current?.getTracks().forEach((t) => t.stop());
		mediaStreamRef.current = null;
		mediaRecorderRef.current = null;
		chunksRef.current = [];
	}, []);
	const startRecording = (0, import_react.useCallback)(async () => {
		if (recording || transcribing || loading) return;
		if (typeof window === "undefined" || !navigator.mediaDevices?.getUserMedia || typeof MediaRecorder === "undefined") {
			toast({
				variant: "destructive",
				title: "Micro indisponible",
				description: "Votre navigateur ne prend pas en charge l'enregistrement audio."
			});
			return;
		}
		try {
			const stream = await navigator.mediaDevices.getUserMedia({ audio: true });
			mediaStreamRef.current = stream;
			const mimeType = [
				"audio/webm;codecs=opus",
				"audio/webm",
				"audio/mp4"
			].find((t) => MediaRecorder.isTypeSupported?.(t));
			const rec = mimeType ? new MediaRecorder(stream, { mimeType }) : new MediaRecorder(stream);
			mediaRecorderRef.current = rec;
			chunksRef.current = [];
			rec.ondataavailable = (e) => {
				if (e.data && e.data.size > 0) chunksRef.current.push(e.data);
			};
			rec.onstop = async () => {
				const type = rec.mimeType || "audio/webm";
				const blob = new Blob(chunksRef.current, { type });
				stopStream();
				if (blob.size < 2048) {
					toast({
						variant: "destructive",
						title: "Enregistrement trop court",
						description: "Parlez au moins une seconde puis réessayez."
					});
					return;
				}
				setTranscribing(true);
				try {
					const form = new FormData();
					const ext = type.includes("mp4") ? "mp4" : type.includes("ogg") ? "ogg" : "webm";
					form.append("file", blob, `voice.${ext}`);
					const { data, error } = await supabase.functions.invoke("transcribe-audio", { body: form });
					if (error || !data?.text) {
						const msg = data?.error || error?.message || "Transcription impossible.";
						toast({
							variant: "destructive",
							title: "Transcription impossible",
							description: msg
						});
						return;
					}
					const transcript = String(data.text).trim();
					setPrompt((prev) => {
						return (prev.trim().length > 0 ? `${prev.trim()} ${transcript}` : transcript).slice(0, 1500);
					});
					trackEvent("owner_draft_from_prompt_voice_used", { metadata: { chars: transcript.length } });
					setTimeout(() => textareaRef.current?.focus(), 50);
				} catch (e) {
					toast({
						variant: "destructive",
						title: "Erreur",
						description: e instanceof Error ? e.message : "Réessayez."
					});
				} finally {
					setTranscribing(false);
				}
			};
			rec.start();
			setRecording(true);
		} catch (e) {
			stopStream();
			toast({
				variant: "destructive",
				title: "Micro refusé",
				description: "Autorisez l'accès au microphone dans votre navigateur pour dicter votre annonce."
			});
		}
	}, [
		recording,
		transcribing,
		loading,
		stopStream,
		toast
	]);
	const stopRecording = (0, import_react.useCallback)(() => {
		if (!recording) return;
		setRecording(false);
		try {
			mediaRecorderRef.current?.stop();
		} catch {
			stopStream();
		}
	}, [recording, stopStream]);
	(0, import_react.useEffect)(() => {
		return () => {
			stopStream();
		};
	}, [stopStream]);
	if (primary?.action === "publish_draft" && primary.draftId) {
		const draftId = primary.draftId;
		return /* @__PURE__ */ (0, import_jsx_runtime.jsx)("section", {
			className: "rounded-2xl border border-border bg-card p-5 md:p-6",
			children: /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
				className: "flex flex-col sm:flex-row sm:items-start gap-3 sm:gap-4",
				children: [/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
					className: "shrink-0 self-start flex flex-col items-center",
					children: [/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
						className: "relative",
						children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)(AlmaAnimated, {
							size: 72,
							mood: "attention",
							stage: almaStage,
							showHalo: true
						}), /* @__PURE__ */ (0, import_jsx_runtime.jsx)("div", { className: "absolute -bottom-1 left-1/2 -translate-x-1/2 w-14 h-2.5 bg-foreground/10 rounded-full blur-sm pointer-events-none" })]
					}), /* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", {
						className: "mt-1 text-[10px] font-medium text-muted-foreground",
						children: "Alma"
					})]
				}), /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
					className: "min-w-0 flex-1",
					children: [
						/* @__PURE__ */ (0, import_jsx_runtime.jsx)("h2", {
							className: "text-lg md:text-xl font-heading font-semibold text-foreground leading-tight",
							children: "Votre brouillon est prêt. Il ne manque que la publication."
						}),
						/* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", {
							className: "text-sm text-muted-foreground mt-1",
							children: "Sans publication, les gardiens de votre secteur ne peuvent pas se proposer. Reprenez votre brouillon là où vous l'avez laissé."
						}),
						/* @__PURE__ */ (0, import_jsx_runtime.jsx)("div", {
							className: "mt-4",
							children: /* @__PURE__ */ (0, import_jsx_runtime.jsx)(Button, {
								onClick: () => {
									trackEvent("owner_primary_action_publish_draft_click", { metadata: { draft_id: draftId } });
									navigate(`/sits/create?resume=${draftId}`);
								},
								className: "rounded-xl",
								children: "Reprendre et publier"
							})
						})
					]
				})]
			})
		});
	}
	const showCreateFirstAlma = primary?.action === "create_first_sit";
	if (layout === "star") return /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
		"data-testid": "sit-draft-star",
		children: [
			/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
				className: "flex items-center gap-[8px]",
				children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", {
					"aria-hidden": "true",
					className: "inline-block bg-secondary",
					style: {
						width: "20px",
						height: "2px"
					}
				}), /* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", {
					className: "text-secondary uppercase",
					style: {
						fontSize: "11.5px",
						fontWeight: 700,
						letterSpacing: "0.16em"
					},
					children: "Publier une annonce"
				})]
			}),
			/* @__PURE__ */ (0, import_jsx_runtime.jsx)("h2", {
				className: "font-heading text-foreground mt-[8px] text-[25px] md:text-[30px] font-semibold leading-tight",
				children: "Décrivez votre absence en une phrase."
			}),
			/* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", {
				className: "text-muted-foreground mt-[8px] text-[14px]",
				children: "Alma prépare le brouillon, vous relisez, puis vous publiez."
			}),
			/* @__PURE__ */ (0, import_jsx_runtime.jsx)("label", {
				htmlFor: "sit-draft-prompt",
				className: "block mt-[22px] text-foreground text-[13px] font-semibold",
				children: "Votre absence"
			}),
			/* @__PURE__ */ (0, import_jsx_runtime.jsx)(Textarea, {
				id: "sit-draft-prompt",
				ref: textareaRef,
				value: prompt,
				onChange: (e) => setPrompt(e.target.value),
				placeholder: PLACEHOLDER,
				rows: 3,
				maxLength: 1500,
				disabled: loading || transcribing,
				className: "resize-none mt-[8px] rounded-[14px]"
			}),
			/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
				className: "mt-[14px] flex flex-col md:flex-row md:items-center md:justify-between gap-[14px]",
				children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", {
					className: "text-muted-foreground text-[12.5px] leading-snug md:max-w-[44ch]",
					children: "Dates, ville, animaux, habitudes : plus c'est précis, meilleur est le brouillon."
				}), /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
					className: "grid grid-cols-2 md:flex gap-[8px] md:shrink-0",
					children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)(Button, {
						type: "button",
						variant: recording ? "destructive" : "outline",
						onClick: recording ? stopRecording : startRecording,
						disabled: loading || transcribing,
						className: "rounded-full w-full md:w-auto",
						"aria-label": recording ? "Arrêter la dictée vocale" : "Dicter à la voix",
						"aria-pressed": recording,
						children: transcribing ? /* @__PURE__ */ (0, import_jsx_runtime.jsxs)(import_jsx_runtime.Fragment, { children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)(LoaderCircle, {
							className: "h-4 w-4 mr-2 animate-spin",
							"aria-hidden": "true"
						}), "Transcription…"] }) : recording ? /* @__PURE__ */ (0, import_jsx_runtime.jsxs)(import_jsx_runtime.Fragment, { children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)(Square, {
							className: "h-4 w-4 mr-2",
							"aria-hidden": "true"
						}), "Arrêter"] }) : /* @__PURE__ */ (0, import_jsx_runtime.jsxs)(import_jsx_runtime.Fragment, { children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)(Mic, {
							className: "h-4 w-4 mr-2",
							"aria-hidden": "true"
						}), "Dicter"] })
					}), /* @__PURE__ */ (0, import_jsx_runtime.jsx)(Button, {
						onClick: handleGenerate,
						disabled: loading || transcribing || recording || prompt.trim().length < 10,
						className: "rounded-full w-full md:w-auto",
						children: loading ? /* @__PURE__ */ (0, import_jsx_runtime.jsxs)(import_jsx_runtime.Fragment, { children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)(LoaderCircle, {
							className: "h-4 w-4 mr-2 animate-spin",
							"aria-hidden": "true"
						}), "Alma prépare…"] }) : /* @__PURE__ */ (0, import_jsx_runtime.jsxs)(import_jsx_runtime.Fragment, { children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", {
							className: "md:hidden",
							children: "Générer"
						}), /* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", {
							className: "hidden md:inline",
							children: "Générer mon brouillon"
						})] })
					})]
				})]
			})
		]
	});
	return /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("section", {
		className: secondary ? "rounded-2xl border border-dashed border-border bg-muted/30 p-5 md:p-6" : "rounded-2xl border border-border bg-card p-5 md:p-6",
		children: [
			/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
				className: "flex flex-col sm:flex-row sm:items-start gap-3 sm:gap-4 mb-3",
				children: [/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
					className: "shrink-0 self-start flex flex-col items-center",
					children: [/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
						className: "relative",
						children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)(AlmaAnimated, {
							size: 72,
							mood: almaMood,
							stage: almaStage,
							showHalo: true
						}), /* @__PURE__ */ (0, import_jsx_runtime.jsx)("div", { className: "absolute -bottom-1 left-1/2 -translate-x-1/2 w-14 h-2.5 bg-foreground/10 rounded-full blur-sm pointer-events-none" })]
					}), /* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", {
						className: "mt-1 text-[10px] font-medium text-muted-foreground",
						children: "Alma"
					})]
				}), /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
					className: "min-w-0",
					children: [
						/* @__PURE__ */ (0, import_jsx_runtime.jsx)("h2", {
							className: secondary ? "text-base md:text-lg font-heading font-medium text-foreground leading-tight" : "text-lg md:text-xl font-heading font-semibold text-foreground leading-tight",
							children: secondary ? "Ou décrivez une autre absence, on prépare un nouveau brouillon" : "Décrivez votre absence en une phrase, Alma prépare le brouillon"
						}),
						/* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", {
							className: "text-sm text-muted-foreground mt-1",
							children: "Vous relisez, puis vous publiez."
						}),
						showCreateFirstAlma && /* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", {
							className: "text-sm text-foreground/90 mt-2 leading-relaxed",
							children: "Votre annonce est ce qui déclenche tout : c'est elle qui permet aux gardiens de votre secteur de se proposer."
						})
					]
				})]
			}),
			/* @__PURE__ */ (0, import_jsx_runtime.jsx)(Textarea, {
				ref: textareaRef,
				value: prompt,
				onChange: (e) => setPrompt(e.target.value),
				placeholder: PLACEHOLDER,
				rows: 4,
				maxLength: 1500,
				disabled: loading || transcribing,
				className: "resize-none",
				"aria-label": "Décrivez votre absence en une phrase"
			}),
			/* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", {
				className: "text-xs text-muted-foreground mt-2",
				children: "Ajoutez dates, ville, animaux, préférences. Plus c'est précis, meilleur est le brouillon. Vous pouvez aussi dicter votre absence à la voix."
			}),
			/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
				className: "mt-3 flex flex-wrap items-center justify-between gap-3",
				children: [/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("span", {
					className: "text-xs text-muted-foreground tabular-nums",
					children: [prompt.length, "/1500"]
				}), /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
					className: "flex flex-wrap items-center justify-end gap-2",
					children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)(Button, {
						type: "button",
						variant: recording ? "destructive" : "outline",
						onClick: recording ? stopRecording : startRecording,
						disabled: loading || transcribing,
						className: "rounded-xl",
						"aria-label": recording ? "Arrêter la dictée vocale" : "Dicter à la voix",
						"aria-pressed": recording,
						children: transcribing ? /* @__PURE__ */ (0, import_jsx_runtime.jsxs)(import_jsx_runtime.Fragment, { children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)(LoaderCircle, {
							className: "h-4 w-4 mr-2 animate-spin",
							"aria-hidden": "true"
						}), "Transcription…"] }) : recording ? /* @__PURE__ */ (0, import_jsx_runtime.jsxs)(import_jsx_runtime.Fragment, { children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)(Square, {
							className: "h-4 w-4 mr-2",
							"aria-hidden": "true"
						}), "Arrêter"] }) : /* @__PURE__ */ (0, import_jsx_runtime.jsxs)(import_jsx_runtime.Fragment, { children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)(Mic, {
							className: "h-4 w-4 mr-2",
							"aria-hidden": "true"
						}), "Dicter"] })
					}), /* @__PURE__ */ (0, import_jsx_runtime.jsx)(Button, {
						onClick: handleGenerate,
						disabled: loading || transcribing || recording || prompt.trim().length < 10,
						variant: demoted ? "outline" : "default",
						className: "rounded-xl",
						children: loading ? /* @__PURE__ */ (0, import_jsx_runtime.jsxs)(import_jsx_runtime.Fragment, { children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)(LoaderCircle, {
							className: "h-4 w-4 mr-2 animate-spin",
							"aria-hidden": "true"
						}), "Alma prépare…"] }) : /* @__PURE__ */ (0, import_jsx_runtime.jsxs)(import_jsx_runtime.Fragment, { children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)(Sparkles, {
							className: "h-4 w-4 mr-2",
							"aria-hidden": "true"
						}), "Générer mon brouillon"] })
					})]
				})]
			})
		]
	});
}
//#endregion
export { SitDraftFromPrompt as default };
