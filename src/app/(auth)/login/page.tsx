"use client";

import Link from 'next/link';
import { useState } from 'react';
import { createClient } from '@/lib/supabase-browser';

export default function LoginPage() {
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [isLoading, setIsLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const supabase = createClient();

  const handleLogin = async (e: React.FormEvent) => {
    e.preventDefault();
    setIsLoading(true);
    setError(null);

    try {
      const { error } = await supabase.auth.signInWithPassword({
        email,
        password,
      });

      if (error) {
        throw error;
      }

      if (email.toLowerCase() === 'admin@antigravity.com') {
        window.location.href = '/admin';
      } else {
        window.location.href = '/account';
      }
    } catch (err: any) {
      setError(err?.message || 'Falha ao fazer login. Verifique suas credenciais.');
    } finally {
      setIsLoading(false);
    }
  };

  return (
    <>
      <div className="mb-10 text-center lg:text-left">
        <h2 className="text-3xl font-serif text-black">Acessar Conta</h2>
        <p className="mt-2 text-neutral-500 font-light">Informe suas credenciais para continuar.</p>
      </div>

      <form onSubmit={handleLogin} className="space-y-6">
        {error && (
          <div className="rounded-xl bg-red-50 p-4 text-sm font-medium text-red-600 border border-red-100">
            {error}
          </div>
        )}

        <div className="space-y-2">
          <label className="text-xs font-bold tracking-widest uppercase text-neutral-500" htmlFor="email">
            E-mail
          </label>
          <input
            id="email"
            type="email"
            value={email}
            onChange={(e) => setEmail(e.target.value)}
            className="w-full border-b border-neutral-300 bg-transparent px-0 py-3 font-medium text-black transition-colors focus:border-black focus:outline-none"
            placeholder="seu@email.com"
            required
          />
        </div>

        <div className="space-y-2">
          <div className="flex items-center justify-between">
            <label className="text-xs font-bold tracking-widest uppercase text-neutral-500" htmlFor="password">
              Senha
            </label>
            <Link href="/recover" className="text-xs font-medium text-neutral-400 hover:text-black transition-colors">
              Esqueci a senha
            </Link>
          </div>
          <input
            id="password"
            type="password"
            value={password}
            onChange={(e) => setPassword(e.target.value)}
            className="w-full border-b border-neutral-300 bg-transparent px-0 py-3 font-medium text-black transition-colors focus:border-black focus:outline-none"
            placeholder="••••••••"
            required
          />
        </div>

        <button
          type="submit"
          disabled={isLoading}
          className="w-full bg-black py-4 text-sm font-medium tracking-widest uppercase text-white transition-all hover:bg-neutral-800 disabled:opacity-50 disabled:cursor-not-allowed mt-8"
        >
          {isLoading ? 'Entrando...' : 'Entrar'}
        </button>
      </form>

      <p className="mt-8 text-center text-sm font-medium text-gray-500">
        Não tem uma conta?{' '}
        <Link href="/signup" className="font-bold text-black hover:underline">
          Criar agora
        </Link>
      </p>
    </>
  );
}
