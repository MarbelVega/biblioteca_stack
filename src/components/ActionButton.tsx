"use client";
import { useState, useTransition } from "react";
import { useRouter } from "next/navigation";

type Props = {
  url: string; method?: string; body?: unknown; label: string; doneLabel?: string;
  confirmMsg?: string; variant?: "ghost" | "danger"; small?: boolean;
};

/** Botón que llama a la API y refresca la página. Muestra el error devuelto por la API. */
export default function ActionButton({ url, method = "POST", body, label, doneLabel, confirmMsg, variant, small }: Props) {
  const router = useRouter();
  const [pending, start] = useTransition();
  const [busy, setBusy] = useState(false);
  const [state, setState] = useState<{ done?: boolean; error?: string }>({});

  async function run() {
    if (confirmMsg && !window.confirm(confirmMsg)) return;
    setBusy(true); setState({});
    try {
      const r = await fetch(url, {
        method, headers: { "Content-Type": "application/json" },
        body: body === undefined ? undefined : JSON.stringify(body),
      });
      if (!r.ok) {
        const j = await r.json().catch(() => ({}));
        setState({ error: j.error ?? `Error ${r.status}` });
        return;
      }
      setState({ done: true });
      start(() => router.refresh());
    } catch {
      setState({ error: "Sin conexión con el servidor" });
    } finally { setBusy(false); }
  }

  if (state.done && doneLabel) return <span className="okmsg">{doneLabel}</span>;
  return (
    <span>
      <button className={`${variant ?? ""} ${small ? "small" : ""}`} onClick={run} disabled={busy || pending}>
        {busy ? "Procesando…" : label}
      </button>
      {state.error && <div className="err" role="alert">{state.error}</div>}
    </span>
  );
}
