'use client';

import React, { useState, useEffect, useRef } from 'react';
import { createClient } from '@/lib/supabase/client';
import { useAuth } from '@/components/auth/AuthProvider';
import Link from 'next/link';
import { 
  Star, 
  Bookmark, 
  RefreshCw, 
  Maximize2, 
  Minimize2, 
  ExternalLink, 
  Share2, 
  Eye, 
  Sparkles, 
  Check, 
  MessageSquare, 
  Send, 
  User, 
  ShieldAlert,
  ChevronLeft,
  Tag
} from 'lucide-react';

interface AppData {
  id: string;
  app_slug: string;
  owner_id: string;
  owner_username: string;
  title: string;
  description: string | null;
  category: string;
  sandbox_url: string;
  sandbox_type: string;
  cover_image_url: string | null;
  html_content: string | null;
  stars_count: number;
  views_count: number;
  tags: string[] | null;
  created_at: string;
  updated_at: string;
}

interface Comment {
  id: string;
  user_id: string;
  user_username: string;
  comment_text: string;
  created_at: string;
}

export function NativeInlineRunner({ appData, initialIsStarred = false, initialIsBookmarked = false }: { 
  appData: AppData; 
  initialIsStarred?: boolean; 
  initialIsBookmarked?: boolean; 
}) {
  const { user } = useAuth();
  const supabase = createClient();
  const iframeRef = useRef<HTMLIFrameElement>(null);

  const [isStarred, setIsStarred] = useState(initialIsStarred);
  const [starsCount, setStarsCount] = useState(appData.stars_count || 0);
  const [isBookmarked, setIsBookmarked] = useState(initialIsBookmarked);
  const [isFullscreen, setIsFullscreen] = useState(false);
  const [copied, setCopied] = useState(false);
  const [loading, setLoading] = useState(true);

  const [comments, setComments] = useState<Comment[]>([]);
  const [newComment, setNewComment] = useState('');
  const [postingComment, setPostingComment] = useState(false);

  // Check initial star & bookmark state if logged in
  useEffect(() => {
    if (!user) return;

    async function checkState() {
      const [{ data: star }, { data: bookmark }] = await Promise.all([
        supabase.from('app_stars').select('id').eq('app_id', appData.id).eq('user_id', user!.id).single(),
        supabase.from('app_bookmarks').select('id').eq('app_id', appData.id).eq('user_id', user!.id).single()
      ]);
      if (star) setIsStarred(true);
      if (bookmark) setIsBookmarked(true);
    }
    checkState();
  }, [user, appData.id]);

  // Increment view count on mount
  useEffect(() => {
    supabase.rpc('increment_app_views', { p_app_id: appData.id });
  }, [appData.id]);

  // Load comments
  useEffect(() => {
    async function loadComments() {
      const { data } = await supabase
        .from('app_comments')
        .select('*')
        .eq('app_id', appData.id)
        .order('created_at', { ascending: false });
      if (data) setComments(data as Comment[]);
    }
    loadComments();
  }, [appData.id]);

  const handleStarToggle = async () => {
    if (!user) {
      alert('Please sign in to favorite this app.');
      return;
    }

    if (isStarred) {
      setIsStarred(false);
      setStarsCount(prev => Math.max(0, prev - 1));
      await supabase.rpc('unstar_app', { p_app_id: appData.id });
    } else {
      setIsStarred(true);
      setStarsCount(prev => prev + 1);
      await supabase.rpc('star_app', { p_app_id: appData.id });
    }
  };

  const handleBookmarkToggle = async () => {
    if (!user) {
      alert('Please sign in to bookmark this app.');
      return;
    }

    const prev = isBookmarked;
    setIsBookmarked(!prev);

    const { data, error } = await supabase.rpc('toggle_app_bookmark', { p_app_id: appData.id });
    if (error) {
      console.error('Bookmark error:', error);
      setIsBookmarked(prev);
    }
  };

  const handleRefreshIframe = () => {
    setLoading(true);
    if (iframeRef.current) {
      iframeRef.current.src = iframeRef.current.src;
    }
  };

  const handleShare = () => {
    navigator.clipboard.writeText(window.location.href);
    setCopied(true);
    setTimeout(() => setCopied(false), 2000);
  };

  const handlePostComment = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!user || !newComment.trim()) return;

    setPostingComment(true);
    const username = user.user_metadata?.username || user.email?.split('@')[0] || 'User';

    const { data, error } = await supabase
      .from('app_comments')
      .insert({
        app_id: appData.id,
        user_id: user.id,
        user_username: username,
        comment_text: newComment.trim(),
      })
      .select()
      .single();

    if (!error && data) {
      setComments(prev => [data as Comment, ...prev]);
      setNewComment('');
    }
    setPostingComment(false);
  };

  const activeSandboxUrl = appData.sandbox_url || `https://${appData.app_slug}.galx.ai`;

  return (
    <div className={`w-full flex flex-col min-h-screen bg-[#08090c] text-slate-100 ${isFullscreen ? 'fixed inset-0 z-50 p-0' : ''}`}>
      {/* Top Controls Toolbar */}
      <div className="w-full bg-slate-900/90 backdrop-blur-md border-b border-slate-800 px-4 sm:px-6 py-3 flex items-center justify-between gap-4 sticky top-0 z-30">
        <div className="flex items-center gap-3 min-w-0">
          <Link 
            href="/explore" 
            className="p-1.5 rounded-lg bg-slate-800 hover:bg-slate-700 text-slate-400 hover:text-slate-100 transition-colors"
            title="Back to Explore"
          >
            <ChevronLeft className="w-4 h-4" />
          </Link>
          <div className="flex flex-col min-w-0">
            <div className="flex items-center gap-2">
              <h1 className="text-sm sm:text-base font-black tracking-tight text-slate-100 truncate">
                {appData.title}
              </h1>
              <span className="px-2 py-0.5 rounded-full bg-amber-500/10 border border-amber-500/30 text-amber-400 text-[10px] font-bold uppercase tracking-wider hidden sm:inline-block">
                {appData.category}
              </span>
            </div>
            <span className="text-[11px] text-slate-400 truncate">
              Shipped by <span className="text-amber-400 font-bold">@{appData.owner_username}</span>
            </span>
          </div>
        </div>

        {/* Action Controls */}
        <div className="flex items-center gap-2 shrink-0">
          {/* Favorite Button */}
          <button
            onClick={handleStarToggle}
            className={`px-3 py-1.5 rounded-xl border text-xs font-bold flex items-center gap-1.5 transition-all ${
              isStarred
                ? 'bg-rose-500/20 text-rose-400 border-rose-500/40 shadow-lg shadow-rose-500/10'
                : 'bg-slate-800/80 text-slate-400 border-slate-700 hover:text-rose-400 hover:border-rose-500/30'
            }`}
          >
            <Star className={`w-3.5 h-3.5 ${isStarred ? 'fill-rose-400 text-rose-400' : ''}`} />
            <span>{starsCount}</span>
          </button>

          {/* Bookmark Button */}
          <button
            onClick={handleBookmarkToggle}
            className={`px-3 py-1.5 rounded-xl border text-xs font-bold flex items-center gap-1.5 transition-all ${
              isBookmarked
                ? 'bg-amber-500/20 text-amber-400 border-amber-500/40 shadow-lg shadow-amber-500/10'
                : 'bg-slate-800/80 text-slate-400 border-slate-700 hover:text-amber-400 hover:border-amber-500/30'
            }`}
          >
            <Bookmark className={`w-3.5 h-3.5 ${isBookmarked ? 'fill-amber-400 text-amber-400' : ''}`} />
            <span className="hidden sm:inline">{isBookmarked ? 'Saved' : 'Bookmark'}</span>
          </button>

          {/* Refresh Iframe */}
          <button
            onClick={handleRefreshIframe}
            className="p-2 rounded-xl bg-slate-800/80 border border-slate-700 text-slate-400 hover:text-slate-100 hover:bg-slate-700 transition-colors"
            title="Refresh Sandbox"
          >
            <RefreshCw className={`w-3.5 h-3.5 ${loading ? 'animate-spin text-amber-400' : ''}`} />
          </button>

          {/* Share Button */}
          <button
            onClick={handleShare}
            className="p-2 rounded-xl bg-slate-800/80 border border-slate-700 text-slate-400 hover:text-slate-100 hover:bg-slate-700 transition-colors relative"
            title="Share Experiment"
          >
            {copied ? <Check className="w-3.5 h-3.5 text-emerald-400" /> : <Share2 className="w-3.5 h-3.5" />}
          </button>

          {/* External Tab */}
          <a
            href={activeSandboxUrl}
            target="_blank"
            rel="noopener noreferrer"
            className="p-2 rounded-xl bg-slate-800/80 border border-slate-700 text-slate-400 hover:text-slate-100 hover:bg-slate-700 transition-colors"
            title="Open in new tab"
          >
            <ExternalLink className="w-3.5 h-3.5" />
          </a>

          {/* Fullscreen Toggle */}
          <button
            onClick={() => setIsFullscreen(!isFullscreen)}
            className="p-2 rounded-xl bg-amber-500/10 border border-amber-500/30 text-amber-400 hover:bg-amber-500/20 transition-colors hidden sm:flex"
            title={isFullscreen ? 'Exit Fullscreen' : 'Fullscreen'}
          >
            {isFullscreen ? <Minimize2 className="w-3.5 h-3.5" /> : <Maximize2 className="w-3.5 h-3.5" />}
          </button>
        </div>
      </div>

      {/* Main Sandbox Viewport */}
      <div className={`w-full relative flex-1 bg-black overflow-hidden ${isFullscreen ? 'h-full' : 'h-[650px] min-h-[500px]'}`}>
        {loading && (
          <div className="absolute inset-0 z-20 bg-[#08090c]/90 backdrop-blur-md flex flex-col items-center justify-center gap-3">
            <div className="w-12 h-12 rounded-2xl bg-gradient-to-tr from-amber-500 to-orange-500 flex items-center justify-center animate-bounce shadow-xl shadow-amber-500/20">
              <Sparkles className="w-6 h-6 text-slate-950" />
            </div>
            <span className="text-xs font-bold text-slate-300 tracking-wider">Loading Sandbox Page...</span>
          </div>
        )}

        {appData.sandbox_type === 'html_bundle' && appData.html_content ? (
          <iframe
            ref={iframeRef}
            srcDoc={appData.html_content}
            onLoad={() => setLoading(false)}
            className="w-full h-full border-0"
            sandbox="allow-scripts allow-same-origin allow-popups allow-forms"
            title={appData.title}
          />
        ) : (
          <iframe
            ref={iframeRef}
            src={activeSandboxUrl}
            onLoad={() => setLoading(false)}
            className="w-full h-full border-0"
            sandbox="allow-scripts allow-same-origin allow-popups allow-forms"
            title={appData.title}
          />
        )}
      </div>

      {/* App Information & Comments Section */}
      {!isFullscreen && (
        <div className="max-w-7xl w-full mx-auto px-4 sm:px-8 py-8 grid grid-cols-1 lg:grid-cols-3 gap-8">
          {/* Left Metadata Column */}
          <div className="lg:col-span-2 space-y-6">
            <div className="bg-slate-900/60 border border-slate-800/80 rounded-2xl p-6 space-y-4 backdrop-blur-xl">
              <div className="flex items-center justify-between">
                <h2 className="text-xl font-black text-slate-100">About this Experiment</h2>
                <div className="flex items-center gap-4 text-xs text-slate-400">
                  <span className="flex items-center gap-1.5">
                    <Eye className="w-3.5 h-3.5 text-amber-400" />
                    {appData.views_count + 1} views
                  </span>
                  <span className="flex items-center gap-1.5">
                    <Star className="w-3.5 h-3.5 text-rose-400" />
                    {starsCount} stars
                  </span>
                </div>
              </div>

              <p className="text-sm text-slate-300 leading-relaxed">
                {appData.description || 'No detailed description provided for this curated experiment.'}
              </p>

              {appData.tags && appData.tags.length > 0 && (
                <div className="flex flex-wrap items-center gap-2 pt-2 border-t border-slate-800/80">
                  <Tag className="w-3.5 h-3.5 text-slate-500" />
                  {appData.tags.map((tag) => (
                    <span key={tag} className="px-2.5 py-1 rounded-lg bg-slate-800 border border-slate-700 text-xs font-semibold text-slate-300">
                      #{tag}
                    </span>
                  ))}
                </div>
              )}
            </div>

            {/* Discussion / Comments Block */}
            <div className="bg-slate-900/60 border border-slate-800/80 rounded-2xl p-6 space-y-6 backdrop-blur-xl">
              <div className="flex items-center justify-between">
                <h3 className="text-lg font-bold text-slate-100 flex items-center gap-2">
                  <MessageSquare className="w-4 h-4 text-amber-400" />
                  <span>Discussion ({comments.length})</span>
                </h3>
              </div>

              {/* Add Comment Form */}
              {user ? (
                <form onSubmit={handlePostComment} className="flex gap-2">
                  <input
                    type="text"
                    value={newComment}
                    onChange={(e) => setNewComment(e.target.value)}
                    placeholder="Leave a comment or feedback on this experiment..."
                    className="flex-1 px-4 py-2.5 rounded-xl bg-slate-950 border border-slate-800 text-sm text-slate-200 placeholder-slate-500 focus:outline-none focus:border-amber-500/50"
                  />
                  <button
                    type="submit"
                    disabled={postingComment || !newComment.trim()}
                    className="px-4 py-2.5 rounded-xl bg-amber-500 text-slate-950 font-bold text-xs hover:brightness-110 disabled:opacity-50 transition-all flex items-center gap-1.5"
                  >
                    <Send className="w-3.5 h-3.5" />
                    <span>Post</span>
                  </button>
                </form>
              ) : (
                <div className="p-4 rounded-xl bg-slate-950/60 border border-slate-800 text-center text-xs text-slate-400">
                  Please <Link href="/login" className="text-amber-400 font-bold hover:underline">sign in</Link> to participate in the discussion.
                </div>
              )}

              {/* Comments List */}
              <div className="space-y-3 pt-2">
                {comments.length === 0 ? (
                  <p className="text-xs text-slate-500 text-center py-4">No comments yet. Be the first to share your feedback!</p>
                ) : (
                  comments.map((comment) => (
                    <div key={comment.id} className="p-4 rounded-xl bg-slate-950/50 border border-slate-800/60 space-y-1">
                      <div className="flex items-center justify-between text-xs">
                        <span className="font-bold text-amber-400">@{comment.user_username}</span>
                        <span className="text-[10px] text-slate-500">
                          {new Date(comment.created_at).toLocaleDateString()}
                        </span>
                      </div>
                      <p className="text-xs text-slate-300">{comment.comment_text}</p>
                    </div>
                  ))
                )}
              </div>
            </div>
          </div>

          {/* Right Sidebar Metadata */}
          <div className="space-y-6">
            <div className="bg-slate-900/60 border border-slate-800/80 rounded-2xl p-6 space-y-4 backdrop-blur-xl">
              <h3 className="text-xs font-black uppercase tracking-wider text-slate-400">Curator & Sandbox Meta</h3>
              <div className="flex items-center gap-3">
                <div className="w-10 h-10 rounded-xl bg-gradient-to-tr from-amber-500 to-orange-500 flex items-center justify-center font-bold text-slate-950">
                  {appData.owner_username[0].toUpperCase()}
                </div>
                <div>
                  <div className="text-sm font-bold text-slate-100">@{appData.owner_username}</div>
                  <div className="text-[10px] text-amber-400 font-bold uppercase tracking-wider">Official Curator</div>
                </div>
              </div>

              <div className="pt-4 border-t border-slate-800/80 space-y-2 text-xs text-slate-400">
                <div className="flex justify-between">
                  <span>Sandbox Mode</span>
                  <span className="font-bold text-slate-200">{appData.sandbox_type}</span>
                </div>
                <div className="flex justify-between">
                  <span>Published Date</span>
                  <span className="font-bold text-slate-200">{new Date(appData.created_at).toLocaleDateString()}</span>
                </div>
                <div className="flex justify-between">
                  <span>Category</span>
                  <span className="font-bold text-amber-400">{appData.category}</span>
                </div>
              </div>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
