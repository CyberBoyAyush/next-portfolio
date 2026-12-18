"use client";

import { useState, useEffect } from "react";
import { Share2, X, Copy, Check, Link as LinkIcon } from "lucide-react";
import { FaXTwitter, FaLinkedin } from "react-icons/fa6";
import { AnimatePresence, motion } from "framer-motion";

interface BlogShareButtonProps {
  title: string;
}

export default function BlogShareButton({ title }: BlogShareButtonProps) {
  const [isOpen, setIsOpen] = useState(false);
  const [copied, setCopied] = useState(false);
  const [shareUrl, setShareUrl] = useState("");

  useEffect(() => {
    setShareUrl(window.location.href);
  }, []);

  const handleCopy = async () => {
    try {
      await navigator.clipboard.writeText(shareUrl);
      setCopied(true);
      setTimeout(() => setCopied(false), 2000);
    } catch (err) {
      console.error("Failed to copy:", err);
    }
  };

  const shareToTwitter = () => {
    window.open(
      `https://twitter.com/intent/tweet?text=${encodeURIComponent(
        title
      )}&url=${encodeURIComponent(shareUrl)}`,
      "_blank"
    );
  };

  const shareToLinkedin = () => {
    window.open(
      `https://www.linkedin.com/sharing/share-offsite/?url=${encodeURIComponent(
        shareUrl
      )}`,
      "_blank"
    );
  };

  return (
    <>
      {/* Trigger Button */}
      <button
        onClick={() => setIsOpen(true)}
        className="story-button group gap-2 px-3 py-1.5 text-xs sm:text-sm font-medium"
      >
        <Share2 size={14} className="group-hover:-translate-y-0.5 group-hover:translate-x-0.5 transition-transform duration-300" />
        <span>Share</span>
      </button>

      <AnimatePresence>
        {isOpen && (
          <div className="fixed inset-0 z-[100] flex items-center justify-center p-4 sm:p-6">
            {/* Backdrop */}
            <motion.div
              initial={{ opacity: 0 }}
              animate={{ opacity: 1 }}
              exit={{ opacity: 0 }}
              onClick={() => setIsOpen(false)}
              className="absolute inset-0 backdrop-blur-sm bg-(--background)/80"
            />

            {/* Modal */}
            <motion.div
              initial={{ opacity: 0, scale: 0.95, y: 10 }}
              animate={{ opacity: 1, scale: 1, y: 0 }}
              exit={{ opacity: 0, scale: 0.95, y: 10 }}
              transition={{ duration: 0.2, ease: "easeOut" }}
              className="story-share"
            >
              {/* Header */}
              <div className="flex items-start justify-between px-6 py-5 border-b border-(--line)">
                <div className="flex flex-col gap-1">
                  <span className="caption">Share article</span>
                  <h3 className="text-lg font-bold leading-snug line-clamp-2">
                    {title}
                  </h3>
                </div>
                <button
                  onClick={() => setIsOpen(false)}
                  aria-label="Close share dialog"
                  className="story-subtle p-1.5 rounded-md ml-4"
                >
                  <X size={18} />
                </button>
              </div>

              <div className="p-6 space-y-6">
                {/* Social Grid */}
                <div className="grid grid-cols-2 gap-4">
                  <button
                    onClick={shareToTwitter}
                    className="story-button flex-col gap-3 p-4 group"
                  >
                    <FaXTwitter className="text-2xl group-hover:scale-110 transition-transform duration-300" />
                    <span className="text-sm font-medium">
                      X / Twitter
                    </span>
                  </button>
                  <button
                    onClick={shareToLinkedin}
                    className="story-button flex-col gap-3 p-4 group"
                  >
                    <FaLinkedin className="text-2xl group-hover:scale-110 transition-transform duration-300" />
                    <span className="text-sm font-medium">
                      LinkedIn
                    </span>
                  </button>
                </div>

                {/* Divider */}
                <div className="relative">
                  <div className="absolute inset-0 flex items-center">
                    <div className="w-full border-t border-(--line)" />
                  </div>
                  <div className="relative flex justify-center text-xs uppercase">
                    <span className="bg-(--background) text-(--muted) px-2 font-medium tracking-wider">
                      Or copy link
                    </span>
                  </div>
                </div>

                {/* Copy Link Section */}
                <div className="relative group/input">
                  <div className="share-url">
                    <LinkIcon size={16} />
                    <input
                      type="text"
                      value={shareUrl}
                      readOnly
                      aria-label="Article URL"
                      className="min-w-0 flex-1 text-sm py-2"
                    />
                    <button
                      onClick={handleCopy}
                      aria-label={copied ? "Link copied" : "Copy link"}
                      className="story-button p-2.5"
                    >
                      {copied ? (
                        <Check size={18} className="animate-in zoom-in duration-200" />
                      ) : (
                        <Copy size={18} />
                      )}
                    </button>
                  </div>
                </div>
              </div>
            </motion.div>
          </div>
        )}
      </AnimatePresence>
    </>
  );
}
