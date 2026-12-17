"use client";

import { useState, useTransition } from "react";
import { Button } from "@/components/ui/button";
import { resubscribeWithToken, unsubscribeWithToken } from "@/lib/mailer/public-actions";

type State = "subscribed" | "unsubscribed" | "blocked";

/** The unsubscribe page's buttons. Nothing changes until one is pressed. */
export function UnsubscribeControls({
  token,
  email,
  sender,
  initial,
}: {
  token: string;
  email: string;
  sender: string;
  initial: State;
}) {
  const [state, setState] = useState<State>(initial);
  const [error, setError] = useState(false);
  const [pending, start] = useTransition();

  function act(fn: (t: string) => Promise<{ ok: boolean }>, next: State) {
    setError(false);
    start(async () => {
      try {
        const r = await fn(token);
        if (r.ok) setState(next);
        else setError(true);
      } catch {
        setError(true);
      }
    });
  }

  const address = <strong className="font-semibold text-ink">{email}</strong>;

  return (
    <div className="mt-6 space-y-5">
      {state === "subscribed" && (
        <>
          <div className="space-y-2">
            <h1 className="text-2xl font-extrabold tracking-tight">Unsubscribe?</h1>
            <p className="text-sm leading-relaxed text-muted">
              {address} will stop getting emails about {sender} for businesses. Emails about an order you placed
              aren&apos;t affected.
            </p>
          </div>
          <Button className="w-full" disabled={pending} onClick={() => act(unsubscribeWithToken, "unsubscribed")}>
            {pending ? "Unsubscribing..." : "Unsubscribe"}
          </Button>
        </>
      )}
      {state === "unsubscribed" && (
        <>
          <div className="space-y-2" role="status">
            <h1 className="text-2xl font-extrabold tracking-tight">You&apos;re unsubscribed.</h1>
            <p className="text-sm leading-relaxed text-muted">
              We won&apos;t send these emails to {address} again. Sorry for the bother.
            </p>
          </div>
          <Button
            variant="outline"
            className="w-full"
            disabled={pending}
            onClick={() => act(resubscribeWithToken, "subscribed")}
          >
            {pending ? "One moment..." : "Unsubscribed by mistake? Undo"}
          </Button>
        </>
      )}
      {state === "blocked" && (
        <div className="space-y-2" role="status">
          <h1 className="text-2xl font-extrabold tracking-tight">You won&apos;t get these emails.</h1>
          <p className="text-sm leading-relaxed text-muted">{address} is already off our list.</p>
        </div>
      )}
      {error && (
        <p className="text-sm text-danger" role="alert">
          That didn&apos;t work. Please try again in a moment.
        </p>
      )}
    </div>
  );
}
