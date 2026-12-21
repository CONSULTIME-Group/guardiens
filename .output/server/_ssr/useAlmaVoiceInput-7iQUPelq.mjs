import { i as __toESM } from "../_runtime.mjs";
import { t as require_react } from "../_libs/react.mjs";
import { i as supabase } from "./client-Bv9QVBNY.mjs";
//#region node_modules/.nitro/vite/services/ssr/assets/useAlmaVoiceInput-7iQUPelq.js
var import_react = /* @__PURE__ */ __toESM(require_react());
/**
* Dictée du composeur d'Alma (lot 1).
*
* Le micro démarre sur un geste utilisateur, condition iOS. On enregistre
* avec MediaRecorder puis on transcrit côté serveur (edge function
* `alma-transcribe`, clé gateway côté serveur uniquement). Si Web Speech
* est disponible, on l'utilise en premier : la restitution est immédiate
* et rien ne transite par le réseau applicatif.
*
* Entrée vocale seulement. Aucune synthèse vocale.
*/
function getSpeechRecognition() {
	if (typeof window === "undefined") return null;
	const w = window;
	return w.SpeechRecognition ?? w.webkitSpeechRecognition ?? null;
}
function useAlmaVoiceInput(onText) {
	const [status, setStatus] = (0, import_react.useState)("idle");
	const [error, setError] = (0, import_react.useState)(null);
	const recorderRef = (0, import_react.useRef)(null);
	const recognitionRef = (0, import_react.useRef)(null);
	const chunksRef = (0, import_react.useRef)([]);
	const supported = typeof window !== "undefined" && (getSpeechRecognition() !== null || typeof MediaRecorder !== "undefined" && !!navigator.mediaDevices?.getUserMedia);
	const stop = (0, import_react.useCallback)(() => {
		if (recognitionRef.current) {
			try {
				recognitionRef.current.stop();
			} catch {}
			recognitionRef.current = null;
			setStatus("idle");
			return;
		}
		const rec = recorderRef.current;
		if (rec && rec.state !== "inactive") rec.stop();
	}, []);
	const start = (0, import_react.useCallback)(async () => {
		setError(null);
		const SR = getSpeechRecognition();
		if (SR) try {
			const recognition = new SR();
			recognition.lang = "fr-FR";
			recognition.interimResults = false;
			recognition.maxAlternatives = 1;
			recognition.onresult = (e) => {
				const text = e?.results?.[0]?.[0]?.transcript ?? "";
				if (text) onText(String(text));
			};
			recognition.onerror = () => {
				setError("La dictée reste disponible un peu plus tard.");
				setStatus("idle");
				recognitionRef.current = null;
			};
			recognition.onend = () => {
				setStatus("idle");
				recognitionRef.current = null;
			};
			recognitionRef.current = recognition;
			recognition.start();
			setStatus("recording");
			return;
		} catch {
			recognitionRef.current = null;
		}
		try {
			const stream = await navigator.mediaDevices.getUserMedia({ audio: true });
			chunksRef.current = [];
			const recorder = new MediaRecorder(stream);
			recorderRef.current = recorder;
			recorder.ondataavailable = (e) => {
				if (e.data && e.data.size > 0) chunksRef.current.push(e.data);
			};
			recorder.onstop = async () => {
				stream.getTracks().forEach((t) => t.stop());
				recorderRef.current = null;
				const blob = new Blob(chunksRef.current, { type: recorder.mimeType || "audio/webm" });
				chunksRef.current = [];
				if (blob.size < 2048) {
					setStatus("idle");
					setError("L'enregistrement est très court, reprenez quand vous voulez.");
					return;
				}
				setStatus("transcribing");
				try {
					const form = new FormData();
					form.append("file", blob, "dictee.webm");
					const { data, error: fnError } = await supabase.functions.invoke("alma-transcribe", { body: form });
					if (fnError) {
						let detail = "";
						try {
							const ctx = fnError?.context;
							const payload = typeof ctx?.json === "function" ? await ctx.json() : null;
							if (typeof payload?.error === "string") detail = payload.error.trim();
						} catch {}
						setError(detail || "La dictée reste disponible un peu plus tard.");
						return;
					}
					const text = typeof data?.text === "string" ? data.text.trim() : "";
					if (text) onText(text);
					else if (typeof data?.error === "string" && data.error.trim()) setError(data.error.trim());
					else setError("La dictée reste disponible un peu plus tard.");
				} catch {
					setError("La dictée reste disponible un peu plus tard.");
				} finally {
					setStatus("idle");
				}
			};
			recorder.start();
			setStatus("recording");
		} catch {
			setStatus("idle");
			setError("L'accès au micro reste à autoriser dans votre navigateur.");
		}
	}, [onText]);
	return {
		status,
		error,
		supported,
		start,
		stop,
		toggle: (0, import_react.useCallback)(() => {
			if (status === "recording") stop();
			else if (status === "idle") start();
		}, [
			status,
			start,
			stop
		])
	};
}
//#endregion
export { useAlmaVoiceInput as t };
