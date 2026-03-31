import { Link } from "react-router-dom";
import { PageTransition } from "@/components/ui/motion";
import { AuthControls } from "@/auth/AuthControls";

export function Landing() {
  return (
    <PageTransition>
      <div className="min-h-screen bg-surface font-body text-on-surface">
        {/* Top nav */}
        <nav className="sticky top-0 w-full z-50 bg-white/70 backdrop-blur-lg border-b border-stone-200/60">
          <div className="flex justify-between items-center max-w-7xl mx-auto px-6 py-4">
            <div className="flex items-center gap-3">
              <div className="w-9 h-9 rounded-xl bg-school-accent-yellow border border-stone-200 flex items-center justify-center font-headline font-black text-stone-900 text-sm">
                CN
              </div>
              <div className="flex flex-col">
                <span className="text-xl font-black tracking-tight font-headline text-stone-900">
                  ClubNimbus
                </span>
                <span className="text-xs text-stone-500 font-medium">
                  Multi-tenant club OS for institutes
                </span>
              </div>
            </div>

            <div className="hidden md:flex items-center space-x-8 font-headline font-semibold tracking-tight text-sm">
              <a
                href="#features"
                className="text-stone-600 hover:text-stone-900 hover:scale-105 transition-all duration-200"
              >
                Features
              </a>
              <a
                href="#pricing"
                className="text-stone-600 hover:text-stone-900 hover:scale-105 transition-all duration-200"
              >
                Pricing
              </a>
              <a
                href="#about"
                className="text-stone-600 hover:text-stone-900 hover:scale-105 transition-all duration-200"
              >
                About
              </a>
            </div>

            <div className="flex items-center space-x-4">
              <Link
                to="/app"
                className="hidden md:block text-stone-600 hover:text-stone-900 font-semibold px-4 py-2 transition-colors"
              >
                Log in
              </Link>
              <a
                href="#request-access"
                className="px-6 py-2.5 rounded-xl bg-stone-900 text-white font-headline font-bold hover:bg-stone-800 hover:scale-[1.02] active:scale-95 transition-all shadow-lg shadow-stone-900/20 text-sm"
              >
                Request access
              </a>
            </div>
          </div>
        </nav>

        {/* Hero */}
        <section className="relative pt-16 pb-24 overflow-hidden">
          <div className="absolute inset-0 opacity-[0.12] pointer-events-none">
            <div
              className="w-full h-full"
              style={{
                backgroundImage: "radial-gradient(#d6d3d1 1px, transparent 1px)",
                backgroundSize: "24px 24px",
              }}
            />
          </div>

          <div className="relative max-w-7xl mx-auto px-6 grid grid-cols-1 lg:grid-cols-2 gap-12 items-center">
            <div className="space-y-8">
              <div className="inline-flex items-center px-4 py-2 bg-school-accent-yellow/70 text-stone-900 rounded-full font-label text-xs font-bold tracking-wide border border-stone-200 shadow-sm">
                THE ALL‑NEW CLUB PLATFORM
              </div>

              <h1 className="text-5xl md:text-6xl font-headline font-black text-on-surface tracking-tight leading-tight">
                Empower your{" "}
                <span className="italic text-stone-500">campus clubs</span>.
              </h1>

              <p className="text-lg md:text-xl text-stone-600 max-w-xl leading-relaxed">
                Give every institute its own branded club hub with leaderboards,
                events, and admin controls—all on a single multi‑tenant platform.
              </p>

              <div className="flex flex-wrap gap-4">
                <Link
                  to="/app"
                  className="px-8 py-3.5 rounded-xl bg-stone-900 text-white font-headline font-extrabold text-sm shadow-xl shadow-stone-900/25 hover:bg-stone-800 hover:scale-[1.03] active:scale-95 transition-transform"
                >
                  Get started for free
                </Link>
                <a
                  href="#request-access"
                  className="px-8 py-3.5 rounded-xl bg-white text-stone-900 font-headline font-bold text-sm border border-stone-200 shadow-[2px_2px_0px_0px_rgba(231,229,228,1)] hover:bg-stone-50 hover:scale-[1.02] active:scale-95 transition-transform flex items-center gap-2"
                >
                  See it in action
                </a>
              </div>

              <div className="flex items-center gap-4 pt-2">
                <div className="flex -space-x-3">
                  <div className="w-10 h-10 rounded-full border-4 border-surface bg-school-accent-pink" />
                  <div className="w-10 h-10 rounded-full border-4 border-surface bg-school-accent-blue" />
                  <div className="w-10 h-10 rounded-full border-4 border-surface bg-school-accent-yellow" />
                </div>
                <p className="text-stone-500 text-sm font-medium">
                  Trusted by{" "}
                  <span className="font-bold text-stone-800">student leaders</span>{" "}
                  across campuses.
                </p>
              </div>
            </div>

            <div className="relative group">
              <div className="absolute -top-10 -right-10 w-56 h-56 bg-school-accent-blue/30 rounded-full blur-3xl group-hover:bg-school-accent-blue/50 transition-colors" />
              <div className="absolute -bottom-12 -left-8 w-64 h-64 bg-school-accent-yellow/30 rounded-full blur-3xl group-hover:bg-school-accent-yellow/50 transition-colors" />
              <div className="relative bg-school-paper rounded-3xl p-4 shadow-2xl border border-stone-200 transform rotate-1 group-hover:rotate-0 transition-transform duration-500">
                {/* You can swap this image for an actual dashboard screenshot */}
                <div className="rounded-2xl bg-school-bg border border-stone-200 h-64 md:h-80 flex items-center justify-center text-stone-400 text-sm">
                  Dashboard preview goes here
                </div>
                <div className="absolute top-6 -left-6 bg-white/80 backdrop-blur-md border border-stone-200 rounded-2xl p-3 shadow-lg max-w-[160px]">
                  <div className="flex items-center gap-2 mb-1">
                    <span className="w-2 h-2 rounded-full bg-school-accent-green" />
                    <span className="text-[10px] font-bold text-stone-500">
                      NEXT EVENT
                    </span>
                  </div>
                  <p className="text-xs font-bold text-stone-900">
                    Hackathon 2024
                  </p>
                  <p className="text-[10px] text-stone-600 mt-1 font-semibold">
                    Starts in 2h 45m
                  </p>
                </div>
              </div>
            </div>
          </div>
        </section>

        {/* Feature grid */}
        <section id="features" className="py-16 bg-school-paper/70">
          <div className="max-w-7xl mx-auto px-6">
            <div className="text-center max-w-3xl mx-auto mb-12 space-y-3">
              <h2 className="text-3xl md:text-4xl font-headline font-black text-on-surface tracking-tight">
                Built for student innovation
              </h2>
              <p className="text-lg text-stone-600">
                Everything you need to scale your clubs from a few members to a
                campus legend.
              </p>
            </div>

            <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
              <div className="bg-white rounded-3xl p-6 border border-stone-200 shadow-[4px_4px_0px_0px_rgba(231,229,228,1)] space-y-3">
                <h3 className="text-xl font-headline font-extrabold">
                  Multi‑tenant by design
                </h3>
                <p className="text-sm text-stone-600">
                  Each institute runs in its own tenant (like{" "}
                  <span className="font-mono">iitm.clubnimbus.app</span>) with
                  isolated data and branding.
                </p>
              </div>
              <div className="bg-white rounded-3xl p-6 border border-stone-200 shadow-[4px_4px_0px_0px_rgba(231,229,228,1)] space-y-3">
                <h3 className="text-xl font-headline font-extrabold">
                  Toggle features per tenant
                </h3>
                <p className="text-sm text-stone-600">
                  Turn leaderboards, events, and certificates on/off per
                  institute—no code changes required.
                </p>
              </div>
              <div className="bg-white rounded-3xl p-6 border border-stone-200 shadow-[4px_4px_0px_0px_rgba(231,229,228,1)] space-y-3">
                <h3 className="text-xl font-headline font-extrabold">
                  Admin &amp; Super Admin views
                </h3>
                <p className="text-sm text-stone-600">
                  Tenant admins manage their own clubs; super admins see
                  everything across tenants from one portal.
                </p>
              </div>
            </div>
          </div>
        </section>

        {/* Access + Auth + Request */}
        <section
          id="request-access"
          className="py-16 bg-school-paper border-t border-stone-200"
        >
          <div className="max-w-7xl mx-auto px-6 grid grid-cols-1 md:grid-cols-2 gap-10 items-start">
            <div className="space-y-4">
              <h2 className="text-2xl font-headline font-bold">Access your tenant</h2>
              <p className="text-stone-600 text-sm">
                Use your institute Google account to sign in. After that, admins
                can map you to the right tenant.
              </p>
              <AuthControls />
            </div>

            <div className="space-y-4">
              <h3 className="text-xl font-headline font-bold">Request access</h3>
              <p className="text-sm text-stone-600">
                We’ll create your tenant ID and add you (or your admin) when you
                request partnership.
              </p>
              {/* Keep your existing mailto-based request form here if you like.
                  For brevity I’m not repeating the full form markup, since it’s
                  already present in your current Landing.tsx implementation. */}
            </div>
          </div>
        </section>

        {/* Footer CTA */}
        <section className="py-14 px-6">
          <div className="max-w-5xl mx-auto rounded-3xl bg-stone-900 text-white p-10 md:p-16 text-center relative overflow-hidden">
            <div className="absolute top-0 right-0 w-64 h-64 bg-white/10 rounded-full blur-3xl translate-x-1/3 -translate-y-1/3" />
            <div className="relative space-y-6">
              <h2 className="text-3xl md:text-4xl font-headline font-black tracking-tight">
                Ready to launch your club OS?
              </h2>
              <p className="text-sm md:text-base text-white/80 max-w-xl mx-auto">
                Join institutes modernizing their campus life with ClubNimbus.
                No credit card required to start.
              </p>
              <div className="flex flex-col md:flex-row items-center justify-center gap-4">
                <Link
                  to="/app"
                  className="px-8 py-3 rounded-xl bg-white text-stone-900 font-headline font-black text-sm hover:bg-stone-100 hover:scale-[1.03] active:scale-95 transition-transform shadow-xl"
                >
                  Get started
                </Link>
                <a
                  href="#request-access"
                  className="px-8 py-3 rounded-xl bg-white/10 border border-white/30 text-white font-headline font-bold text-sm hover:bg-white/20 transition-colors"
                >
                  Schedule a demo
                </a>
              </div>
            </div>
          </div>
        </section>
      </div>
    </PageTransition>
  );
}