"use client";

import Vapi from "@vapi-ai/web";
import { Loader2, Mic, MicOff, PhoneOff } from "lucide-react";
import { useCallback, useEffect, useRef, useState, type FormEvent, type ReactNode } from "react";

type Step = "loading" | "email" | "code" | "ready" | "connecting" | "call" | "saving" | "done" | "already";

interface StartPayload {
  screenId: string;
  publicKey: string;
  assistantId: string;
  overrides: { variableValues: Record<string, string>; metadata: Record<string, string>; maxDurationSeconds: number };
}

const TOKEN_KEY = "voice-screen-token";
const COMPANY = process.env.NEXT_PUBLIC_COMPANY_NAME || "Our team";
const HIRING_EMAIL = process.env.NEXT_PUBLIC_HIRING_EMAIL || "";
const INTERVIEWER = process.env.NEXT_PUBLIC_INTERVIEWER_NAME || "Jamie";
const LIMIT_SECONDS = 600;

async function api<T>(path: string, init: { method?: string; body?: unknown; token?: string | null } = {}) {
  const res = await fetch(path, {
    method: init.method ?? (init.body ? "POST" : "GET"),
    headers: {
      "content-type": "application/json",
      ...(init.token ? { "x-screen-session": init.token } : {}),
    },
    body: init.body ? JSON.stringify(init.body) : undefined,
    cache: "no-store",
  });
  const data = (await res.json().catch(() => ({}))) as T & { error?: string; message?: string };
  return { ok: res.ok, status: res.status, data };
}

function clock(seconds: number) {
  const s = Math.max(0, Math.floor(seconds));
  return `${Math.floor(s / 60)}:${String(s % 60).padStart(2, "0")}`;
}

function CompanyMark() {
  return (
    <span className="inline-flex size-7 items-center justify-center rounded-lg bg-primary text-primary-foreground" aria-hidden="true">
      <Mic className="size-4" />
    </span>
  );
}

function PrimaryButton(props: { children: ReactNode; disabled?: boolean; busy?: boolean; type?: "submit" | "button"; onClick?: () => void }) {
  return (
    <button
      type={props.type ?? "submit"}
      onClick={props.onClick}
      disabled={props.disabled || props.busy}
      className="inline-flex h-11 items-center justify-center gap-2 rounded-lg bg-primary px-5 text-[15px] font-semibold text-primary-foreground transition-opacity hover:opacity-90 disabled:opacity-45"
    >
      {props.busy ? <Loader2 className="size-4 animate-spin" aria-hidden="true" /> : null}
      {props.children}
    </button>
  );
}

function TextLink(props: { children: ReactNode; onClick: () => void }) {
  return (
    <button type="button" onClick={props.onClick} className="text-[14px] font-medium text-primary underline-offset-4 hover:underline">
      {props.children}
    </button>
  );
}

