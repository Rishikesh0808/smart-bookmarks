'use client';
import React, { useState, useEffect, useRef } from 'react';
import { supabase } from '../../../lib/SupabaseClient';
import toast, { Toaster } from 'react-hot-toast';

export default function Add() {
  const [title, setTitle] = useState('');
  const [url, setUrl] = useState('');
  const [comments, setComments] = useState('');
  const [bookmarks, setBookmarks] = useState([]);
  const [loading, setLoading] = useState(false);
  const [userId, setUserId] = useState(null);

  const channelRef = useRef(null);

  /* ---------------- AUTH + INITIAL FETCH ---------------- */
  useEffect(() => {
    (async () => {
      const { data, error } = await supabase.auth.getUser();
      if (error) return toast.error('Failed to fetch user.');
      const uid = data?.user?.id ?? null;
      setUserId(uid);
      if (uid) fetchBookmarks(uid);
    })();
  }, []);

  /* ---------------- REALTIME ---------------- */
  useEffect(() => {
    if (!userId || channelRef.current) return;

    const channel = supabase
      .channel(`bookmarks-${userId}`)
      .on(
        'postgres_changes',
        {
          event: '*',
          schema: 'public',
          table: 'bookmarks',
          // filter removed for Realtime DELETE
        },
        (payload) => {
          console.log('Realtime payload:', payload);

          const event = payload.eventType ?? payload.event ?? payload.type;
          const inserted = payload.new ?? payload.record ?? null;
          const deleted = payload.old ?? null;
          const rec = inserted ?? deleted;
          if (!rec) return;

          // Only update UI for current user
          if (String(rec.user_id) !== String(userId)) return;
          const recId = String(rec.id);

          if (event === 'INSERT') {
            setBookmarks((prev) =>
              prev.some((b) => String(b.id) === recId) ? prev : [rec, ...prev]
            );
          } else if (event === 'UPDATE') {
            setBookmarks((prev) =>
              prev.map((b) => (String(b.id) === recId ? rec : b))
            );
          } else if (event === 'DELETE') {
            console.log('Realtime DELETE received for id:', recId);
            setBookmarks((prev) =>
              prev.filter((b) => String(b.id) !== recId)
            );
          }
        }
      )
      .subscribe(({ status, error }) => {
        console.log('Realtime channel status:', status, error);
        if (error) toast.error('Realtime subscription error');
      });

    channelRef.current = channel;

    return () => {
      if (channelRef.current) {
        supabase.removeChannel(channelRef.current);
        channelRef.current = null;
      }
    };
  }, [userId]);

  /* ---------------- FETCH ---------------- */
  const fetchBookmarks = async (uid) => {
    setLoading(true);
    const { data, error } = await supabase
      .from('bookmarks')
      .select('*')
      .eq('user_id', uid)
      .order('created_at', { ascending: false });

    if (!error) setBookmarks(data ?? []);
    else toast.error('Failed to fetch bookmarks.');
    setLoading(false);
  };

  /* ---------------- HELPERS ---------------- */
  const normalizeUrl = (u) =>
    u.startsWith('http://') || u.startsWith('https://') ? u : `https://${u}`;

  /* ---------------- ADD ---------------- */
  const handleSubmit = async (e) => {
    e.preventDefault();
    if (!userId) return toast.error('User not found.');

    const cleanUrl = normalizeUrl(url.trim());
    if (!title.trim() || !cleanUrl) return toast.error('Title & URL required!');

    setLoading(true);
    const { error } = await supabase.from('bookmarks').insert({
      user_id: userId,
      title: title.trim(),
      url: cleanUrl,
      comments: comments.trim(),
    });
    setLoading(false);

    if (!error) {
      setTitle('');
      setUrl('');
      setComments('');
      toast.success('Bookmark added successfully!', { id: 'bookmark-add' });
    } else {
      toast.error('Failed to add bookmark.');
    }
  };

  /* ---------------- DELETE ---------------- */
  const handleDelete = async (id) => {
    const prev = bookmarks;
    setBookmarks((p) => p.filter((b) => String(b.id) !== String(id)));

    const { data, error } = await supabase
      .from('bookmarks')
      .delete()
      .select()
      .eq('id', id);

    if (error) {
      console.error('Delete error:', error);
      toast.error('Failed to delete bookmark.');
      setBookmarks(prev);
    } else {
      console.log('Delete response data:', data);
      toast.success('Bookmark deleted!');
    }
  };

  /* ---------------- UI HELPERS ---------------- */
  const getDomain = (u) => {
    try {
      return new URL(u).hostname.replace('www.', '');
    } catch {
      return u;
    }
  };

  const BookmarkItem = ({ b }) => (
    <li className="flex gap-4 items-start p-4 bg-gradient-to-r from-slate-800/60 to-slate-900/60 border border-slate-700 rounded-2xl shadow-lg hover:scale-[1.01] transition-transform">
      <div className="flex-none w-14 h-14 rounded-lg bg-gradient-to-b from-indigo-500 to-pink-500 flex items-center justify-center text-white font-semibold shadow">
        {(b.title || 'B').slice(0, 1).toUpperCase()}
      </div>
      <div className="flex-1 min-w-0">
        <a
          href={b.url}
          target="_blank"
          rel="noopener noreferrer"
          className="block text-sm font-semibold text-white truncate hover:underline"
        >
          {b.title}
        </a>
        <div className="flex items-center gap-3 mt-1">
          <span className="text-xs text-slate-300/80 bg-slate-800/40 px-2 py-1 rounded-full">
            {getDomain(b.url)}
          </span>
          <span className="text-xs text-slate-400">
            {new Date(b.created_at).toLocaleDateString()}
          </span>
        </div>
        {b.comments && (
          <p className="text-sm text-slate-300 mt-3 line-clamp-3">{b.comments}</p>
        )}
      </div>
      <div className="flex flex-col items-end gap-2">
        <button
          onClick={() => handleDelete(b.id)}
          className="text-sm px-3 py-1 rounded-md border border-rose-600 text-rose-300 hover:bg-rose-600/10"
        >
          Delete
        </button>
      </div>
    </li>
  );

  /* ---------------- RENDER ---------------- */
  return (
    <main className="min-h-screen bg-gradient-to-b from-slate-900 via-black to-slate-900 text-white py-12 px-6">
      <Toaster position="top-right" reverseOrder={false} />
      <div className="mx-auto max-w-6xl">
        <header className="flex items-center justify-between mb-10">
          <div className="flex items-center gap-4">
            <div className="w-14 h-14 rounded-2xl bg-gradient-to-br from-indigo-500 to-rose-500 flex items-center justify-center shadow-xl">
              <svg
                className="w-7 h-7 text-white"
                viewBox="0 0 24 24"
                fill="none"
                stroke="currentColor"
              >
                <path
                  d="M5 3v18l7-5 7 5V3z"
                  strokeWidth="1.4"
                  strokeLinecap="round"
                  strokeLinejoin="round"
                />
              </svg>
            </div>
            <div>
              <h1 className="text-2xl font-bold tracking-tight">Smart Bookmarks</h1>
              <p className="text-sm text-slate-300">
                Beautifully save and manage your favorite links.
              </p>
            </div>
          </div>
        </header>

        <div className="grid grid-cols-1 md:grid-cols-3 gap-8">
          <section className="md:col-span-1 bg-gradient-to-tr from-slate-800/60 to-slate-900/60 border border-slate-700 rounded-3xl p-6 shadow-xl">
            <form onSubmit={handleSubmit} className="space-y-4">
              <input
                value={title}
                onChange={(e) => setTitle(e.target.value)}
                placeholder="Title"
                className="w-full px-4 py-3 rounded-xl bg-slate-800 border border-slate-700"
              />
              <input
                value={url}
                onChange={(e) => setUrl(e.target.value)}
                placeholder="URL"
                className="w-full px-4 py-3 rounded-xl bg-slate-800 border border-slate-700"
              />
              <textarea
                value={comments}
                onChange={(e) => setComments(e.target.value)}
                placeholder="Comments"
                rows={4}
                className="w-full px-4 py-3 rounded-xl bg-slate-800 border border-slate-700"
              />
              <button
                disabled={loading}
                className="w-full bg-emerald-400 hover:bg-emerald-500 text-black font-semibold py-3 rounded-xl"
              >
                {loading ? 'Saving…' : 'Add Bookmark'}
              </button>
            </form>
          </section>

          <section className="md:col-span-2 bg-gradient-to-tr from-slate-800/50 to-slate-900/40 border border-slate-700 rounded-3xl p-6 shadow-xl">
            <ul className="space-y-4">
              {bookmarks.map((b) => (
                <BookmarkItem key={b.id} b={b} />
              ))}
            </ul>
          </section>
        </div>
      </div>
    </main>
  );
}
