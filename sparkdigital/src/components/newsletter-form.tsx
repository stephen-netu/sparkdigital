import { useMutation } from "@tanstack/react-query";
import { useState } from "react";
import { Button } from "~/components/ui/button";
import { Input } from "~/components/ui/input";

export function NewsletterForm() {
  const [email, setEmail] = useState("");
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
    onSuccess: () => setEmail(""),
  });

  return (
    <form
      className="flex flex-col gap-3 sm:flex-row sm:items-center"
      onSubmit={(e) => {
        e.preventDefault();
        if (!email) return;
        subscribe.mutate({ email });
      }}
    >
      <Input
        type="email"
        placeholder="you@example.com"
        value={email}
        onChange={(e) => setEmail(e.target.value)}
        required
        disabled={subscribe.isPending}
      />
      <Button type="submit" disabled={subscribe.isPending} className="sm:w-auto">
        {subscribe.isPending ? "Subscribing…" : "Subscribe"}
      </Button>
      {subscribe.isSuccess && (
        <p className="text-xs text-green-600 sm:ml-2">Subscribed. Check your inbox.</p>
      )}
      {subscribe.isError && (
        <p className="text-xs text-red-600 sm:ml-2">{subscribe.error?.message}</p>
      )}
    </form>
  );
}
