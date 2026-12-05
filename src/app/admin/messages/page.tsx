import { requireAdmin } from "@/lib/auth";
import { formatAdminDate, getMessageCounts, getMessages, type MessageFilter } from "@/lib/admin-data";
import { EmptyState, FilterTabs } from "../_components/ui";
import { setMessageHandled } from "./actions";

export const metadata = { title: "Messages" };

const filters: MessageFilter[] = ["new", "handled", "all"];

export default async function AdminMessages({ searchParams }: { searchParams: Promise<{ show?: string }> }) {
  await requireAdmin("/admin/messages");
  const { show } = await searchParams;
  const filter: MessageFilter = filters.includes(show as MessageFilter) ? (show as MessageFilter) : "new";
  const [messages, counts] = await Promise.all([getMessages(filter), getMessageCounts()]);

  return (
    <div className="space-y-6">
      <FilterTabs
        active={filter}
        items={[
          { key: "new", label: "Needs a reply", href: "/admin/messages", n: counts.new, dot: "bg-pink" },
          { key: "handled", label: "Handled", href: "/admin/messages?show=handled", n: counts.handled, dot: "bg-teal" },
          { key: "all", label: "All", href: "/admin/messages?show=all", n: counts.all },
        ]}
      />

      {messages.length === 0 ? (
        <EmptyState title={filter === "new" ? "You're all caught up" : "No messages here"}>
          Messages from the contact form land here.
        </EmptyState>
      ) : (
        <ul className="space-y-3">
          {messages.map((m) => {
            const handled = m.handledAt != null;
            const subject = encodeURIComponent(`Re: ${m.topic || "your message"} | Deal With Your Ex`);
            return (
              <li key={m.id} className={`card grid gap-5 p-5 sm:p-6 md:grid-cols-[15rem_1fr] ${handled ? "opacity-80" : ""}`}>
                <div className="text-sm">
                  <div className="flex items-center gap-2">
                    <span className={`h-2.5 w-2.5 rounded-full ${handled ? "bg-teal" : "bg-pink"}`} aria-hidden="true" />
                    <p className="font-semibold">{m.name}</p>
                  </div>
                  <a href={`mailto:${m.email}`} className="mt-1 block break-all text-pink-dark underline-offset-2 hover:underline">
                    {m.email}
                  </a>
                  {m.phone && (
                    <a href={`tel:${m.phone}`} className="block text-muted hover:text-ink">
                      {m.phone}
                    </a>
                  )}
                  <p className="mt-2 text-xs text-muted">{formatAdminDate(m.createdAt, true)}</p>
                  {handled && <p className="text-xs text-teal-dark">Handled {formatAdminDate(m.handledAt, true)}</p>}
                </div>
                <div className="min-w-0">
                  {m.topic && <p className="text-xs font-bold text-muted">{m.topic}</p>}
                  <p className="mt-1 whitespace-pre-wrap break-words leading-relaxed">{m.message}</p>
                  <div className="mt-4 flex flex-wrap items-center gap-3">
                    <a href={`mailto:${m.email}?subject=${subject}`} className="btn-primary px-4 py-2">
                      Reply by email
                    </a>
                    <form action={setMessageHandled}>
                      <input type="hidden" name="id" value={m.id} />
                      <input type="hidden" name="handled" value={handled ? "0" : "1"} />
                      <button type="submit" className="btn-outline px-4 py-2">
                        {handled ? "Move back to new" : "Mark handled"}
                      </button>
                    </form>
                  </div>
                </div>
              </li>
            );
          })}
        </ul>
      )}
    </div>
  );
}
