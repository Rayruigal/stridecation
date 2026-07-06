import Link from "next/link";

// Placeholder until Phase 2 (Auth.js). The Follow CTA routes here; the plan
// specifies Follow "routes to sign-in until Phase 2". Keeps the link honest.
export default function SignInPage() {
  return (
    <div className="flex min-h-screen flex-col items-center justify-center gap-4 p-8 text-center">
      <h1 className="font-serif text-2xl font-semibold text-asphalt">Accounts arrive soon</h1>
      <p className="max-w-xs text-sm leading-relaxed text-muted">
        Following a race — saved to My Races with price, capacity, and deadline alerts — lands in the next phase.
      </p>
      <Link href="/" className="font-data min-h-11 rounded-full bg-pine px-6 py-3 text-sm font-bold uppercase tracking-wide text-white">
        ← Back to Discover
      </Link>
    </div>
  );
}
