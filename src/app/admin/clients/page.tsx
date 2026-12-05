import Link from "next/link";
import { requireAdmin } from "@/lib/auth";
import { formatAdminDate, getClients } from "@/lib/admin-data";
import { formatPrice } from "@/lib/services";
import { EmptyState } from "../_components/ui";
import { setStaffAccess } from "./actions";

export const metadata = { title: "Clients" };

export default async function AdminClients() {
  await requireAdmin("/admin/clients");
  const clients = await getClients();

  if (clients.length === 0) return <EmptyState title="No accounts yet" />;

  return (
    <div className="space-y-4">
      <p className="text-sm text-muted">
        Staff can open the staff area (the Operations Playbook) but not this owner view. Use <b>Make staff</b> on an
        employee&apos;s account after they sign up. Click a name to open that client&apos;s case file.
      </p>
      <div className="card overflow-hidden">
        <div className="overflow-x-auto">
          <table className="w-full min-w-[46rem] text-left text-sm">
            <thead className="border-b-2 border-ink bg-sand/60 text-xs font-bold">
              <tr>
                <th scope="col" className="px-5 py-3">Account</th>
                <th scope="col" className="px-5 py-3">Joined</th>
                <th scope="col" className="px-5 py-3 text-right">Orders</th>
                <th scope="col" className="px-5 py-3 text-right">Paid</th>
                <th scope="col" className="px-5 py-3">Last order</th>
                <th scope="col" className="px-5 py-3">Access</th>
              </tr>
            </thead>
            <tbody className="divide-y-2 divide-ink/5">
              {clients.map((c) => (
                <tr key={c.id} className="hover:bg-cream">
                  <td className="px-5 py-3.5">
                    <p className="font-semibold">
                      <Link href={`/admin/clients/${c.id}`} className="underline decoration-pink decoration-2 underline-offset-4">
                        {c.name}
                      </Link>
                      {c.role === "admin" && (
                        <span className="ml-2 rounded-full bg-ink px-2 py-0.5 text-[11px] font-bold text-cream">Owner</span>
                      )}
                      {c.role === "staff" && (
                        <span className="ml-2 rounded-full bg-teal px-2 py-0.5 text-[11px] font-bold text-ink">Staff</span>
                      )}
                    </p>
                    <a href={`mailto:${c.email}`} className="break-all text-pink-dark underline-offset-2 hover:underline">
                      {c.email}
                    </a>
                  </td>
                  <td className="whitespace-nowrap px-5 py-3.5 text-muted">{formatAdminDate(c.createdAt)}</td>
                  <td className="px-5 py-3.5 text-right tabular-nums">{c.orders}</td>
                  <td className="px-5 py-3.5 text-right font-semibold tabular-nums">
                    {c.paidTotal > 0 ? formatPrice(c.paidTotal) : <span className="font-normal text-muted">—</span>}
                  </td>
                  <td className="whitespace-nowrap px-5 py-3.5 text-muted">{formatAdminDate(c.lastOrderAt)}</td>
                  <td className="whitespace-nowrap px-5 py-3.5">
                    {c.role === "admin" ? (
                      <span className="text-xs text-muted">Owner</span>
                    ) : (
                      <form action={setStaffAccess}>
                        <input type="hidden" name="id" value={c.id} />
                        <input type="hidden" name="staff" value={c.role === "staff" ? "0" : "1"} />
                        <button
                          type="submit"
                          className="rounded-full border-2 border-ink/20 px-3 py-1 text-xs font-bold hover:border-ink"
                        >
                          {c.role === "staff" ? "Remove staff" : "Make staff"}
                        </button>
                      </form>
                    )}
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </div>
    </div>
  );
}
