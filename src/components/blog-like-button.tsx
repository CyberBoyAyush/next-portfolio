"use client";

import { useState, useEffect, useRef } from "react";
import { Heart } from "lucide-react";

interface BlogLikeButtonProps {
  slug: string;
}

export default function BlogLikeButton({ slug }: BlogLikeButtonProps) {
  const containerRef = useRef<HTMLDivElement>(null);
  const [near, setNear] = useState(false);
  const [likeCount, setLikeCount] = useState(0);
  const [hasLiked, setHasLiked] = useState(false);
  const [isLoading, setIsLoading] = useState(true);
  const [unavailable, setUnavailable] = useState(false);
  const [isToggling, setIsToggling] = useState(false);
  const [justLiked, setJustLiked] = useState(false);

  useEffect(() => {
    const el = containerRef.current;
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

    fetch(`/api/blogs/${slug}/likes`, { signal: controller.signal })
      .then((res) => {
        if (!res.ok) throw new Error(`HTTP ${res.status}`);
        return res.json();
      })
      .then((data) => {
        setLikeCount(data.count || 0);
        setHasLiked(data.hasLiked || false);
        setIsLoading(false);
      })
      .catch((error) => {
        if (error.name === "AbortError") return;
        setUnavailable(true);
        setIsLoading(false);
      });

    return () => controller.abort();
  }, [slug, near]);

  const handleToggleLike = async () => {
    if (isToggling) return;

    setIsToggling(true);
    try {
      const response = await fetch(`/api/blogs/${slug}/likes`, {
        method: "POST",
      });

      if (!response.ok) {
        throw new Error("Failed to toggle like");
      }

      const data = await response.json();
      const wasLiked = hasLiked;
      setHasLiked(data.liked);
      setLikeCount((prev) => (data.liked ? prev + 1 : prev - 1));

      if (data.liked && !wasLiked) {
        setJustLiked(true);
        setTimeout(() => setJustLiked(false), 600);
      }
    } catch (error) {
      console.error("Error toggling like:", error);
    } finally {
      setIsToggling(false);
    }
  };

  if (unavailable) return null;

  return (
    <div ref={containerRef}>
      {isLoading ? (
        <div className="story-like">
          <Heart size={20} className="animate-pulse" />
          <span className="text-sm font-medium">...</span>
        </div>
      ) : (
        <button
          type="button"
          onClick={handleToggleLike}
          disabled={isToggling}
          aria-label={hasLiked ? `Unlike this post, currently ${likeCount} likes` : `Like this post, currently ${likeCount} likes`}
          aria-pressed={hasLiked}
          className="story-like disabled:opacity-50 hover:scale-[1.02] active:scale-[0.98]"
        >
          <Heart
            size={22}
            className={`transition-transform duration-300 ${
              hasLiked ? "fill-current scale-105" : ""
            } ${justLiked ? "animate-pulse" : ""}`}
          />
          <span className="text-sm font-semibold">
            {likeCount} {likeCount === 1 ? "like" : "likes"}
          </span>
        </button>
      )}
    </div>
  );
}
