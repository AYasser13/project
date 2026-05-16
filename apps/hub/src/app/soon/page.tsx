import { Logo } from "@zmall/ui/logo";

export default function Soon() {
  return (
    <div className="flex min-h-screen flex-col gap-3 items-center justify-center bg-ivory">
      <Logo size="lg" />
      <p className="mt-6 text-base text-slate">Coming Soon!!</p>
      
        <a href="/" className="text-copper hover:underline">
            go to Z-Mall.
        </a>
    </div>
  );
}