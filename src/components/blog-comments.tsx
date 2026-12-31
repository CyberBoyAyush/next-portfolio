"use client";

import { useState, useEffect, useRef } from "react";
import { MessageSquare, Send, Reply, X, BadgeCheck } from "lucide-react";

interface Comment {
  id: number;
  blogSlug: string;
  parentId: number | null;
  email: string;
  content: string;
  createdAt: Date | string;
  replies?: Comment[];
}

interface BlogCommentsProps {
  slug: string;
}

export default function BlogComments({ slug }: BlogCommentsProps) {
  const sectionRef = useRef<HTMLElement>(null);
  const [near, setNear] = useState(false);
  const [comments, setComments] = useState<Comment[]>([]);
  const [isLoading, setIsLoading] = useState(true);
  const [unavailable, setUnavailable] = useState(false);
  const [showForm, setShowForm] = useState(false);
  const [replyingTo, setReplyingTo] = useState<number | null>(null);
  const [email, setEmail] = useState("");
  const [content, setContent] = useState("");
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [error, setError] = useState("");

  useEffect(() => {
    const el = sectionRef.current;
    if (!el || typeof IntersectionObserver === "undefined") {
      setNear(true);
      return;
    }
    const observer = new IntersectionObserver(
      (entries) => {
        if (entries.some((e) => e.isIntersecting)) {
          setNear(true);
          observer.disconnect();
        }
      },
      { rootMargin: "400px" },
    );
    observer.observe(el);
    return () => observer.disconnect();
  }, []);

  useEffect(() => {
    if (!near) return;
    const controller = new AbortController();
    setUnavailable(false);
    fetch(`/api/blogs/${slug}/comments`, { signal: controller.signal })
      .then((res) => {
        if (!res.ok) throw new Error('Comments unavailable');
        return res.json();
      })
      .then((data) => {
        setComments(data.comments || []);
        setIsLoading(false);
      })
      .catch(() => {
        if (controller.signal.aborted) return;
        setUnavailable(true);
        setIsLoading(false);
      });
    return () => controller.abort();
  }, [slug, near]);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setError("");

    if (!email.trim() || !content.trim()) {
      setError("Email and comment are required");
      return;
    }

    setIsSubmitting(true);
    try {
      const response = await fetch(`/api/blogs/${slug}/comments`, {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
        },
        body: JSON.stringify({
          email: email.trim(),
          content: content.trim(),
          parentId: replyingTo || null,
        }),
      });

      if (!response.ok) {
        const data = await response.json();
        throw new Error(data.error || "Failed to submit comment");
      }

      const data = await response.json();

      if (replyingTo) {
        setComments((prev) =>
          prev.map((comment) =>
            comment.id === replyingTo
              ? {
                  ...comment,
                  replies: [...(comment.replies || []), data.comment],
                }
              : comment
          )
        );
      } else {
        setComments((prev) => [data.comment, ...prev]);
      }

      setEmail("");
      setContent("");
      setReplyingTo(null);
      setShowForm(false);
    } catch (err) {
      setError(err instanceof Error ? err.message : "Failed to submit comment");
    } finally {
      setIsSubmitting(false);
    }
  };

  if (unavailable) {
    return (
      <p className="discussion-note">
        Comments are temporarily unavailable. <a href="mailto:hi@aysh.me">Email Ayush instead</a>
      </p>
    );
  }

  return (
    <section ref={sectionRef} className="discussion w-full">
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 mb-8">
        <div className="flex items-center gap-3">
          <h2 className="text-3xl font-semibold">
            Comments
          </h2>
          <span className="discussion-count">
            {comments.length}
          </span>
        </div>
        {!showForm && (
          <button
            type="button"
            onClick={() => setShowForm(true)}
            className="story-action hover:scale-[1.02] active:scale-[0.98]"
          >
            <MessageSquare size={16} />
            <span>Write a comment</span>
          </button>
        )}
      </div>

      {showForm && (
        <form
          onSubmit={handleSubmit}
          className="comment-form rr-block mb-8 p-5 sm:p-8 rounded-xl enter"
        >
          <div className="flex items-center justify-between mb-8">
            <h3 className="text-xl font-bold">
              {replyingTo ? "Reply to Comment" : "Add a Comment"}
            </h3>
            <button
              type="button"
              onClick={() => {
                setShowForm(false);
                setReplyingTo(null);
                setEmail("");
                setContent("");
                setError("");
              }}
              aria-label="Close comment form"
              className="story-subtle p-2 rounded-full"
            >
              <X size={20} />
            </button>
          </div>

          {error && (
            <div role="alert" className="comment-error mb-6 p-4 rounded-lg text-sm font-medium enter">
              {error}
            </div>
          )}

          <div className="space-y-6">
            <div>
              <label className="caption mb-2" htmlFor="comment-email">
                Email <span>*</span>
              </label>
              <input
                type="email"
                value={email}
                onChange={(e) => setEmail(e.target.value)}
                required
                id="comment-email"
                placeholder="your.email@example.com"
              />
            </div>
            <div>
              <label className="caption mb-2" htmlFor="comment-content">
                Comment <span>*</span>
              </label>
              <textarea
                value={content}
                onChange={(e) => setContent(e.target.value)}
                required
                rows={4}
                id="comment-content"
                placeholder="Share your thoughts..."
              />
            </div>
            <div className="flex items-center gap-3 pt-2">
              <button
                type="submit"
                disabled={isSubmitting}
                className="story-action disabled:opacity-70 hover:scale-[1.02] active:scale-[0.98]"
              >
                {isSubmitting ? (
                  <>
                    <div className="w-4 h-4 border-2 border-current border-t-transparent rounded-full animate-spin" />
                    <span>Submitting...</span>
                  </>
                ) : (
                  <>
                    <Send size={16} />
                    <span>Post Comment</span>
                  </>
                )}
              </button>
              <button
                type="button"
                onClick={() => {
                  setShowForm(false);
                  setReplyingTo(null);
                  setEmail("");
                  setContent("");
                  setError("");
                }}
                className="story-subtle px-3 py-2.5 rounded-lg font-medium text-sm"
              >
                Cancel
              </button>
            </div>
          </div>
        </form>
      )}

      {isLoading ? (
        <div className="text-center py-12 text-(--muted)">
          <div className="inline-flex items-center gap-2">
            <div className="w-2 h-2 bg-current rounded-full animate-pulse" />
            <div className="w-2 h-2 bg-current rounded-full animate-pulse delay-75" />
            <div className="w-2 h-2 bg-current rounded-full animate-pulse delay-150" />
          </div>
          <p className="mt-3 text-sm">Loading comments...</p>
        </div>
      ) : comments.length === 0 ? (
        <div className="text-center py-12 px-4 rounded-xl border border-(--line) text-(--muted)">
          <MessageSquare size={32} className="mx-auto mb-3 opacity-50" />
          <p className="text-sm font-medium">No comments yet</p>
          <p className="text-xs mt-1">Be the first to share your thoughts!</p>
        </div>
      ) : (
        <div className="space-y-4">
          {comments.map((comment) => (
            <CommentItem
              key={comment.id}
              comment={comment}
              slug={slug}
              onReply={(id) => {
                setReplyingTo(id);
                setShowForm(true);
              }}
            />
          ))}
        </div>
      )}
    </section>
  );
}

