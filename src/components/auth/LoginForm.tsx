'use client';

import { useState } from 'react';
import { useRouter, useSearchParams } from 'next/navigation';
import { useForm } from 'react-hook-form';
import { zodResolver } from '@hookform/resolvers/zod';
import * as z from 'zod';
import Link from 'next/link';
import { createClient } from '@/lib/supabase/client';

const loginSchema = z.object({
  email: z.string().email('Invalid email address'),
  password: z.string().min(6, 'Password must be at least 6 characters'),
});

type LoginFormData = z.infer<typeof loginSchema>;

export default function LoginForm() {
  const router = useRouter();
  const searchParams = useSearchParams();
  const redirectTo = searchParams.get('redirect') || '/admin';
  const [error, setError] = useState<string | null>(null);
  const [isLoading, setIsLoading] = useState(false);

  const {
    register,
    handleSubmit,
    formState: { errors },
  } = useForm<LoginFormData>({
    resolver: zodResolver(loginSchema),
  });

  const onSubmit = async (data: LoginFormData) => {
    setIsLoading(true);
    setError(null);
    const supabase = createClient();

    const { error: authError } = await supabase.auth.signInWithPassword({
      email: data.email,
      password: data.password,
    });

    if (authError) {
      setError(authError.message);
      setIsLoading(false);
      return;
    }

    router.push(redirectTo);
    router.refresh();
  };

  return (
    <form onSubmit={handleSubmit(onSubmit)} className="space-y-6">
      {error && (
        <div className="p-4 bg-kaseda-error/10 border border-kaseda-error/30 text-kaseda-error text-sm text-center rounded-sm">
          {error}
        </div>
      )}

      <div>
        <label className="block text-[11px] font-medium tracking-[0.2em] uppercase text-kaseda-mist mb-2">
          Email
        </label>
        <input
          {...register('email')}
          type="email"
          autoComplete="email"
          className="w-full bg-black/40 border border-white/10 rounded-sm px-4 py-3 text-kaseda-white placeholder:text-kaseda-silver/50 focus:outline-none focus:border-kaseda-accent transition-colors"
          placeholder="you@example.com"
        />
        {errors.email && <p className="text-kaseda-error text-xs mt-2">{errors.email.message}</p>}
      </div>

      <div>
        <div className="flex justify-between items-center mb-2">
          <label className="block text-[11px] font-medium tracking-[0.2em] uppercase text-kaseda-mist">
            Password
          </label>
          {/* <Link href="/reset-password" className="text-[10px] text-kaseda-silver hover:text-kaseda-white underline-offset-2 hover:underline tracking-widest uppercase">
            Forgot?
          </Link> */}
        </div>
        <input
          {...register('password')}
          type="password"
          autoComplete="current-password"
          className="w-full bg-black/40 border border-white/10 rounded-sm px-4 py-3 text-kaseda-white placeholder:text-kaseda-silver/50 focus:outline-none focus:border-kaseda-accent transition-colors"
          placeholder="••••••••"
        />
        {errors.password && <p className="text-kaseda-error text-xs mt-2">{errors.password.message}</p>}
      </div>

      <button
        type="submit"
        disabled={isLoading}
        className="w-full bg-kaseda-white text-kaseda-black py-4 font-medium tracking-widest uppercase text-sm hover:bg-kaseda-accent hover:text-white transition-colors disabled:opacity-50 mt-4 flex justify-center items-center gap-2"
      >
        {isLoading ? (
          <>
            <div className="w-4 h-4 border-2 border-kaseda-black/30 border-t-kaseda-black rounded-full animate-spin" />
            Signing In...
          </>
        ) : (
          'Sign In'
        )}
      </button>

      <p className="text-center text-sm text-kaseda-silver pt-4">
        Don&apos;t have an account?{' '}
        <Link href="/register" className="text-kaseda-white hover:text-kaseda-accent transition-colors underline underline-offset-4">
          Register
        </Link>
      </p>
    </form>
  );
}
