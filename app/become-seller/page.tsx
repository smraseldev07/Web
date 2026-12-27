import { SellerApplicationForm } from "@/components/seller-application-form";

export default function BecomeSellerPage() {
  return (
    <main className="mx-auto w-full max-w-3xl px-4 py-12 sm:px-6">
      <h1 className="font-display text-4xl font-extrabold tracking-tight text-foreground">Become a Seller</h1>
      <p className="mt-3 leading-relaxed text-muted-foreground">
        Sell your pre-loved electronics, furniture, vehicles, books and more to buyers across
        Bangladesh. Submit your business details and an ID document — an admin reviews every
        application, and approved sellers can then list products for moderation.
      </p>
      <div className="mt-8">
        <SellerApplicationForm />
      </div>
    </main>
  );
}
