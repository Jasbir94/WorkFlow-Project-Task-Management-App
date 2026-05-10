import { useState } from 'react';
import { useForm as useRHForm } from 'react-hook-form';
import { z } from 'zod';
import { zodResolver } from '@hookform/resolvers/zod';
import { useMutation } from '@tanstack/react-query';
import api from '../api/axios';
import { useAuth } from '../hooks/useAuth';
import { useNavigate, Link } from 'react-router-dom';
import { Eye, EyeOff, Mail, Lock, User, Workflow, ArrowRight, Sparkles, Globe, Users2 } from 'lucide-react';

const registerSchema = z.object({
  name: z.string().min(2, 'Name must be at least 2 characters'),
  email: z.string().email('Invalid email address'),
  password: z.string().min(6, 'Password must be at least 6 characters'),
  role: z.enum(['admin', 'manager', 'member']),
});

const steps = [
  { icon: Sparkles, label: 'Instant setup', sub: 'Get started in under 60 seconds' },
  { icon: Users2, label: 'Invite your team', sub: 'Roles & permissions out of the box' },
  { icon: Globe, label: 'Ship faster', sub: 'Real-time boards, tasks & insights' },
];

const Register = () => {
  const { login } = useAuth();
  const navigate = useNavigate();
  const [serverError, setServerError] = useState('');
  const [showPassword, setShowPassword] = useState(false);

  const { register, handleSubmit, watch, formState: { errors } } = useRHForm({
    resolver: zodResolver(registerSchema),
    defaultValues: {
      role: 'member'
    }
  });

  const passwordValue = watch('password', '');
  const strength = passwordValue.length === 0 ? 0
    : passwordValue.length < 6 ? 1
    : passwordValue.length < 10 ? 2
    : 3;
  const strengthColors = ['bg-slate-200 dark:bg-slate-700', 'bg-red-400', 'bg-orange-400', 'bg-green-500'];
  const strengthTextColors = ['text-transparent', 'text-red-500 dark:text-red-400', 'text-orange-500 dark:text-orange-400', 'text-green-600 dark:text-green-400'];
  const strengthLabels = ['', 'Weak', 'Fair', 'Strong'];

  const mutation = useMutation({
    mutationFn: (data) => api.post('/auth/register', data),
    onSuccess: (res) => {
      login(res.data.user, res.data.accessToken);
      navigate('/');
    },
    onError: (err) => {
      setServerError(err.response?.data?.message || 'Registration failed. Please try again.');
    },
  });

  const onSubmit = (data) => {
    setServerError('');
    mutation.mutate(data);
  };

  return (
    <div className="min-h-screen flex font-sans">

      {/* Left Panel — Animated Gradient */}
      <div className="hidden md:flex flex-1 flex-col justify-center px-14 py-16 relative overflow-hidden bg-gradient-to-br from-slate-900 via-indigo-900 to-violet-900">

        {/* Animated blobs */}
        <div className="absolute -top-16 -right-16 w-72 h-72 rounded-full bg-indigo-500/30 blur-[80px] animate-pulse" style={{ animationDuration: '7s' }} />
        <div className="absolute -bottom-20 -left-10 w-64 h-64 rounded-full bg-emerald-500/20 blur-[80px] animate-pulse" style={{ animationDuration: '9s' }} />
        <div className="absolute top-1/2 right-1/5 w-40 h-40 rounded-full bg-pink-500/15 blur-[60px] animate-pulse" style={{ animationDuration: '5s' }} />

        {/* Grid dots pattern */}
        <div className="absolute inset-0 bg-[radial-gradient(circle,rgba(255,255,255,0.04)_1px,transparent_1px)] bg-[length:30px_30px]" />

        {/* Logo */}
        <div className="flex items-center gap-3 mb-16 relative z-10">
          <div className="w-11 h-11 bg-gradient-to-br from-indigo-500 to-violet-500 rounded-xl flex items-center justify-center shadow-lg shadow-indigo-500/50">
            <Workflow className="w-6 h-6 text-white" />
          </div>
          <span className="text-2xl font-extrabold text-white tracking-tight">WorkFlow Pro</span>
        </div>

        {/* Headline */}
        <div className="relative z-10">
          <div className="inline-flex items-center gap-1.5 bg-indigo-500/20 border border-indigo-400/40 rounded-full px-3 py-1 mb-5">
            <Sparkles className="w-3.5 h-3.5 text-indigo-300" />
            <span className="text-indigo-300 text-xs font-semibold">Join 10,000+ teams</span>
          </div>

          <h1 className="text-[40px] font-extrabold text-white leading-[1.15] tracking-tight mb-4">
            Start building<br />
            <span className="bg-gradient-to-r from-emerald-400 to-blue-400 bg-clip-text text-transparent">something great.</span>
          </h1>
          <p className="text-white/60 text-[15px] leading-relaxed mb-12 max-w-[320px]">
            Create your free account and bring your entire team together in minutes.
          </p>

          {/* Steps */}
          <div className="flex flex-col gap-6">
            {steps.map(({ icon: Icon, label, sub }, i) => (
              <div key={i} className="flex items-center gap-4">
                <div className="w-10 h-10 rounded-xl shrink-0 bg-white/10 border border-white/10 flex items-center justify-center backdrop-blur-md">
                  <Icon className="w-4 h-4 text-emerald-400" />
                </div>
                <div>
                  <p className="text-white text-sm font-semibold m-0">{label}</p>
                  <p className="text-white/40 text-xs mt-0.5">{sub}</p>
                </div>
              </div>
            ))}
          </div>
        </div>
      </div>

      {/* Right Panel — Register Form */}
      <div className="w-full md:w-[520px] flex flex-col justify-center px-10 md:px-14 py-12 bg-slate-50 dark:bg-slate-900 relative overflow-y-auto">
        <div className="mb-8">
          <h2 className="text-3xl font-extrabold text-slate-900 dark:text-white mb-2 tracking-tight">
            Create your account
          </h2>
          <p className="text-slate-500 dark:text-slate-400 text-[15px]">
            Free forever. No credit card required.
          </p>
        </div>

        {serverError && (
          <div className="bg-red-50 dark:bg-red-500/10 border border-red-200 dark:border-red-500/20 rounded-xl p-3.5 mb-5 flex gap-2.5 items-start">
            <span className="text-base">⚠️</span>
            <p className="text-red-600 dark:text-red-400 text-sm font-medium m-0">{serverError}</p>
          </div>
        )}

        <form onSubmit={handleSubmit(onSubmit)} className="flex flex-col gap-4.5">

          {/* Full Name */}
          <div>
            <label className="block text-[13px] font-semibold text-slate-700 dark:text-slate-300 mb-1.5">
              Full Name
            </label>
            <div className="relative">
              <div className="absolute left-3.5 top-1/2 -translate-y-1/2 pointer-events-none">
                <User className="w-4 h-4 text-slate-400" />
              </div>
              <input
                {...register('name')}
                type="text"
                placeholder="Jane Smith"
                className={`w-full py-2.5 pl-10 pr-3.5 bg-white dark:bg-slate-800 border ${errors.name ? 'border-red-400' : 'border-slate-200 dark:border-slate-700'} rounded-xl text-sm text-slate-900 dark:text-white outline-none focus:ring-2 focus:ring-indigo-500/20 focus:border-indigo-500 shadow-sm transition-all`}
              />
            </div>
            {errors.name && <p className="text-red-500 text-xs mt-1.5 font-medium">{errors.name.message}</p>}
          </div>

          {/* Email */}
          <div className="mt-4">
            <label className="block text-[13px] font-semibold text-slate-700 dark:text-slate-300 mb-1.5">
              Email address
            </label>
            <div className="relative">
              <div className="absolute left-3.5 top-1/2 -translate-y-1/2 pointer-events-none">
                <Mail className="w-4 h-4 text-slate-400" />
              </div>
              <input
                {...register('email')}
                type="email"
                placeholder="you@company.com"
                className={`w-full py-2.5 pl-10 pr-3.5 bg-white dark:bg-slate-800 border ${errors.email ? 'border-red-400' : 'border-slate-200 dark:border-slate-700'} rounded-xl text-sm text-slate-900 dark:text-white outline-none focus:ring-2 focus:ring-indigo-500/20 focus:border-indigo-500 shadow-sm transition-all`}
              />
            </div>
            {errors.email && <p className="text-red-500 text-xs mt-1.5 font-medium">{errors.email.message}</p>}
          </div>

          {/* Password */}
          <div className="mt-4">
            <label className="block text-[13px] font-semibold text-slate-700 dark:text-slate-300 mb-1.5">
              Password
            </label>
            <div className="relative">
              <div className="absolute left-3.5 top-1/2 -translate-y-1/2 pointer-events-none">
                <Lock className="w-4 h-4 text-slate-400" />
              </div>
              <input
                {...register('password')}
                type={showPassword ? 'text' : 'password'}
                placeholder="Min. 6 characters"
                className={`w-full py-2.5 pl-10 pr-10 bg-white dark:bg-slate-800 border ${errors.password ? 'border-red-400' : 'border-slate-200 dark:border-slate-700'} rounded-xl text-sm text-slate-900 dark:text-white outline-none focus:ring-2 focus:ring-indigo-500/20 focus:border-indigo-500 shadow-sm transition-all`}
              />
              <button type="button" onClick={() => setShowPassword(v => !v)} className="absolute right-3.5 top-1/2 -translate-y-1/2 text-slate-400 hover:text-slate-600 dark:hover:text-slate-200">
                {showPassword ? <EyeOff className="w-4 h-4" /> : <Eye className="w-4 h-4" />}
              </button>
            </div>

            {/* Password strength bar */}
            {passwordValue.length > 0 && (
              <div className="mt-2">
                <div className="flex gap-1 mb-1">
                  {[1, 2, 3].map(i => (
                    <div key={i} className={`flex-1 h-1 rounded-full transition-colors ${i <= strength ? strengthColors[strength] : 'bg-slate-200 dark:bg-slate-700'}`} />
                  ))}
                </div>
                <p className={`text-[11px] font-bold ${strengthTextColors[strength]}`}>
                  {strengthLabels[strength]}
                </p>
              </div>
            )}
            {errors.password && <p className="text-red-500 text-xs mt-1.5 font-medium">{errors.password.message}</p>}
          </div>

          {/* Role/Designation */}
          <div className="mt-4">
            <label className="block text-[13px] font-semibold text-slate-700 dark:text-slate-300 mb-1.5">
              Designation / Role
            </label>
            <select
              {...register('role')}
              className="w-full py-2.5 px-3.5 bg-white dark:bg-slate-800 border border-slate-200 dark:border-slate-700 rounded-xl text-sm text-slate-900 dark:text-white outline-none focus:ring-2 focus:ring-indigo-500/20 focus:border-indigo-500 shadow-sm transition-all appearance-none"
            >
              <option value="member">Team Member</option>
              <option value="manager">Manager</option>
              <option value="admin">Administrator</option>
            </select>
            {errors.role && <p className="text-red-500 text-xs mt-1.5 font-medium">{errors.role.message}</p>}
          </div>

          {/* Terms note */}
          <p className="text-xs text-slate-400 dark:text-slate-500 leading-relaxed mt-4">
            By creating an account you agree to our{' '}
            <span className="text-indigo-500 dark:text-indigo-400 font-semibold cursor-pointer">Terms of Service</span>
            {' '}and{' '}
            <span className="text-indigo-500 dark:text-indigo-400 font-semibold cursor-pointer">Privacy Policy</span>.
          </p>

          {/* Submit */}
          <button
            type="submit"
            disabled={mutation.isPending}
            className={`w-full py-3.5 mt-2 rounded-xl text-white font-bold flex items-center justify-center gap-2 transition-all shadow-lg ${
              mutation.isPending 
                ? 'bg-emerald-400 cursor-not-allowed shadow-emerald-500/20' 
                : 'bg-gradient-to-br from-emerald-500 to-emerald-600 hover:-translate-y-0.5 shadow-emerald-500/30'
            }`}
          >
            {mutation.isPending ? (
              <>
                <span className="w-4 h-4 border-2 border-white/40 border-t-white rounded-full animate-spin inline-block" />
                Creating account...
              </>
            ) : (
              <>
                Create free account <ArrowRight className="w-4 h-4" />
              </>
            )}
          </button>
        </form>

        {/* Login link */}
        <p className="text-center mt-8 text-sm text-slate-500 dark:text-slate-400">
          Already have an account?{' '}
          <Link to="/login" className="text-indigo-500 dark:text-indigo-400 font-bold hover:underline">
            Sign in &rarr;
          </Link>
        </p>
      </div>
    </div>
  );
};

export default Register;
