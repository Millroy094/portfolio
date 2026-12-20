import { LogIn } from "lucide-react";
import Image from "next/image";

export const dynamic = "force-dynamic";

export default async function LoginPage({
  searchParams,
}: {
  searchParams: Promise<{ error?: string }>;
}) {
  const { error } = await searchParams;

  return (
    <main
      id="main-content"
      className="flex min-h-screen flex-col items-center justify-center gap-6 bg-black px-4 text-white"
    >
      <div className="flex w-full max-w-sm flex-col items-center gap-6 rounded-2xl border border-neutral-800/60 bg-neutral-900/40 px-8 py-10 text-center shadow-xl">
        <Image src="/logo.svg" alt="Logo" width={64} height={64} priority />

        <div>
          <h1 className="text-xl font-semibold text-neutral-100">Admin Sign In</h1>
          <p className="mt-1 text-sm text-neutral-400">
            Sign in with SSO to manage your portfolio content.
          </p>
        </div>

        <div className="flex w-full flex-col items-center gap-4">
          {error && (
            <p
              role="alert"
              className="rounded-lg border border-red-900/40 bg-red-950/30 px-3 py-2 text-sm text-red-300"
            >
              {error}
            </p>
          )}
          {/* Plain navigation: the route handler starts the OAuth redirect. */}
          <a
            href="/auth/login"
            className="flex w-full items-center justify-center gap-2 rounded-lg bg-neutral-100 px-4 py-2.5 text-sm font-semibold text-black transition-colors hover:bg-neutral-200"
          >
            <LogIn className="h-4 w-4" />
            Sign in with SSO
          </a>
        </div>
      </div>
    </main>
  );
}
