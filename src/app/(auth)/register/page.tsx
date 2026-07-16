import RegisterForm from '@/components/auth/RegisterForm';

export default function RegisterPage() {
  return (
    <div className="w-full glass-panel-strong p-8 md:p-12 border border-white/10 rounded-sm">
      <div className="text-center mb-10">
        <h1 className="font-[var(--font-outfit)] text-3xl font-light tracking-widest text-kaseda-white uppercase mb-3">
          Create Account
        </h1>
        <p className="text-kaseda-silver text-sm font-light">
          Join KASEDA for exclusive drops and faster checkout.
        </p>
      </div>
      <RegisterForm />
    </div>
  );
}
