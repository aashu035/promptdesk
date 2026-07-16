"use client";

import { useState } from "react";
import Link from "next/link";
import { signUp } from "@/app/actions/auth";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";

export default function SignUpPage() {
  const [error, setError] = useState<string | null>(null);
  const [loading, setLoading] = useState(false);

  async function handleSubmit(formData: FormData) {
    setLoading(true);
    setError(null);

    const password = formData.get("password") as string;
    const confirmPassword = formData.get("confirmPassword") as string;

    if (password !== confirmPassword) {
      setError("Passwords don't match");
      setLoading(false);
      return;
    }

    const result = await signUp(formData);
    if (result?.error) {
      setError(result.error);
      setLoading(false);
    }
  }

  return (
    <div className="flex min-h-screen items-center justify-center bg-[var(--background)]">
      <div className="w-full max-w-sm animate-fade-in">
        {/* Logo */}
        <div className="mb-8 text-center">
          <div className="mx-auto mb-4 flex h-12 w-12 items-center justify-center rounded-[var(--radius-lg)] bg-gradient-to-br from-[var(--brand-500)] to-[var(--brand-700)] shadow-[var(--shadow-glow)]">
            <svg className="h-6 w-6 text-white" fill="none" viewBox="0 0 24 24" strokeWidth={2} stroke="currentColor">
              <path strokeLinecap="round" strokeLinejoin="round" d="M9.75 3.104v5.714a2.25 2.25 0 0 1-.659 1.591L5 14.5M9.75 3.104c-.251.023-.501.05-.75.082m.75-.082a24.301 24.301 0 0 1 4.5 0m0 0v5.714c0 .597.237 1.17.659 1.591L19.8 15.3M14.25 3.104c.251.023.501.05.75.082M19.8 15.3l-1.57.393A9.065 9.065 0 0 1 12 15a9.065 9.065 0 0 0-6.23.693L5 14.5m14.8.8 1.402 1.402c1.232 1.232.65 3.318-1.067 3.611A48.309 48.309 0 0 1 12 21c-2.773 0-5.491-.235-8.135-.687-1.718-.293-2.3-2.379-1.067-3.61L5 14.5" />
            </svg>
          </div>
          <h1 className="text-xl font-bold text-[var(--foreground)]">
            Create your account
          </h1>
          <p className="mt-1 text-sm text-[var(--foreground-muted)]">
            Start versioning and testing your prompts
          </p>
        </div>

        {/* Form */}
        <form action={handleSubmit} className="space-y-4">
          <Input
            name="name"
            type="text"
            label="Full name"
            placeholder="Harsh Sharma"
            required
            autoComplete="name"
          />
          <Input
            name="email"
            type="email"
            label="Email"
            placeholder="you@company.com"
            required
            autoComplete="email"
          />
          <Input
            name="password"
            type="password"
            label="Password"
            placeholder="Min. 6 characters"
            required
            autoComplete="new-password"
            minLength={6}
          />
          <Input
            name="confirmPassword"
            type="password"
            label="Confirm password"
            placeholder="••••••••"
            required
            autoComplete="new-password"
          />

          {error && (
            <div className="rounded-[var(--radius-md)] bg-[var(--error-bg)] p-3 text-sm text-[var(--error)]">
              {error}
            </div>
          )}

          <Button type="submit" className="w-full" loading={loading}>
            Create account
          </Button>
        </form>

        <p className="mt-6 text-center text-sm text-[var(--foreground-muted)]">
          Already have an account?{" "}
          <Link
            href="/login"
            className="font-medium text-[var(--brand-500)] hover:text-[var(--brand-600)] transition-colors"
          >
            Sign in
          </Link>
        </p>
      </div>
    </div>
  );
}
