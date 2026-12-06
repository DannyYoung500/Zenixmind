import React, { useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { ArrowRight, ArrowUpRight, Eye, EyeOff, Users, MessageCircle, BriefcaseBusiness } from 'lucide-react';
import { BrandMark } from '../components/brand-mark';
import { useAuth } from '../lib/auth-context';

function AuthShell({ mode, children }: { mode: 'login' | 'signup'; children: React.ReactNode }) {
  const isSignup = mode === 'signup';
  return (
    <main className="min-h-screen bg-[#090a0c] text-white selection:bg-white/20">
      <header className="mx-auto flex h-16 max-w-7xl items-center justify-between px-4 sm:px-6">
        <Link to="/" className="flex items-center gap-2.5" aria-label="Zexilla home">
          <BrandMark size={32}/><span className="text-base font-bold tracking-[-.04em]">ZEXILLA</span>
        </Link>
        <Link to="/" className="text-xs font-medium text-zinc-400 transition hover:text-white">Back to home</Link>
      </header>
      <div className="mx-auto grid min-h-[calc(100dvh-4rem)] max-w-7xl items-center gap-10 px-4 py-8 sm:px-6 lg:grid-cols-[1fr_.82fr] lg:gap-20 lg:py-12">
        <section className="relative hidden overflow-hidden rounded-[30px] border border-white/[.08] bg-[#111317] p-8 lg:block xl:p-12">
          <div className="pointer-events-none absolute -right-20 -top-24 h-80 w-80 rounded-full bg-indigo-500/10 blur-3xl"/>
          <div className="relative">
            <p className="inline-flex items-center gap-2 rounded-full border border-white/10 bg-white/[.04] px-3 py-1.5 text-[10px] font-semibold uppercase tracking-[.16em] text-zinc-300"><Users size={13}/> Your social world</p>
            <h1 className="mt-7 max-w-lg text-4xl font-bold leading-[1.08] tracking-[-.05em] xl:text-5xl">{isSignup ? 'Find your people. Share your world.' : 'Your people are right here.'}</h1>
            <p className="mt-5 max-w-md text-sm leading-7 text-zinc-400">A place for everyday moments, conversations, creative work and professional connections.</p>
            <div className="mt-10 rounded-2xl border border-white/[.08] bg-black/25 p-5">
              <div className="flex items-center gap-3"><div className="grid h-10 w-10 place-items-center rounded-full bg-zinc-800 text-sm font-bold">M</div><div><p className="text-sm font-semibold">Maya Okafor</p><p className="text-[11px] text-zinc-500">@maya.creates · Community</p></div><span className="ml-auto text-[10px] text-zinc-500">Just now</span></div>
              <p className="mt-4 text-sm leading-6 text-zinc-300">Good ideas grow when we share them. What are you creating today?</p>
              <div className="mt-5 flex items-center gap-5 border-t border-white/[.07] pt-4 text-[11px] text-zinc-500"><span className="flex items-center gap-1.5"><MessageCircle size={14}/> Conversations</span><span className="flex items-center gap-1.5"><BriefcaseBusiness size={14}/> Opportunities</span></div>
            </div>
            <div className="mt-7 flex flex-wrap gap-2 text-[10px] text-zinc-500"><span className="rounded-full border border-white/10 px-3 py-1.5">Friends & community</span><span className="rounded-full border border-white/10 px-3 py-1.5">Creators & video</span><span className="rounded-full border border-white/10 px-3 py-1.5">Professional profiles</span></div>
          </div>
        </section>
        <section className="mx-auto w-full max-w-md">
          <div className="mb-7 flex items-center gap-2.5 lg:hidden"><BrandMark size={30}/><span className="font-bold tracking-wide">ZEXILLA</span></div>
          <div className="rounded-[26px] border border-white/[.09] bg-[#111317] p-6 shadow-2xl sm:p-8">
            <div className="mb-7">
              <p className="text-[10px] font-bold uppercase tracking-[.18em] text-zinc-500">{isSignup ? 'Join the community' : 'Welcome back'}</p>
              <h2 className="mt-2 text-3xl font-bold tracking-[-.04em]">{isSignup ? 'Create your account' : 'Log in to Zexilla'}</h2>
              <p className="mt-2 text-sm leading-6 text-zinc-400">{isSignup ? 'Set up your profile and start connecting.' : 'Continue to your feed, people and conversations.'}</p>
            </div>
            <div className="mb-6 grid grid-cols-2 rounded-xl border border-white/[.08] bg-black/30 p-1">
              <Link to="/login" aria-current={!isSignup ? 'page' : undefined} className={`min-h-[44px] rounded-lg py-3 text-center text-xs font-semibold transition ${!isSignup ? 'border border-white/10 bg-[#25272c] text-white' : 'text-zinc-500 hover:text-white'}`}>Log in</Link>
              <Link to="/signup" aria-current={isSignup ? 'page' : undefined} className={`min-h-[44px] rounded-lg py-3 text-center text-xs font-semibold transition ${isSignup ? 'border border-white/10 bg-[#25272c] text-white' : 'text-zinc-500 hover:text-white'}`}>Sign up</Link>
            </div>
            {children}
            <p className="mt-6 text-center text-[11px] leading-5 text-zinc-500">{isSignup ? 'By creating an account, you agree to our' : 'By logging in, you agree to our'} <Link to="/terms" className="text-zinc-300 underline underline-offset-2 hover:text-white">Terms</Link> and <Link to="/privacy" className="text-zinc-300 underline underline-offset-2 hover:text-white">Privacy Policy</Link>.</p>
          </div>
          <p className="mt-5 text-center text-xs text-zinc-600">{isSignup ? 'Already have an account?' : 'New to Zexilla?'} <Link to={isSignup ? '/login' : '/signup'} className="font-semibold text-zinc-300 hover:text-white">{isSignup ? 'Log in' : 'Create an account'} <ArrowUpRight className="inline" size={12}/></Link></p>
        </section>
      </div>
    </main>
  );
}

function PasswordField({ value, onChange, signup = false }: { value: string; onChange: (value: string) => void; signup?: boolean }) {
  const [visible, setVisible] = useState(false);
  return (
    <div>
      <label htmlFor={signup ? 'signup-password' : 'login-password'} className="mb-2 block text-xs font-semibold text-zinc-300">Password</label>
      <div className="relative">
        <input id={signup ? 'signup-password' : 'login-password'} name="password" type={visible ? 'text' : 'password'} value={value} onChange={e => onChange(e.target.value)} autoComplete={signup ? 'new-password' : 'current-password'} minLength={signup ? 6 : undefined} required placeholder={signup ? 'At least 6 characters' : 'Enter your password'} className="min-h-[48px] w-full rounded-xl border border-white/10 bg-[#090a0c] px-4 pr-12 text-sm text-white outline-none transition placeholder:text-zinc-600 focus:border-white/35 focus:ring-2 focus:ring-white/10"/>
        <button type="button" onClick={() => setVisible(v => !v)} aria-label={visible ? 'Hide password' : 'Show password'} className="absolute inset-y-0 right-0 grid w-12 place-items-center text-zinc-500 hover:text-white">{visible ? <EyeOff size={17}/> : <Eye size={17}/>}</button>
      </div>
    </div>
  );
}

export function LoginPage() {
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [error, setError] = useState('');
  const [loading, setLoading] = useState(false);
  const { signIn } = useAuth();
  const navigate = useNavigate();
  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault(); setError(''); setLoading(true);
    try { await signIn(email, password); navigate('/social'); }
    catch (err: any) { setError(err.message || 'Unable to log in. Check your details and try again.'); }
    finally { setLoading(false); }
  };
  return <AuthShell mode="login"><form onSubmit={handleSubmit} className="space-y-5">
    <div><label htmlFor="login-email" className="mb-2 block text-xs font-semibold text-zinc-300">Email address</label><input id="login-email" name="email" type="email" value={email} onChange={e => setEmail(e.target.value)} autoComplete="email" spellCheck={false} autoCapitalize="none" required placeholder="you@example.com" className="min-h-[48px] w-full rounded-xl border border-white/10 bg-[#090a0c] px-4 text-sm text-white outline-none transition placeholder:text-zinc-600 focus:border-white/35 focus:ring-2 focus:ring-white/10"/></div>
    <PasswordField value={password} onChange={setPassword}/>
    <div className="flex justify-end"><Link to="/forgot-password" className="text-xs font-medium text-zinc-400 hover:text-white">Forgot password?</Link></div>
    {error && <div role="alert" className="rounded-xl border border-red-500/20 bg-red-500/10 p-3 text-xs leading-5 text-red-300">{error}</div>}
    <button type="submit" disabled={loading} className="inline-flex min-h-[50px] w-full items-center justify-center gap-2 rounded-xl bg-white px-4 text-sm font-bold text-black transition hover:bg-zinc-200 disabled:cursor-not-allowed disabled:opacity-50">{loading ? 'Logging in…' : 'Log in'} {!loading && <ArrowRight size={16}/>}</button>
  </form></AuthShell>;
}

