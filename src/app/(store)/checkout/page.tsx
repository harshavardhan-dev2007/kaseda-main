import CheckoutForm from '@/components/checkout/CheckoutForm';

export default function CheckoutPage() {
  return (
    <div className="bg-kaseda-black min-h-screen pt-24 pb-24">
      <div className="max-w-[1400px] mx-auto px-6 md:px-10">
        <h1 className="font-[var(--font-outfit)] text-3xl font-extralight tracking-widest uppercase text-kaseda-white mb-12 border-b border-white/10 pb-6">
          Checkout
        </h1>
        <CheckoutForm />
      </div>
    </div>
  );
}
