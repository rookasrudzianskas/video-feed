import { signIn } from "@/lib/auth";

export default function AdminLoginPage() {
  return (
    <main className="flex min-h-screen items-center justify-center bg-slate-950 px-4">
      <form
        action={async (formData) => {
          "use server";
          await signIn("credentials", {
            email: String(formData.get("email") ?? ""),
            password: String(formData.get("password") ?? ""),
            redirectTo: "/admin",
          });
        }}
        className="w-full max-w-md space-y-4 rounded-[28px] border border-white/10 bg-white/5 p-8 text-white"
      >
        <div className="space-y-2">
          <div className="text-xs uppercase tracking-[0.18em] text-slate-400">Admin access</div>
          <h1 className="text-3xl font-semibold tracking-tight">Sign in</h1>
        </div>
        <input className="h-11 w-full rounded-full bg-white/10 px-4 outline-none" name="email" placeholder="Email" type="email" />
        <input className="h-11 w-full rounded-full bg-white/10 px-4 outline-none" name="password" placeholder="Password" type="password" />
        <button className="h-11 w-full rounded-full bg-teal-500 font-medium text-slate-950" type="submit">
          Continue
        </button>
      </form>
    </main>
  );
}
