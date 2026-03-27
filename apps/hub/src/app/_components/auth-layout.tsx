import Link from "next/link";

import { Logo } from "@zmall/ui/logo";

export function AuthLayout(props: {
  children: React.ReactNode;
  heading: string;
  subheading: string;
}) {
  return (
    <div className="grid min-h-screen lg:grid-cols-2">
      {/* Left editorial panel */}
      <div className="hidden flex-col justify-between bg-navy p-12 text-secondary-foreground lg:flex">
        <Link href="/">
          <Logo size="md" className="text-beige" />
        </Link>

        <div className="flex flex-col gap-6">
          <h1 className="font-display text-4xl font-bold leading-tight text-white">
            Fashion that fits,
            <br />
            scored with confidence.
          </h1>
          <p className="max-w-md text-base leading-relaxed text-beige/80">
            Z-Mall helps shoppers find their perfect fit and helps stores reduce
            returns through data-driven scoring.
          </p>
        </div>

        <p className="text-sm text-beige/50">
          &copy; {new Date().getFullYear()} Z-Mall
        </p>
      </div>

      {/* Right form panel */}
      <div className="flex flex-col items-center justify-center bg-ivory px-6 py-12">
        <div className="w-full max-w-md">
          <div className="mb-8 lg:hidden">
            <Link href="/">
              <Logo size="md" />
            </Link>
          </div>

          <h2 className="font-display text-2xl font-bold text-navy">
            {props.heading}
          </h2>
          <p className="mt-2 text-sm text-slate">{props.subheading}</p>

          <div className="mt-8">{props.children}</div>
        </div>
      </div>
    </div>
  );
}