export function VoiceScreen() {
  const [step, setStep] = useState<Step>("loading");
  const [email, setEmail] = useState("");
  const [code, setCode] = useState("");
  const [token, setToken] = useState<string | null>(null);
  const [name, setName] = useState("");
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [consent, setConsent] = useState(false);
  const [micReady, setMicReady] = useState(false);
  const [micLevel, setMicLevel] = useState(0);
  const [elapsed, setElapsed] = useState(0);
  const [agentTalking, setAgentTalking] = useState(false);
  const [muted, setMuted] = useState(false);
  const [embedded, setEmbedded] = useState(false);

  const vapiRef = useRef<Vapi | null>(null);
  const screenIdRef = useRef<string | null>(null);
  const startedAtRef = useRef<number>(0);
  const micStreamRef = useRef<MediaStream | null>(null);
  const finishingRef = useRef(false);
  const linesRef = useRef<{ role: "user" | "assistant"; text: string; t: number }[]>([]);
  const recorderRef = useRef<MediaRecorder | null>(null);
  const chunksRef = useRef<Blob[]>([]);
  const recStreamRef = useRef<MediaStream | null>(null);
  const audioBlockedRef = useRef(false);

  const signOut = useCallback(() => {
    sessionStorage.removeItem(TOKEN_KEY);
    setToken(null);
    setStep("email");
  }, []);

  // Restore a signed-in session after a reload.
  useEffect(() => {
    setEmbedded(window.self !== window.top);
    const saved = sessionStorage.getItem(TOKEN_KEY);
    if (!saved) {
      setStep("email");
      return;
    }
    void (async () => {
      const res = await api<{ name: string; screen: { status: string } | null }>("/api/screen/me", { token: saved });
      if (!res.ok) {
        sessionStorage.removeItem(TOKEN_KEY);
        setStep("email");
        return;
      }
      setToken(saved);
      setName(res.data.name);
      const status = res.data.screen?.status;
      setStep(status && status !== "started" ? "already" : "ready");
    })();
  }, []);

  // Call timer.
  useEffect(() => {
    if (step !== "call") return;
    const t = window.setInterval(() => setElapsed((Date.now() - startedAtRef.current) / 1000), 250);
    return () => window.clearInterval(t);
  }, [step]);

  const stopMicPreview = useCallback(() => {
    micStreamRef.current?.getTracks().forEach((t) => t.stop());
    micStreamRef.current = null;
  }, []);

  useEffect(() => () => stopMicPreview(), [stopMicPreview]);

  async function requestCode(event?: FormEvent) {
    event?.preventDefault();
    setBusy(true);
    setError(null);
    const res = await api("/api/screen/request-code", { body: { email } });
    setBusy(false);
    if (!res.ok) {
      setError(res.data.message ?? "Something went wrong. Please try again.");
      return;
    }
    setCode("");
    setStep("code");
  }

  async function verify(event: FormEvent) {
    event.preventDefault();
    setBusy(true);
    setError(null);
    const res = await api<{ token: string; name: string }>("/api/screen/verify-code", { body: { email, code } });
    setBusy(false);
    if (!res.ok) {
      setError(res.data.message ?? "That code did not work.");
      return;
    }
    sessionStorage.setItem(TOKEN_KEY, res.data.token);
    setToken(res.data.token);
    setName(res.data.name);
    const me = await api<{ screen: { status: string } | null }>("/api/screen/me", { token: res.data.token });
    const status = me.data.screen?.status;
    setStep(status && status !== "started" ? "already" : "ready");
  }

  async function checkMic() {
    setError(null);
    try {
      const stream = await navigator.mediaDevices.getUserMedia({ audio: true });
      micStreamRef.current = stream;
      setMicReady(true);
      const ctx = new AudioContext();
      const analyser = ctx.createAnalyser();
      ctx.createMediaStreamSource(stream).connect(analyser);
      const data = new Uint8Array(analyser.fftSize);
      const tick = () => {
        if (!micStreamRef.current) {
          void ctx.close();
          return;
        }
        analyser.getByteTimeDomainData(data);
        let peak = 0;
        for (const v of data) peak = Math.max(peak, Math.abs(v - 128));
        setMicLevel(Math.min(1, peak / 64));
        requestAnimationFrame(tick);
      };
      tick();
    } catch {
      setError(
        embedded
          ? "Your browser blocked the microphone inside this frame. Open the page in its own tab and try again."
          : "We couldn't use your microphone. Allow microphone access in your browser settings and try again.",
      );
    }
  }

  const startRecording = useCallback(async () => {
    try {
      const stream = await navigator.mediaDevices.getUserMedia({ audio: { echoCancellation: true, noiseSuppression: true } });
      recStreamRef.current = stream;
      const type = ["audio/webm;codecs=opus", "audio/webm", "audio/mp4"].find((t) => MediaRecorder.isTypeSupported(t));
      const recorder = new MediaRecorder(stream, { ...(type ? { mimeType: type } : {}), audioBitsPerSecond: 24000 });
      chunksRef.current = [];
      recorder.ondataavailable = (e) => {
        if (e.data.size > 0) chunksRef.current.push(e.data);
      };
      recorder.start(1000);
      recorderRef.current = recorder;
    } catch (e) {
      console.warn("recording unavailable", e);
    }
  }, []);

  const stopRecording = useCallback(async (): Promise<Blob | null> => {
    const recorder = recorderRef.current;
    recorderRef.current = null;
    const done = new Promise<void>((resolve) => {
      if (!recorder || recorder.state === "inactive") return resolve();
      recorder.onstop = () => resolve();
      recorder.stop();
    });
    await Promise.race([done, new Promise((r) => setTimeout(r, 3000))]);
    recStreamRef.current?.getTracks().forEach((t) => t.stop());
    recStreamRef.current = null;
    if (!chunksRef.current.length) return null;
    return new Blob(chunksRef.current, { type: recorder?.mimeType || "audio/webm" });
  }, []);

  const finish = useCallback(async () => {
    if (finishingRef.current) return;
    finishingRef.current = true;
    const blocked = audioBlockedRef.current;
    setStep(blocked ? "ready" : "saving");
    if (blocked) {
      setBusy(false);
      setMicReady(false);
      setError(`Your browser didn't play ${INTERVIEWER}'s voice. This attempt doesn't count. Test your microphone and press Start again.`);
    }
    const audio = await stopRecording();
    const screenId = screenIdRef.current;
    if (screenId && token) {
      const form = new FormData();
      form.set("screenId", screenId);
      form.set("transcript", JSON.stringify(linesRef.current));
      form.set("durationSeconds", String(Math.round((Date.now() - startedAtRef.current) / 1000)));
      if (audio && !blocked) form.set("audio", audio, "recording");
      try {
        await fetch("/api/screen/finish", { method: "POST", headers: { "x-screen-session": token }, body: form });
      } catch (e) {
        console.warn("finish upload failed", e);
      }
    }
    if (!blocked) setStep("done");
  }, [token, stopRecording]);

  async function startCall() {
    if (!token) return;
    setBusy(true);
    setError(null);
    const res = await api<StartPayload>("/api/screen/start", { method: "POST", body: {}, token });
    if (!res.ok) {
      setBusy(false);
      if (res.status === 409) setStep("already");
      else setError(res.data.message ?? "We couldn't start the call. Please try again.");
      return;
    }
    stopMicPreview();
    finishingRef.current = false;
    audioBlockedRef.current = false;
    linesRef.current = [];
    const { screenId, publicKey, assistantId, overrides } = res.data;
    screenIdRef.current = screenId;
    const vapi = new Vapi(publicKey);
    vapiRef.current = vapi;
    vapi.on("call-start", () => {
      startedAtRef.current = Date.now();
      setElapsed(0);
      setBusy(false);
      setStep("call");
      void startRecording();
    });
    vapi.on("message", (m: { type?: string; transcriptType?: string; role?: string; transcript?: string }) => {
      if (m?.type === "transcript" && m.transcriptType === "final" && m.transcript?.trim()) {
        linesRef.current.push({
          role: m.role === "user" ? "user" : "assistant",
          text: m.transcript.trim(),
          t: (Date.now() - startedAtRef.current) / 1000,
        });
      }
    });
    vapi.on("speech-start", () => setAgentTalking(true));
    vapi.on("speech-end", () => setAgentTalking(false));
    vapi.on("call-end", () => void finish());
    vapi.on("error", (e: { type?: string } | undefined) => {
      console.warn("voice call error", e);
      if (e?.type === "audio-start-failed") {
        audioBlockedRef.current = true;
        void vapi.stop();
      }
    });
    setStep("connecting");
    try {
      const call = await vapi.start(assistantId, overrides);
      if (!call?.id) throw new Error("no call");
      await api("/api/screen/attach", { body: { screenId, callId: call.id }, token });
    } catch {
      setBusy(false);
      setStep("ready");
      setError("The call could not connect. Check your microphone and network, then try again.");
    }
  }

  function toggleMute() {
    const vapi = vapiRef.current;
    if (!vapi) return;
    const next = !vapi.isMuted();
    vapi.setMuted(next);
    setMuted(next);
  }

  function endCall() {
    if (!window.confirm("End the conversation now? You won't be able to start it again.")) return;
    void vapiRef.current?.stop();
  }

  const remaining = LIMIT_SECONDS - elapsed;

  return (
    <div className="min-h-dvh bg-background text-foreground">
      <div className="mx-auto flex min-h-dvh w-full max-w-[600px] flex-col px-6 py-8 sm:py-12">
        <header className="flex items-center gap-3">
          <CompanyMark />
          <span className="text-[15px] font-semibold">{COMPANY} Hiring</span>
          {token && (step === "ready" || step === "already") ? (
            <span className="ml-auto">
              <TextLink onClick={signOut}>Sign out</TextLink>
            </span>
          ) : null}
        </header>

        <main className="flex flex-1 flex-col justify-center py-10">
          {step === "loading" ? <Loader2 className="size-5 animate-spin text-muted-foreground" aria-label="Loading" /> : null}

          {step === "email" ? (
            <form onSubmit={requestCode} className="flex flex-col gap-6">
              <div>
                <h1 className="text-[30px] font-semibold leading-tight tracking-tight">Voice screen</h1>
                <p className="mt-3 text-[16px] leading-relaxed text-muted-foreground">
                  A 10-minute conversation in English with {INTERVIEWER}, our AI interviewer. Sign in with the email address on the
                  resume you sent us, and we&apos;ll email you a code.
                </p>
              </div>
              <label className="flex flex-col gap-2">
                <span className="text-[14px] font-medium">Email</span>
                <input
                  type="email"
                  autoComplete="email"
                  required
                  value={email}
                  onChange={(e) => setEmail(e.target.value)}
                  className="h-11 rounded-lg border border-input bg-surface px-3 text-[16px] outline-none focus:border-ring-subtle"
                  placeholder="you@example.com"
                />
              </label>
              {error ? <p className="text-[14px] text-destructive">{error}</p> : null}
              <div>
                <PrimaryButton busy={busy} disabled={!email}>
                  Email me a code
                </PrimaryButton>
              </div>
            </form>
          ) : null}

          {step === "code" ? (
            <form onSubmit={verify} className="flex flex-col gap-6">
              <div>
                <h1 className="text-[30px] font-semibold leading-tight tracking-tight">Check your email</h1>
                <p className="mt-3 text-[16px] leading-relaxed text-muted-foreground">
                  We sent a 6-digit code to <span className="font-medium text-foreground">{email}</span>. It expires in 10
                  minutes.
                </p>
              </div>
              <label className="flex flex-col gap-2">
                <span className="text-[14px] font-medium">Code</span>
                <input
                  inputMode="numeric"
                  autoComplete="one-time-code"
                  maxLength={6}
                  required
                  value={code}
                  onChange={(e) => setCode(e.target.value.replace(/\D/g, ""))}
                  className="h-12 w-44 rounded-lg border border-input bg-surface px-3 font-mono text-[22px] tracking-[0.35em] outline-none focus:border-ring-subtle"
                />
              </label>
              {error ? <p className="text-[14px] text-destructive">{error}</p> : null}
              <div className="flex flex-wrap items-center gap-5">
                <PrimaryButton busy={busy} disabled={code.length !== 6}>
                  Continue
                </PrimaryButton>
                <TextLink onClick={() => void requestCode()}>Send a new code</TextLink>
                <TextLink
                  onClick={() => {
                    setError(null);
                    setStep("email");
                  }}
                >
                  Use another email
                </TextLink>
              </div>
            </form>
          ) : null}

          {step === "ready" ? (
            <div className="flex flex-col gap-7">
              <div>
                <h1 className="text-[30px] font-semibold leading-tight tracking-tight">
                  {name ? `Hi ${name.split(/\s+/)[0]}, ready when you are` : "Ready when you are"}
                </h1>
                <p className="mt-3 text-[16px] leading-relaxed text-muted-foreground">
                  {INTERVIEWER} will ask about your background, how you work with coding agents, one technical question and one
                  quick scenario. Answer the way you would in a real conversation.
                </p>
              </div>
              <ul className="flex flex-col gap-3 border-y border-border py-5 text-[15px] leading-relaxed">
                <li>
                  <span className="font-semibold">10 minutes at most.</span> The call ends on its own when time is up.
                </li>
                <li>
                  <span className="font-semibold">One attempt.</span> If your connection drops in the first minute, you can
                  start again.
                </li>
                <li>
                  <span className="font-semibold">Find a quiet place.</span> Headphones help. Please answer on your own,
                  without notes or help from others.
                </li>
              </ul>

              <div className="flex flex-col gap-3">
                <span className="text-[14px] font-medium">Microphone</span>
                {micReady ? (
                  <div className="flex items-center gap-3">
                    <Mic className="size-4 text-primary" aria-hidden="true" />
                    <div className="h-2 w-48 overflow-hidden rounded-full bg-secondary">
                      <div className="h-full rounded-full bg-primary transition-[width] duration-75" style={{ width: `${Math.round(micLevel * 100)}%` }} />
                    </div>
                    <span className="text-[13px] text-muted-foreground">Say something; the bar should move.</span>
                  </div>
                ) : (
                  <div>
                    <button
                      type="button"
                      onClick={() => void checkMic()}
                      className="inline-flex h-10 items-center gap-2 rounded-lg border border-border px-4 text-[14px] font-medium hover:bg-[var(--hover-overlay)]"
                    >
                      <Mic className="size-4" aria-hidden="true" /> Test my microphone
                    </button>
                  </div>
                )}
                {embedded && !micReady ? (
                  <p className="text-[13px] text-muted-foreground">
                    If the microphone is blocked here,{" "}
                    <a href={typeof window === "undefined" ? "/" : window.location.href} target="_blank" rel="noreferrer" className="font-medium text-primary underline-offset-4 hover:underline">
                      open this page in a new tab
                    </a>
                    .
                  </p>
                ) : null}
              </div>

              <label className="flex items-start gap-3 text-[14px] leading-relaxed">
                <input type="checkbox" checked={consent} onChange={(e) => setConsent(e.target.checked)} className="mt-1 size-4 accent-[var(--primary)]" />
                <span>
                  I agree that this conversation is recorded, transcribed and assessed with AI, and shared with the {COMPANY}
                  hiring team to evaluate my application.
                </span>
              </label>

              {error ? <p className="text-[14px] text-destructive">{error}</p> : null}
              <div>
                <PrimaryButton type="button" busy={busy} disabled={!consent || !micReady} onClick={() => void startCall()}>
                  Start the conversation
                </PrimaryButton>
              </div>
            </div>
          ) : null}

          {step === "connecting" ? (
            <div className="flex items-center gap-3 text-[16px] text-muted-foreground">
              <Loader2 className="size-5 animate-spin" aria-hidden="true" /> Connecting you to {INTERVIEWER}…
            </div>
          ) : null}

          {step === "call" ? (
            <div className="flex flex-col gap-10">
              <div>
                <p className="text-[14px] font-medium text-muted-foreground">In conversation with {INTERVIEWER}</p>
                <p className="mt-2 font-mono text-[56px] font-semibold leading-none tracking-tight">{clock(elapsed)}</p>
                <p className="mt-3 text-[14px] text-muted-foreground">
                  {remaining > 60 ? `${Math.ceil(remaining / 60)} minutes left` : `${clock(remaining)} left`}
                </p>
              </div>
              <div className="flex items-center gap-3 text-[16px]">
                <span
                  className={`inline-block size-3 rounded-full ${agentTalking ? "animate-pulse bg-primary" : "bg-[var(--brand-secondary)] ring-1 ring-border"}`}
                  aria-hidden="true"
                />
                {agentTalking ? `${INTERVIEWER} is speaking` : muted ? "You are muted" : `Your turn, ${INTERVIEWER} is listening`}
              </div>
              <div className="flex flex-wrap gap-3">
                <button
                  type="button"
                  onClick={toggleMute}
                  className="inline-flex h-11 items-center gap-2 rounded-lg border border-border px-4 text-[15px] font-medium hover:bg-[var(--hover-overlay)]"
                >
                  {muted ? <MicOff className="size-4" aria-hidden="true" /> : <Mic className="size-4" aria-hidden="true" />}
                  {muted ? "Unmute" : "Mute"}
                </button>
                <button
                  type="button"
                  onClick={endCall}
                  className="inline-flex h-11 items-center gap-2 rounded-lg bg-destructive px-4 text-[15px] font-semibold text-destructive-foreground hover:opacity-90"
                >
                  <PhoneOff className="size-4" aria-hidden="true" /> End
                </button>
              </div>
            </div>
          ) : null}

          {step === "saving" ? (
            <div className="flex items-center gap-3 text-[16px] text-muted-foreground">
              <Loader2 className="size-5 animate-spin" aria-hidden="true" /> Saving your conversation. Please keep this page open…
            </div>
          ) : null}

          {step === "done" || step === "already" ? (
            <div className="flex flex-col gap-4">
              <h1 className="text-[30px] font-semibold leading-tight tracking-tight">Thank you</h1>
              <p className="text-[16px] leading-relaxed text-muted-foreground">
                {step === "done"
                  ? "That's the end of the voice screen. The hiring team will review it and reply by email."
                  : "You've already completed the voice screen. The hiring team will reply by email."}
              </p>
            </div>
          ) : null}
        </main>

        {HIRING_EMAIL ? (
          <footer className="text-[13px] text-tertiary-foreground">
            Questions? Email <a className="underline-offset-4 hover:underline" href={`mailto:${HIRING_EMAIL}`}>{HIRING_EMAIL}</a>
          </footer>
        ) : null}
      </div>
    </div>
  );
}
