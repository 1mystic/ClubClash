export function InvalidTenant({ reason }: { reason: string }) {
  return (
    <div className="min-h-screen flex items-center justify-center p-6">
      <div className="w-full max-w-xl bg-school-paper border-2 border-stone-200 rounded-3xl shadow-[8px_8px_0px_0px_rgba(231,229,228,1)] p-8">
        <h1 className="text-3xl font-extrabold mb-3">Tenant not found</h1>
        <p className="text-stone-600 mb-6">
          We couldn’t load this workspace. Check the subdomain and try again.
        </p>
        <div className="bg-stone-50 border-2 border-stone-200 rounded-2xl p-4 mb-6">
          <div className="text-xs font-semibold text-stone-500 uppercase tracking-wider mb-1">Reason</div>
          <div className="font-mono text-sm text-stone-800 break-words">{reason}</div>
        </div>
        <div className="flex gap-3">
          <a
            href={window.location.origin}
            className="px-5 py-3 bg-stone-900 text-white rounded-xl font-semibold border-2 border-transparent hover:bg-stone-800 transition-colors"
          >
            Reload
          </a>
          <a
            href="/"
            className="px-5 py-3 bg-white text-stone-900 rounded-xl font-semibold border-2 border-stone-200 shadow-[2px_2px_0px_0px_rgba(231,229,228,1)] hover:bg-stone-50 transition-colors"
          >
            Go home
          </a>
        </div>
      </div>
    </div>
  );
}

