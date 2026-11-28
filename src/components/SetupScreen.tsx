// Shown instead of the site in a production build that has no Supabase settings,
// so a live website never runs without its database.
export default function SetupScreen() {
  return (
    <div className="grid min-h-screen place-items-center bg-ivory-50 px-5">
      <div className="w-full max-w-lg rounded-3xl border border-mauve-200/40 bg-white/80 p-8 text-center shadow-elegant sm:p-10">
        <h1 className="font-serif text-3xl tracking-tight text-espresso-900">
          This website isn't connected to its database yet.
        </h1>
        <p className="mt-4 text-sm leading-relaxed text-espresso-700">
          Site owner: add VITE_SUPABASE_URL and VITE_SUPABASE_ANON_KEY to your hosting environment
          variables, then redeploy.
        </p>
      </div>
    </div>
  );
}