function CommentItem({
  comment,
  slug,
  onReply,
}: {
  comment: Comment;
  slug: string;
  onReply: (id: number) => void;
}) {
  const isReply = !!comment.parentId;

  const formatDate = (date: Date | string) => {
    const d = typeof date === "string" ? new Date(date) : date;
    return d.toLocaleDateString("en-US", {
      year: "numeric",
      month: "short",
      day: "numeric",
      hour: "2-digit",
      minute: "2-digit",
    });
  };

  const maskEmail = (email: string) => {
    const [local, domain] = email.split("@");
    if (!local || !domain) return email;
    const maskedLocal = local.length > 2
      ? `${local[0]}${"*".repeat(local.length - 2)}${local[local.length - 1]}`
      : local;
    return `${maskedLocal}@${domain}`;
  };

  const isAuthor = comment.email.toLowerCase() === "hi@aysh.me";

  return (
    <div className={isReply ? "mt-6" : "py-6 sm:py-8 border-b border-(--line) last:border-0"}>
      <div className="flex items-start gap-3 sm:gap-4">
        <div className="comment-avatar" data-author={isAuthor}>
          {maskEmail(comment.email).charAt(0).toUpperCase()}
        </div>

        <div className="flex-1 min-w-0">
          <div className="flex items-center justify-between gap-4 mb-2">
            <div className="flex items-center gap-2 flex-wrap">
              <span className="text-sm font-semibold">
                {isAuthor ? "Ayush Sharma" : maskEmail(comment.email)}
              </span>
              {isAuthor && (
                <span className="author-stamp">
                  <BadgeCheck size={12} />
                  Author
                </span>
              )}
              <span className="text-xs text-(--muted)">
                {formatDate(comment.createdAt)}
              </span>
            </div>

            {!comment.parentId && (
              <button
                type="button"
                onClick={() => onReply(comment.id)}
                className="story-subtle flex items-center gap-1.5 text-xs font-medium"
              >
                <Reply size={14} />
                Reply
              </button>
            )}
          </div>

          <p className="text-sm sm:text-base leading-relaxed text-(--soft)">
            {comment.content}
          </p>

          {comment.replies && comment.replies.length > 0 && (
            <div className={`mt-6 space-y-6 ${isReply ? "" : "pl-4 sm:pl-6 border-l-2 border-(--line)"}`}>
              {comment.replies.map((reply) => (
                <CommentItem
                  key={reply.id}
                  comment={reply}
                  slug={slug}
                  onReply={onReply}
                />
              ))}
            </div>
          )}
        </div>
      </div>
    </div>
  );
}
