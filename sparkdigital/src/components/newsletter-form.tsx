import { useMutation } from "@tanstack/react-query";
import { useState } from "react";
import { Button } from "~/components/ui/button";
import { Input } from "~/components/ui/input";
import { Label } from "~/components/ui/label";
import { generateId, useAnnouncer } from "~/lib/accessibility";

export function NewsletterForm() {
  const [email, setEmail] = useState("");
  const { announce, AnnouncerComponent } = useAnnouncer();
  const emailId = generateId("newsletter-email");

  const subscribe = useMutation({
    mutationFn: async (payload: { email: string }) => {
      const res = await fetch("/api/newsletter", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(payload),
      });
      if (!res.ok) {
        const body = await res.json().catch(() => ({}));
        throw new Error(body?.error ?? "Subscription failed");
      }
      return res.json();
    },
    onSuccess: () => {
      setEmail("");
      announce("Successfully subscribed to newsletter. Check your inbox.", "polite");
    },
    onError: (error) => {
      announce(`Newsletter subscription failed: ${error.message}`, "assertive");
    },
  });

  return (
    <>
      <AnnouncerComponent />
      <form
        className="flex flex-col gap-3 sm:flex-row sm:items-center"
        onSubmit={(e) => {
          e.preventDefault();
          if (!email) return;
          subscribe.mutate({ email });
        }}
        aria-label="Newsletter subscription"
        noValidate
      >
        <div className="flex-1">
          <Label htmlFor={emailId} className="sr-only">
            Email address for newsletter
          </Label>
          <Input
            id={emailId}
            type="email"
            placeholder="you@example.com"
            value={email}
            onChange={(e) => setEmail(e.target.value)}
            required
            disabled={subscribe.isPending}
            aria-describedby={subscribe.isError ? `${emailId}-error` : undefined}
            aria-invalid={subscribe.isError ? "true" : "false"}
          />
        </div>
        <Button
          type="submit"
          disabled={subscribe.isPending || !email}
          className="sm:w-auto"
          aria-describedby={
            subscribe.isSuccess
              ? `${emailId}-success`
              : subscribe.isError
                ? `${emailId}-error`
                : undefined
          }
        >
          {subscribe.isPending ? "Subscribing…" : "Subscribe"}
        </Button>
        {subscribe.isSuccess && (
          <p
            id={`${emailId}-success`}
            className="text-xs text-green-600 sm:ml-2"
            role="status"
            aria-live="polite"
          >
            Subscribed. Check your inbox.
          </p>
        )}
        {subscribe.isError && (
          <p
            id={`${emailId}-error`}
            className="text-xs text-red-600 sm:ml-2"
            role="alert"
            aria-live="assertive"
          >
            {subscribe.error?.message}
          </p>
        )}
      </form>
    </>
  );
}
