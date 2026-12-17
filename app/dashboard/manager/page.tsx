import { getServerSession } from "@/lib/auth-server";

export default async function Page() {
  const session = await getServerSession();
  return (
    <section className="rounded-2xl border border-brand-900/10 bg-white p-6 shadow-sm">
      <h1 className="text-xl font-bold text-brand-900">Catering Manager Dashboard</h1>
      <p className="mt-2 text-sm text-stone-600">
        Welcome, {session?.user.name}. Your packages, booking requests, events, and revenue will live here.
      </p>
      <p className="mt-1 text-sm text-stone-500">{session?.user.email}</p>
    </section>
  );
}

export const instant = false;
