"use client";

import Link from 'next/link';
import { useState } from 'react';
import { createClient } from '@/lib/supabase-browser';
import { useRouter } from 'next/navigation';

export default function SignupPage() {
  const [name, setName] = useState('');
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [isLoading, setIsLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [success, setSuccess] = useState(false);
  const router = useRouter();
  const supabase = createClient();

  const handleSignup = async (e: React.FormEvent) => {
    e.preventDefault();
    setIsLoading(true);
    setError(null);
    setSuccess(false);

    try {
      const { data, error } = await supabase.auth.signUp({
        email,
        password,
        options: {
          data: {
            full_name: name,
          },
        },
      });

      if (error) {
        throw error;
      }

      setSuccess(true);
      // Opcional: Redirecionar após alguns segundos ou aguardar confirmação de email
      // router.push('/profile');
    } catch (err: any) {
      setError(err.message || 'Falha ao criar conta. Verifique os dados.');
    } finally {
      setIsLoading(false);
    }
  };

  if (success) {
    return (
      <div className="mb-10 text-center">
        <div className="mx-auto mb-6 flex h-16 w-16 items-center justify-center rounded-full bg-green-50 text-green-500">
          <svg className="h-8 w-8" fill="none" viewBox="0 0 24 24" stroke="currentColor">
            <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M5 13l4 4L19 7" />
          </svg>
        </div>
        <h2 className="text-3xl font-black text-black">Conta Criada!</h2>
        <p className="mt-4 text-gray-500 mb-8">
          Sua conta foi criada com sucesso. Verifique seu e-mail para confirmar a conta se necessário, ou faça login.
        </p>
        <Link 
          href="/login"
          className="w-full inline-block rounded-xl bg-black px-6 py-4 font-bold text-white shadow-xl transition-all hover:bg-gray-900 active:scale-95"
        >
          Fazer Login
        </Link>
      </div>
    );
  }

  return (
    <>
      <div className="mb-10 text-center lg:text-left">
        <h2 className="text-3xl font-serif text-black">Criar Conta</h2>
        <p className="mt-2 text-neutral-500 font-light">Junte-se à exclusividade hoje mesmo.</p>
      </div>

      <form onSubmit={handleSignup} className="space-y-6">
        {error && (
          <div className="rounded-sm bg-red-50 p-4 text-sm font-medium text-red-600 border border-red-100">
            {error}
          </div>
        )}

        <div className="space-y-2">
          <label className="text-xs font-bold tracking-widest uppercase text-neutral-500" htmlFor="name">
            Nome Completo
          </label>
          <input
            id="name"
            type="text"
            value={name}
            onChange={(e) => setName(e.target.value)}
            className="w-full border-b border-neutral-300 bg-transparent px-0 py-3 font-medium text-black transition-colors focus:border-black focus:outline-none"
            placeholder="Seu nome"
            required
          />
        </div>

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
          <label className="text-xs font-bold tracking-widest uppercase text-neutral-500" htmlFor="password">
            Senha
          </label>
          <input
            id="password"
            type="password"
            value={password}
            onChange={(e) => setPassword(e.target.value)}
            className="w-full border-b border-neutral-300 bg-transparent px-0 py-3 font-medium text-black transition-colors focus:border-black focus:outline-none"
            placeholder="Mínimo 6 caracteres"
            minLength={6}
            required
          />
        </div>

        <button
          type="submit"
          disabled={isLoading}
          className="w-full bg-black py-4 text-sm font-medium tracking-widest uppercase text-white transition-all hover:bg-neutral-800 disabled:opacity-50 disabled:cursor-not-allowed mt-8"
        >
          {isLoading ? 'Criando conta...' : 'Criar Conta'}
        </button>
      </form>

      <p className="mt-8 text-center text-sm font-medium text-neutral-500">
        Já tem uma conta?{' '}
        <Link href="/login" className="font-medium text-black hover:underline tracking-widest uppercase text-xs">
          Acessar
        </Link>
      </p>
    </>
  );
}
