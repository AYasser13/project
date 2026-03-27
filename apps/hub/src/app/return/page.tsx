import { Logo } from "@zmall/ui/logo";

export default function ReturnPage() {
  return (
    <div className="flex min-h-screen flex-col items-center justify-center bg-ivory">
      <Logo size="md" />
      <p className="mt-6 text-base text-slate">Returning to the store…</p>
      <div className="mt-4 h-1 w-32 overflow-hidden rounded-full bg-sand">
        <div className="h-full w-1/2 animate-pulse rounded-full bg-copper" />
      </div>
      <p className="mt-8 text-xs text-slate/60">
        If you are not redirected,{" "}
        <a href="/" className="text-copper hover:underline">
          go to Z-Mall
        </a>
        .
      </p>
    </div>
  );
}
