// ...existing code...
'use client';
import React, { useState } from 'react';
import { useRouter } from 'next/navigation';
import { supabase } from '../lib/SupabaseClient';

export default function Home() {
  const router = useRouter();
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');

  const handleLogin = async (event) => {
    event.preventDefault()
    const { error } = await supabase.auth.signInWithOAuth({
      provider: "google",
      options: {
        redirectTo: "http://localhost:3000/bookmarks/Add"
      },
    });
      console.log("OAuth RESPONSE:", data, error);
    // if (error) console.error(error.message);
  };

  return (
    <main className="min-h-screen bg-black text-white flex items-center justify-center p-6">
      <div className="w-full max-w-3xl bg-white/5 border border-white/10 rounded-2xl p-8 flex flex-col md:flex-row gap-8">
        {/* Welcome box */}
        <section className="flex-1 flex flex-col items-center justify-center text-center px-6">
          <svg className="w-16 h-16 text-white mb-4" viewBox="0 0 24 24" fill="none" stroke="currentColor" aria-hidden>
            <path strokeWidth="1.5" strokeLinecap="round" strokeLinejoin="round" d="M5 3v18l7-5 7 5V3z" />
          </svg>
          <h1 className="text-2xl font-semibold">Welcome to Smart Bookmarks</h1>
          <p className="mt-2 text-sm text-white/80 max-w-xs">
            A simple bookmarks manager — save, organize and revisit your favorite links quickly.
          </p>
          <div className="mt-4 flex gap-4 text-sm text-white/80">
            <div className="flex items-center gap-2">
              <svg className="w-5 h-5" viewBox="0 0 24 24" fill="none" stroke="currentColor"><path strokeWidth="1.5" strokeLinecap="round" strokeLinejoin="round" d="M12 4a4 4 0 110 8 4 4 0 010-8z"/><path strokeWidth="1.5" strokeLinecap="round" strokeLinejoin="round" d="M6 20v-1a4 4 0 014-4h4a4 4 0 014 4v1"/></svg>
              <span>Easy to use</span>
            </div>
            <div className="flex items-center gap-2">
              <svg className="w-5 h-5" viewBox="0 0 24 24" fill="none" stroke="currentColor"><path strokeWidth="1.5" strokeLinecap="round" strokeLinejoin="round" d="M3 7h18M3 12h18M3 17h18"/></svg>
              <span>Organize links</span>
            </div>
          </div>
        </section>

        {/* Login form */}
        <section className="w-full max-w-md flex items-center justify-center px-6">
          <form onSubmit={handleLogin} className="w-full">
       
            <button
              type="submit"
              className="w-full px-4 py-3 bg-white text-black rounded-md font-semibold hover:opacity-95"
            >
              Login
            </button>

            <div className="pt-3 text-center text-sm text-white/70">
              Demo access — <button type="button" onClick={() => router.push('/bookmarks')} className="underline">try demo</button>
            </div>
          </form>
        </section>
      </div>
    </main>
  );
}
