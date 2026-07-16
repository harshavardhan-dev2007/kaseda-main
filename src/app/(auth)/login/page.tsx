import { Suspense } from 'react';
import LoginForm from '@/components/auth/LoginForm';

export default function LoginPage() {
  return (
    <div className="w-full glass-panel-strong p-8 md:p-12 border border-white/10 rounded-sm">
      <div className="text-center mb-10">
        <h1 className="font-[var(--font-outfit)] text-3xl font-light tracking-widest text-kaseda-white uppercase mb-3">
          Sign In
        </h1>
        <p className="text-kaseda-silver text-sm font-light">
          Enter your credentials to access your account.
        </p>
      </div>
      <Suspense fallback={<div className="h-64 flex items-center justify-center text-kaseda-silver text-sm">Loading...</div>}>
        <LoginForm />
      </Suspense>
    </div>
  );
}