export function SignupPage() {
  const [name, setName] = useState('');
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [error, setError] = useState('');
  const [loading, setLoading] = useState(false);
  const { signUp } = useAuth();
  const navigate = useNavigate();
  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault(); setError(''); setLoading(true);
    try { await signUp(email, password, name); navigate('/social'); }
    catch (err: any) { setError(err.message || 'Unable to create your account. Please try again.'); }
    finally { setLoading(false); }
  };
  return <AuthShell mode="signup"><form onSubmit={handleSubmit} className="space-y-5">
    <div><label htmlFor="signup-name" className="mb-2 block text-xs font-semibold text-zinc-300">Full name</label><input id="signup-name" name="name" type="text" value={name} onChange={e => setName(e.target.value)} autoComplete="name" required placeholder="Your name" className="min-h-[48px] w-full rounded-xl border border-white/10 bg-[#090a0c] px-4 text-sm text-white outline-none transition placeholder:text-zinc-600 focus:border-white/35 focus:ring-2 focus:ring-white/10"/></div>
    <div><label htmlFor="signup-email" className="mb-2 block text-xs font-semibold text-zinc-300">Email address</label><input id="signup-email" name="email" type="email" value={email} onChange={e => setEmail(e.target.value)} autoComplete="email" spellCheck={false} autoCapitalize="none" required placeholder="you@example.com" className="min-h-[48px] w-full rounded-xl border border-white/10 bg-[#090a0c] px-4 text-sm text-white outline-none transition placeholder:text-zinc-600 focus:border-white/35 focus:ring-2 focus:ring-white/10"/></div>
    <PasswordField value={password} onChange={setPassword} signup/>
    {error && <div role="alert" className="rounded-xl border border-red-500/20 bg-red-500/10 p-3 text-xs leading-5 text-red-300">{error}</div>}
    <button type="submit" disabled={loading} className="inline-flex min-h-[50px] w-full items-center justify-center gap-2 rounded-xl bg-white px-4 text-sm font-bold text-black transition hover:bg-zinc-200 disabled:cursor-not-allowed disabled:opacity-50">{loading ? 'Creating account…' : 'Create account'} {!loading && <ArrowRight size={16}/>}</button>
  </form></AuthShell>;
}
