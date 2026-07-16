'use client';

import { useState } from 'react';
import { useRouter } from 'next/navigation';
import { useForm } from 'react-hook-form';
import { zodResolver } from '@hookform/resolvers/zod';
import * as z from 'zod';
import Link from 'next/link';
import { createClient } from '@/lib/supabase/client';

const registerSchema = z.object({
  fullName: z.string().min(2, 'Full name is required'),
  email: z.string().email('Invalid email address'),
  password: z.string().min(6, 'Password must be at least 6 characters'),
});

type RegisterFormData = z.infer<typeof registerSchema>;

export default function RegisterForm() {
  const router = useRouter();
  const [error, setError] = useState<string | null>(null);
  const [isLoading, setIsLoading] = useState(false);

  const {
    register,
    handleSubmit,
    formState: { errors },
  } = useForm<RegisterFormData>({
    resolver: zodResolver(registerSchema),
  });

  const onSubmit = async (data: RegisterFormData) => {
    setIsLoading(true);
    setError(null);
    const supabase = createClient();

    // Note: In Supabase, if email confirmation is enabled, this will send an email.
    // If not, it will log them in directly.
    const { data: authData, error: authError } = await supabase.auth.signUp({
      email: data.email,
      password: data.password,
      options: {
        data: {
          full_name: data.fullName,
        }
      }
    });

    if (authError) {
      setError(authError.message);
      setIsLoading(false);
      return;
    }

    // Assuming auto-login if email confirmation is disabled
    if (authData.session) {
      router.push('/');
      router.refresh();
    } else {
      // Email confirmation required scenario (handle based on your Supabase config)
      setError('Please check your email to verify your account.');
      setIsLoading(false);
    }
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
          Full Name
        </label>
        <input
          {...register('fullName')}
          type="text"
          className="w-full bg-black/40 border border-white/10 rounded-sm px-4 py-3 text-kaseda-white placeholder:text-kaseda-silver/50 focus:outline-none focus:border-kaseda-accent transition-colors"
          placeholder="John Doe"
        />
        {errors.fullName && <p className="text-kaseda-error text-xs mt-2">{errors.fullName.message}</p>}
      </div>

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
        <label className="block text-[11px] font-medium tracking-[0.2em] uppercase text-kaseda-mist mb-2">
          Password
        </label>
        <input
          {...register('password')}
          type="password"
          autoComplete="new-password"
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
            Creating...
          </>
        ) : (
          'Create Account'
        )}
      </button>

      <p className="text-center text-sm text-kaseda-silver pt-4">
        Already have an account?{' '}
        <Link href="/login" className="text-kaseda-white hover:text-kaseda-accent transition-colors underline underline-offset-4">
          Sign In
        </Link>
      </p>
    </form>
  );
}
