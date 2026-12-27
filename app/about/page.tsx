import Link from "next/link";
import { Bot, CreditCard, ShieldCheck, Star, Users } from "lucide-react";

export default function AboutPage() {
  return (
    <main className="mx-auto w-full max-w-5xl px-4 py-12 sm:px-6">
      <h1 className="font-display text-4xl font-extrabold tracking-tight text-foreground">About Bechedaw.com</h1>
      <p className="mt-4 leading-relaxed text-muted-foreground">
        Bechedaw.com is a community buy &amp; sell marketplace for Bangladesh. It gives pre-loved
        electronics, furniture, vehicles, books, fashion and home appliances a second life —
        with verified sellers, moderated listings and secure payments, so buying second-hand
        feels safe and simple.
      </p>

      <div className="mt-10 grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
        <Value icon={<ShieldCheck className="size-6" />} title="Trust first" text="Sellers apply with business details and ID documents; admins approve them before they can list." />
        <Value icon={<CreditCard className="size-6" />} title="Secure payments" text="Stripe Checkout with server-side verification — prices always come from the listing database." />
        <Value icon={<Star className="size-6" />} title="Community reviews" text="Only delivered orders can be reviewed, once per order — ratings you can rely on." />
        <Value icon={<Bot className="size-6" />} title="Helpful AI" text="Bechedaw Assistant recommends only real, available listings and explains conditions and prices." />
      </div>

      <section className="mt-12 rounded-3xl border border-border bg-card p-6 shadow-sm sm:p-8">
        <div className="flex items-center gap-3">
          <Users className="size-6 text-emerald-700 dark:text-emerald-400" />
          <h2 className="font-display text-2xl font-extrabold text-foreground">Our community</h2>
        </div>
        <p className="mt-3 leading-relaxed text-muted-foreground">
          Students selling textbooks, families upgrading furniture, gamers trading consoles —
          Bechedaw connects neighbours across Dhaka, Chattogram, Sylhet and beyond. Every
          listing is moderated, every payment is verified on the server, and every seller
          earns a public rating.
        </p>
        <div className="mt-5 flex flex-wrap gap-3">
          <Link href="/browse" className="rounded-xl bg-emerald-700 px-5 py-2.5 text-sm font-bold text-white">Browse listings</Link>
          <Link href="/become-seller" className="rounded-xl border border-border px-5 py-2.5 text-sm font-bold text-foreground">Become a seller</Link>
        </div>
      </section>

      <section id="terms" className="mt-10 rounded-3xl border border-border bg-card p-6 shadow-sm sm:p-8">
        <h2 className="font-display text-2xl font-extrabold text-foreground">Terms (summary)</h2>
        <ul className="mt-3 list-disc space-y-2 pl-5 text-sm leading-relaxed text-muted-foreground">
          <li>Sellers must be admin-approved before creating listings; listings go live only after moderation.</li>
          <li>Prices are set by sellers and read from the database at checkout — the browser never sets the payment amount.</li>
          <li>Orders are confirmed only after Stripe payment is verified on our server (no webhooks are used).</li>
          <li>Prohibited or misrepresented items may be removed and accounts banned by admins.</li>
          <li>Please inspect items on delivery and confirm delivery in your dashboard before reviewing.</li>
        </ul>
      </section>
    </main>
  );
}

function Value({ icon, title, text }: { icon: React.ReactNode; title: string; text: string }) {
  return (
    <div className="rounded-2xl border border-border bg-card p-5 shadow-sm">
      <span className="flex size-11 items-center justify-center rounded-xl bg-emerald-700/10 text-emerald-700 dark:text-emerald-400">{icon}</span>
      <h3 className="mt-3 font-display text-base font-bold text-foreground">{title}</h3>
      <p className="mt-1.5 text-sm leading-relaxed text-muted-foreground">{text}</p>
    </div>
  );
}
