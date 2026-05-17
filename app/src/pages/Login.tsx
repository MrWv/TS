import { useState } from 'react';
import { Link, useNavigate } from 'react-router';
import { trpc } from '@/providers/trpc';
import { useAuth } from '@/hooks/useAuth';
import Layout from '@/components/Layout';

function getOAuthUrl() {
  const redirectUri = `${window.location.origin}/api/oauth/callback`;
  const state = btoa(redirectUri);
  const url = new URL("https://kimi-web-login.moonshot.cn/oauth");
  url.searchParams.set("client_id", import.meta.env.VITE_APP_ID);
  url.searchParams.set("redirect_uri", redirectUri);
  url.searchParams.set("response_type", "code");
  url.searchParams.set("scope", "profile");
  url.searchParams.set("state", state);
  return url.toString();
}

export default function Login() {
  const [mode, setMode] = useState<'login' | 'register'>('login');
  const [form, setForm] = useState({ username: '', email: '', displayName: '', password: '', confirm: '' });
  const [error, setError] = useState('');
  const navigate = useNavigate();
  const { user } = useAuth();

  const loginMutation = trpc.localAuth.login.useMutation({
    onSuccess: (data) => {
      localStorage.setItem('local_auth_token', data.token);
      window.location.href = '/';
    },
    onError: (err) => setError(err.message),
  });

  const registerMutation = trpc.localAuth.register.useMutation({
    onSuccess: (data) => {
      localStorage.setItem('local_auth_token', data.token);
      window.location.href = '/';
    },
    onError: (err) => setError(err.message),
  });

  if (user) {
    navigate('/');
    return null;
  }

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    setError('');
    if (mode === 'register') {
      if (form.password !== form.confirm) { setError('两次密码不一致'); return; }
      if (form.password.length < 6) { setError('密码至少6个字符'); return; }
      registerMutation.mutate({
        username: form.username,
        email: form.email,
        displayName: form.displayName,
        password: form.password,
      });
    } else {
      loginMutation.mutate({ username: form.username, password: form.password });
    }
  };

  const isPending = loginMutation.isPending || registerMutation.isPending;

  return (
    <Layout>
      <section className="min-h-screen flex items-center justify-center pt-[4.5rem]">
        <div className="container-kairo max-w-md">
          <div className="text-center mb-10">
            <Link to="/" className="font-prata text-[2rem] text-white">Kairos.</Link>
            <p className="font-dm text-[0.875rem] text-kairo-mid-gray mt-2">
              {mode === 'login' ? '欢迎回来' : '创建新账户'}
            </p>
          </div>

          {/* OAuth */}
          <a href={getOAuthUrl()}
            className="w-full flex items-center justify-center gap-3 bg-kairo-card-gray border border-kairo-border-gray rounded-[0.75rem] px-4 py-3 font-dm text-[0.875rem] text-white hover:bg-kairo-border-gray transition-colors mb-6">
            <svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.5"><circle cx="12" cy="8" r="4" /><path d="M4 20c0-4 4-6 8-6s8 2 8 6" /></svg>
            使用 Kimi OAuth 登录
          </a>

          <div className="flex items-center gap-4 mb-6">
            <div className="flex-1 h-px bg-kairo-border-gray" />
            <span className="font-mono text-[0.65rem] uppercase text-kairo-mid-gray tracking-[0.05em]">或使用用户名</span>
            <div className="flex-1 h-px bg-kairo-border-gray" />
          </div>

          {error && (
            <div className="bg-kairo-red-accent/10 border border-kairo-red-accent rounded-[0.5rem] p-3 mb-4">
              <p className="font-dm text-[0.875rem] text-kairo-red-accent">{error}</p>
            </div>
          )}

          <form onSubmit={handleSubmit} className="space-y-4">
            <div>
              <label className="font-mono text-[0.75rem] uppercase text-kairo-mid-gray tracking-[0.05em] mb-1.5 block">用户名</label>
              <input type="text" required value={form.username} onChange={(e) => setForm({ ...form, username: e.target.value })}
                className="w-full bg-kairo-card-gray border border-kairo-border-gray rounded-[0.75rem] px-4 py-3 font-dm text-[0.875rem] text-white placeholder-kairo-mid-gray focus:border-white focus:outline-none transition-colors" placeholder="输入用户名" />
            </div>

            {mode === 'register' && (
              <>
                <div>
                  <label className="font-mono text-[0.75rem] uppercase text-kairo-mid-gray tracking-[0.05em] mb-1.5 block">邮箱</label>
                  <input type="email" required value={form.email} onChange={(e) => setForm({ ...form, email: e.target.value })}
                    className="w-full bg-kairo-card-gray border border-kairo-border-gray rounded-[0.75rem] px-4 py-3 font-dm text-[0.875rem] text-white placeholder-kairo-mid-gray focus:border-white focus:outline-none transition-colors" placeholder="your@email.com" />
                </div>
                <div>
                  <label className="font-mono text-[0.75rem] uppercase text-kairo-mid-gray tracking-[0.05em] mb-1.5 block">昵称</label>
                  <input type="text" required value={form.displayName} onChange={(e) => setForm({ ...form, displayName: e.target.value })}
                    className="w-full bg-kairo-card-gray border border-kairo-border-gray rounded-[0.75rem] px-4 py-3 font-dm text-[0.875rem] text-white placeholder-kairo-mid-gray focus:border-white focus:outline-none transition-colors" placeholder="显示名称" />
                </div>
              </>
            )}

            <div>
              <label className="font-mono text-[0.75rem] uppercase text-kairo-mid-gray tracking-[0.05em] mb-1.5 block">密码</label>
              <input type="password" required value={form.password} onChange={(e) => setForm({ ...form, password: e.target.value })}
                className="w-full bg-kairo-card-gray border border-kairo-border-gray rounded-[0.75rem] px-4 py-3 font-dm text-[0.875rem] text-white placeholder-kairo-mid-gray focus:border-white focus:outline-none transition-colors" placeholder="输入密码" />
            </div>

            {mode === 'register' && (
              <div>
                <label className="font-mono text-[0.75rem] uppercase text-kairo-mid-gray tracking-[0.05em] mb-1.5 block">确认密码</label>
                <input type="password" required value={form.confirm} onChange={(e) => setForm({ ...form, confirm: e.target.value })}
                  className="w-full bg-kairo-card-gray border border-kairo-border-gray rounded-[0.75rem] px-4 py-3 font-dm text-[0.875rem] text-white placeholder-kairo-mid-gray focus:border-white focus:outline-none transition-colors" placeholder="再次输入密码" />
              </div>
            )}

            <button type="submit" disabled={isPending}
              className="w-full bg-white text-kairo-black font-prata text-[0.875rem] font-medium px-6 py-3 rounded-[1.25rem] hover:bg-kairo-warm-gray transition-colors disabled:opacity-50 mt-2">
              {isPending ? '处理中...' : mode === 'login' ? '登录' : '注册'}
            </button>
          </form>

          <div className="text-center mt-6">
            <button onClick={() => { setMode(mode === 'login' ? 'register' : 'login'); setError(''); }}
              className="font-dm text-[0.875rem] text-kairo-mid-gray hover:text-white transition-colors">
              {mode === 'login' ? '还没有账户？去注册' : '已有账户？去登录'}
            </button>
          </div>

          <div className="mt-8 pt-6 border-t border-kairo-border-gray">
            <p className="font-mono text-[0.65rem] uppercase text-kairo-mid-gray tracking-[0.05em] text-center">
              登录即表示同意使用条款 | 10次密码错误将锁定账户30分钟
            </p>
          </div>
        </div>
      </section>
    </Layout>
  );
}
