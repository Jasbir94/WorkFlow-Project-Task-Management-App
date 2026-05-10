import { useState } from 'react';
import { useForm as useRHForm } from 'react-hook-form';
import { z } from 'zod';
import { zodResolver } from '@hookform/resolvers/zod';
import { useMutation } from '@tanstack/react-query';
import api from '../api/axios';
import { useAuth } from '../hooks/useAuth';
import { useNavigate, Link } from 'react-router-dom';
import { Eye, EyeOff, Mail, Lock, Workflow, ArrowRight, CheckCircle2, Zap, Shield, BarChart3 } from 'lucide-react';

const loginSchema = z.object({
  email: z.string().email('Invalid email address'),
  password: z.string().min(6, 'Password must be at least 6 characters'),
});

const features = [
  { icon: Zap, text: 'Real-time collaboration with your team' },
  { icon: BarChart3, text: 'Advanced analytics & reporting' },
  { icon: Shield, text: 'Enterprise-grade security & roles' },
  { icon: CheckCircle2, text: 'Kanban boards & task tracking' },
];

const Login = () => {
  const { login } = useAuth();
  const navigate = useNavigate();
  const [serverError, setServerError] = useState('');
  const [showPassword, setShowPassword] = useState(false);

  const { register, handleSubmit, formState: { errors } } = useRHForm({
    resolver: zodResolver(loginSchema),
  });

  const mutation = useMutation({
    mutationFn: (data) => api.post('/auth/login', data),
    onSuccess: (res) => {
      login(res.data.user, res.data.accessToken);
      navigate('/');
    },
    onError: (err) => {
      setServerError(err.response?.data?.message || 'Login failed. Please check your credentials.');
    },
  });

  const onSubmit = (data) => {
    setServerError('');
    mutation.mutate(data);
  };

  return (
    <div className="min-h-screen flex font-sans">
      {/* Left Panel — Animated Gradient */}
      <div className="hidden md:flex flex-1 flex-col justify-center px-14 py-16 relative overflow-hidden bg-gradient-to-br from-indigo-950 via-indigo-900 to-blue-900">

        {/* Animated background blobs */}
        <div className="absolute -top-20 -right-20 w-80 h-80 rounded-full bg-violet-500/30 blur-[80px] animate-pulse" style={{ animationDuration: '6s' }} />
        <div className="absolute -bottom-24 -left-16 w-72 h-72 rounded-full bg-blue-500/25 blur-[80px] animate-pulse" style={{ animationDuration: '8s' }} />
        <div className="absolute top-[40%] left-[60%] w-48 h-48 rounded-full bg-purple-500/15 blur-[60px] animate-pulse" style={{ animationDuration: '5s' }} />

        {/* Logo */}
        <div className="flex items-center gap-3 mb-16 relative z-10">
          <div className="w-11 h-11 bg-white/10 border border-white/20 backdrop-blur-md rounded-xl flex items-center justify-center shadow-lg">
            <Workflow className="w-6 h-6 text-white" />
          </div>
          <span className="text-2xl font-extrabold text-white tracking-tight">WorkFlow Pro</span>
        </div>

        {/* Headline */}
        <div className="relative z-10">
          <h1 className="text-[42px] font-extrabold text-white leading-[1.15] tracking-tight mb-4">
            Manage work<br />
            <span className="bg-gradient-to-r from-violet-300 to-blue-300 bg-clip-text text-transparent">like a pro.</span>
          </h1>
          <p className="text-white/65 text-[16px] leading-relaxed mb-12 max-w-[340px]">
            Everything your team needs to ship projects faster — all in one elegant workspace.
          </p>

          {/* Feature list */}
          <div className="flex flex-col gap-5">
            {features.map(({ icon: Icon, text }, i) => (
              <div key={i} className="flex items-center gap-3.5">
                <div className="w-9 h-9 rounded-xl shrink-0 bg-white/10 border border-white/15 backdrop-blur-md flex items-center justify-center">
                  <Icon className="w-4 h-4 text-violet-300" />
                </div>
                <span className="text-white/80 text-sm font-medium">{text}</span>
              </div>
            ))}
          </div>
        </div>

        {/* Bottom credit */}
        <p className="absolute bottom-7 left-14 text-white/30 text-xs z-10">
          Trusted by 10,000+ teams worldwide
        </p>
      </div>

      {/* Right Panel — Form */}
      <div className="w-full md:w-[520px] flex flex-col justify-center px-10 md:px-14 py-12 bg-slate-50 dark:bg-slate-900 relative">
        <div className="mb-10">
          <h2 className="text-3xl font-extrabold text-slate-900 dark:text-white mb-2 tracking-tight">
            Welcome back 👋
          </h2>
          <p className="text-slate-500 dark:text-slate-400 text-[15px]">
            Sign in to continue to your workspace
          </p>
        </div>

        {serverError && (
          <div className="bg-red-50 dark:bg-red-500/10 border border-red-200 dark:border-red-500/20 rounded-xl p-3.5 mb-5 flex gap-2.5 items-start">
            <span className="text-base">⚠️</span>
            <p className="text-red-600 dark:text-red-400 text-sm font-medium m-0">{serverError}</p>
          </div>
        )}

        <form onSubmit={handleSubmit(onSubmit)} className="flex flex-col gap-5">
          {/* Email */}
          <div>
            <label className="block text-[13px] font-semibold text-slate-700 dark:text-slate-300 mb-2">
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
                className={`w-full py-3 pl-10 pr-3.5 bg-white dark:bg-slate-800 border ${errors.email ? 'border-red-400' : 'border-slate-200 dark:border-slate-700'} rounded-xl text-sm text-slate-900 dark:text-white outline-none focus:ring-2 focus:ring-indigo-500/20 focus:border-indigo-500 shadow-sm transition-all`}
              />
            </div>
            {errors.email && <p className="text-red-500 text-xs mt-1.5 font-medium">{errors.email.message}</p>}
          </div>

          {/* Password */}
          <div>
            <label className="block text-[13px] font-semibold text-slate-700 dark:text-slate-300 mb-2">
              Password
            </label>
            <div className="relative">
              <div className="absolute left-3.5 top-1/2 -translate-y-1/2 pointer-events-none">
                <Lock className="w-4 h-4 text-slate-400" />
              </div>
              <input
                {...register('password')}
                type={showPassword ? 'text' : 'password'}
                placeholder="••••••••"
                className={`w-full py-3 pl-10 pr-10 bg-white dark:bg-slate-800 border ${errors.password ? 'border-red-400' : 'border-slate-200 dark:border-slate-700'} rounded-xl text-sm text-slate-900 dark:text-white outline-none focus:ring-2 focus:ring-indigo-500/20 focus:border-indigo-500 shadow-sm transition-all`}
              />
              <button type="button" onClick={() => setShowPassword(v => !v)} className="absolute right-3.5 top-1/2 -translate-y-1/2 text-slate-400 hover:text-slate-600 dark:hover:text-slate-200">
                {showPassword ? <EyeOff className="w-4 h-4" /> : <Eye className="w-4 h-4" />}
              </button>
            </div>
            {errors.password && <p className="text-red-500 text-xs mt-1.5 font-medium">{errors.password.message}</p>}
          </div>

          {/* Submit Button */}
          <button
            type="submit"
            disabled={mutation.isPending}
            className={`w-full py-3.5 mt-1 rounded-xl text-white font-bold flex items-center justify-center gap-2 transition-all shadow-lg ${
              mutation.isPending 
                ? 'bg-indigo-400 cursor-not-allowed shadow-indigo-500/20' 
                : 'bg-gradient-to-br from-indigo-500 to-indigo-600 hover:-translate-y-0.5 shadow-indigo-500/30'
            }`}
          >
            {mutation.isPending ? (
              <>
                <span className="w-4 h-4 border-2 border-white/40 border-t-white rounded-full animate-spin inline-block" />
                Signing in...
              </>
            ) : (
              <>
                Sign in <ArrowRight className="w-4 h-4" />
              </>
            )}
          </button>
        </form>

        {/* Divider */}
        <div className="flex items-center gap-3 my-7">
          <div className="flex-1 h-px bg-slate-200 dark:bg-slate-700" />
          <span className="text-slate-400 dark:text-slate-500 text-xs font-semibold uppercase tracking-wider">Demo credentials</span>
          <div className="flex-1 h-px bg-slate-200 dark:bg-slate-700" />
        </div>

        {/* Demo Credentials */}
        <div className="flex flex-col gap-2">
          {[
            { role: 'Admin', email: 'admin@workflow.com', color: 'text-violet-600 dark:text-violet-400', bg: 'bg-violet-50 dark:bg-violet-500/10' },
            { role: 'Manager', email: 'manager1@workflow.com', color: 'text-sky-600 dark:text-sky-400', bg: 'bg-sky-50 dark:bg-sky-500/10' },
            { role: 'Member', email: 'member1@workflow.com', color: 'text-emerald-600 dark:text-emerald-400', bg: 'bg-emerald-50 dark:bg-emerald-500/10' },
          ].map(({ role, email, color, bg }) => (
            <div key={role} className={`${bg} rounded-lg px-3.5 py-2.5 flex justify-between items-center border border-transparent dark:border-slate-700/50`}>
              <span className={`text-[11px] font-bold ${color} uppercase tracking-wider`}>{role}</span>
              <span className="text-xs text-slate-600 dark:text-slate-300 font-mono">{email} / Admin@123</span>
            </div>
          ))}
        </div>

        {/* Register link */}
        <p className="text-center mt-8 text-sm text-slate-500 dark:text-slate-400">
          Don't have an account?{' '}
          <Link to="/register" className="text-indigo-500 dark:text-indigo-400 font-bold hover:underline">
            Create one free &rarr;
          </Link>
        </p>
      </div>
    </div>
  );
};

export default Login;
