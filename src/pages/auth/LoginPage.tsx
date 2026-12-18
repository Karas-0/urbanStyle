import { useState, useEffect } from 'react';
import { useNavigate } from 'react-router-dom';
import { useForm } from 'react-hook-form';
import { zodResolver } from '@hookform/resolvers/zod';
import { z } from 'zod';
import { Eye, EyeOff } from 'lucide-react';
import { useAuth } from '../../hooks/useAuth';
import { Spinner } from '../../components/ui/Spinner';

const schema = z.object({
  email: z.string().email('Enter a valid email address'),
  password: z.string().min(6, 'Password must be at least 6 characters'),
});

type FormValues = z.infer<typeof schema>;

export default function LoginPage() {
  const { signIn } = useAuth();
  const navigate = useNavigate();
  const [showPw, setShowPw] = useState(false);
  const [authError, setAuthError] = useState<string | null>(null);

  useEffect(() => {
    document.title = 'Admin Login — Savoria';
  }, []);

  const { register, handleSubmit, formState: { errors, isSubmitting } } = useForm<FormValues>({
    resolver: zodResolver(schema),
  });

  const onSubmit = async (values: FormValues) => {
    setAuthError(null);
    try {
      await signIn(values.email, values.password);
      navigate('/admin', { replace: true });
    } catch {
      setAuthError('Invalid email or password');
    }
  };

  return (
    <div className="min-h-screen bg-[#0A0A0A] flex items-center justify-center px-6">
      {/* Background texture */}
      <div className="absolute inset-0 bg-[radial-gradient(ellipse_at_center,_#1A1400_0%,_#0A0A0A_70%)] opacity-50" />

      <div className="relative w-full max-w-md">
        {/* Logo */}
        <div className="text-center mb-10">
          <div className="inline-flex items-center justify-center w-14 h-14 rounded-full border border-[#C9A050]/40 mb-4">
            <span className="font-display text-[#C9A050] text-xl font-bold">S</span>
          </div>
          <h1 className="font-display text-3xl text-[#F5F5F5] mb-1">Admin Access</h1>
          <p className="text-[#6B6B6B] text-sm">Sign in to manage your restaurant</p>
        </div>

        <form
          onSubmit={handleSubmit(onSubmit)}
          className="bg-[#111111] border border-[#2A2A2A] rounded-xl p-8 shadow-2xl"
        >
          {/* Email */}
          <div className="mb-5">
            <label className="block text-sm font-medium text-[#9A9A9A] mb-2">Email</label>
            <input
              {...register('email')}
              type="email"
              autoComplete="email"
              placeholder="admin@savoria.com"
              className={`w-full bg-[#1A1A1A] border ${errors.email ? 'border-red-500/50' : 'border-[#2A2A2A] focus:border-[#C9A050]/40'
                } rounded-lg px-4 py-3 text-[#F5F5F5] placeholder-[#4A4A4A] outline-none transition-colors text-sm`}
            />
            {errors.email && <p className="mt-1.5 text-red-400 text-xs">{errors.email.message}</p>}
          </div>

          {/* Password */}
          <div className="mb-6">
            <label className="block text-sm font-medium text-[#9A9A9A] mb-2">Password</label>
            <div className="relative">
              <input
                {...register('password')}
                type={showPw ? 'text' : 'password'}
                autoComplete="current-password"
                placeholder="••••••••"
                className={`w-full bg-[#1A1A1A] border ${errors.password ? 'border-red-500/50' : 'border-[#2A2A2A] focus:border-[#C9A050]/40'
                  } rounded-lg px-4 py-3 pr-11 text-[#F5F5F5] placeholder-[#4A4A4A] outline-none transition-colors text-sm`}
              />
              <button
                type="button"
                onClick={() => setShowPw(!showPw)}
                className="absolute right-3 top-1/2 -translate-y-1/2 text-[#4A4A4A] hover:text-[#9A9A9A] transition-colors"
              >
                {showPw ? <EyeOff className="w-4 h-4" /> : <Eye className="w-4 h-4" />}
              </button>
            </div>
            {errors.password && <p className="mt-1.5 text-red-400 text-xs">{errors.password.message}</p>}
          </div>

          {authError && (
            <div className="mb-5 text-red-400 text-sm bg-red-500/5 border border-red-500/20 rounded-lg px-4 py-3">
              {authError}
            </div>
          )}

          <button
            type="submit"
            disabled={isSubmitting}
            className="w-full flex items-center justify-center gap-2 bg-[#C9A050] hover:bg-[#B8903D] disabled:opacity-50 text-[#0A0A0A] font-semibold py-3.5 rounded-lg transition-colors"
          >
            {isSubmitting ? <Spinner size="sm" /> : null}
            {isSubmitting ? 'Signing in…' : 'Sign In'}
          </button>
        </form>
      </div>
    </div>
  );
}
