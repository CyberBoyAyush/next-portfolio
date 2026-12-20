"use client";

import { useEffect, useRef, useState } from "react";
import {
  Github,
  Star,
  GitFork,
  Users,
  BookOpen,
  ExternalLink,
} from "lucide-react";
import Image from "@/components/image";
import { getContributions, type ContributionDays } from "@/lib/contributions";
import "./contributions.css";
import type { GitHubStatsResponse } from "@/routes/api.github-stats";

export const GITHUB_USERNAME = "cyberboyayush";

const LANGUAGE_COLORS: Record<string, string> = {
  TypeScript: "#3178C6",
  JavaScript: "#F7DF1E",
  Python: "#3776AB",
  HTML: "#E34F26",
  CSS: "#1572B6",
  Vue: "#41B883",
  Shell: "#89E051",
  Go: "#00ADD8",
  Rust: "#DEA584",
  Java: "#B07219",
  C: "#555555",
  "C++": "#F34B7D",
  Dart: "#00B4AB",
  Ruby: "#701516",
  PHP: "#4F5D95",
  Svelte: "#FF3E00",
  Astro: "#FF5D01",
};

function langColor(name: string): string {
  return LANGUAGE_COLORS[name] ?? "var(--muted)";
}

interface NumberTileProps {
  icon: React.ReactNode;
  value: string | number;
  label: string;
}
const NumberTile = ({ icon, value, label }: NumberTileProps) => (
  <div className="relative overflow-hidden border border-[var(--line)] bg-[var(--background)] p-4 sm:p-5 transition-all hover:-translate-y-0.5 hover:border-[var(--accent)]">
    <div className="flex items-center gap-2 mb-2">
      <span className="text-[var(--accent)]">{icon}</span>
      <span className="text-[10px] sm:text-[11px] font-mono uppercase tracking-[0.18em] text-[var(--muted)]">
        {label}
      </span>
    </div>
    <div className="text-2xl sm:text-3xl font-bold font-mono tabular-nums">
      {value}
    </div>
  </div>
);

const SkeletonTile = () => (
  <div className="relative overflow-hidden border p-4 sm:p-5 border-[var(--line)] bg-[var(--background)]">
    <div className="h-3 w-20 mb-3 animate-pulse bg-[var(--line)]" />
    <div className="h-7 w-16 animate-pulse bg-[var(--line)]" />
  </div>
);

interface StatsCardProps {
  stats: GitHubStatsResponse;
}

export const GitHubStatsCard = ({ stats }: StatsCardProps) => {
  const totalLangCount = stats.topLanguages.reduce((sum, l) => sum + l.count, 0) || 1;

  return (
    <div className="relative overflow-hidden border bg-[var(--panel)]">
      <div className="pointer-events-none absolute -top-32 -right-32 w-72 h-72 rounded-full blur-3xl opacity-10 bg-[var(--accent)]" />

      <div className="relative z-10 p-5 sm:p-6 md:p-8">
        {/* Header: avatar + name + handle + link */}
        <div className="flex items-center gap-4 mb-6">
          <div className="relative w-12 h-12 sm:w-14 sm:h-14 overflow-hidden rounded-full ring-2 ring-[var(--line)]">
            <Image src={stats.avatarUrl} alt={stats.username} fill sizes="56px" className="object-cover" unoptimized />
          </div>
          <div className="flex-1 min-w-0">
            <div className="flex items-center gap-2">
              <Github size={16} strokeWidth={1.8} className="text-[var(--soft)]" />
              <span className="text-base sm:text-lg font-bold truncate">
                {stats.name ?? stats.username}
              </span>
            </div>
            <a
              href={stats.profileUrl}
              target="_blank"
              rel="noopener noreferrer"
              className="inline-flex items-center gap-1 text-[11px] sm:text-xs font-mono transition-colors text-[var(--muted)] hover:text-[var(--accent)]"
            >
              @{stats.username}
              <ExternalLink size={11} strokeWidth={2} />
            </a>
          </div>
          <div className="hidden sm:block text-right text-[11px] font-mono text-[var(--muted)]">
            Member since {stats.joinedYear}
          </div>
        </div>

        {/* Number tiles */}
        <div className="grid grid-cols-2 sm:grid-cols-4 gap-3 sm:gap-4 mb-6">
          <NumberTile icon={<Star size={14} fill="currentColor" />} value={stats.totalStars} label="Total stars" />
          <NumberTile icon={<BookOpen size={14} strokeWidth={2} />} value={stats.publicRepos} label="Public repos" />
          <NumberTile icon={<Users size={14} strokeWidth={2} />} value={stats.followers} label="Followers" />
          <NumberTile icon={<GitFork size={14} strokeWidth={2} />} value={stats.totalForks} label="Forks earned" />
        </div>

        {/* Language breakdown */}
        {stats.topLanguages.length > 0 && (
          <div>
            <div className="text-[10px] sm:text-[11px] font-mono uppercase tracking-[0.18em] mb-3 text-[var(--muted)]">
              Top languages across own repos
            </div>

            <div className="flex h-2 overflow-hidden mb-3 border border-[var(--line)] bg-[var(--background)]">
              {stats.topLanguages.map((lang) => (
                <div
                  key={lang.language}
                  style={{
                    width: `${(lang.count / totalLangCount) * 100}%`,
                    backgroundColor: langColor(lang.language),
                  }}
                  title={`${lang.language} — ${lang.count} repo${lang.count > 1 ? "s" : ""}`}
                />
              ))}
            </div>

            <div className="flex flex-wrap gap-x-4 gap-y-1.5">
              {stats.topLanguages.map((lang) => {
                const pct = ((lang.count / totalLangCount) * 100).toFixed(0);
                return (
                  <div key={lang.language} className="inline-flex items-center gap-1.5">
                    <span className="w-2 h-2 rounded-full" style={{ backgroundColor: langColor(lang.language) }} />
                    <span className="text-[11px] sm:text-xs text-[var(--soft)]">{lang.language}</span>
                    <span className="text-[10px] sm:text-[11px] font-mono text-[var(--muted)]">{pct}%</span>
                  </div>
                );
              })}
            </div>
          </div>
        )}
      </div>
    </div>
  );
};

const month = new Intl.DateTimeFormat("en-US", { month: "short", timeZone: "UTC" });
const fullDate = new Intl.DateTimeFormat("en-US", { dateStyle: "medium", timeZone: "UTC" });
const steps: Record<string, number> = { ArrowLeft: -7, ArrowRight: 7, ArrowUp: -1, ArrowDown: 1 };

function dayLabel({ date, count }: ContributionDays[number]) {
  return `${count} contribution${count === 1 ? "" : "s"} on ${fullDate.format(new Date(date))}`;
}

function Calendar({ days }: { days: ContributionDays }) {
  const last = days.length - 1;
  const [cursor, setCursor] = useState(last);
  const [active, setActive] = useState<number | null>(null);
  const offset = new Date(days[0].date).getUTCDay();
  const weeks = Math.ceil((days.length + offset) / 7);
  const columns = { gridTemplateColumns: `repeat(${weeks}, minmax(0, 1fr))` };

  return (
    <>
      <div className="contribution-scroll" dir="rtl" tabIndex={-1}>
        <div className="contribution-year" dir="ltr">
          <div className="contribution-months" style={columns} aria-hidden="true">
            {days.map(({ date }, i) => {
              if (!date.endsWith("-01")) return null;
              const week = Math.floor((offset + i) / 7);
              if (week > weeks - 2) return null;
              return <span key={date} style={{ gridColumn: week + 1 }}>{month.format(new Date(date))}</span>;
            })}
          </div>
          <div className="contribution-days" style={columns} role="group"
            aria-label="Daily contributions. Use arrow keys to explore, Home for earliest, End for latest.">
            {days.map((day, i) => (
              <button
                key={day.date}
                type="button"
                className="contribution-cell"
                data-level={day.level}
                data-active={active === i}
                style={i === 0 ? { gridRow: offset + 1 } : undefined}
                tabIndex={i === cursor ? 0 : -1}
                aria-label={dayLabel(day)}
                onFocus={() => { setCursor(i); setActive(i); }}
                onBlur={() => setActive(null)}
                onMouseEnter={() => setActive(i)}
                onMouseLeave={() => setActive(null)}
                onClick={() => setActive(i)}
                onKeyDown={(event) => {
                  const { key, currentTarget } = event;
                  if (key === "Escape") return setActive(null);
                  const next = key === "Home" ? 0 : key === "End" ? last : i + steps[key];
                  if (!Number.isFinite(next)) return;
                  event.preventDefault();
                  const target = currentTarget.parentElement?.children[next];
                  if (target instanceof HTMLButtonElement) target.focus();
                }}
              />
            ))}
          </div>
        </div>
      </div>
      <div className="contribution-footer">
        {active === null ? (
          <span>{fullDate.format(new Date(days[0].date))} – {fullDate.format(new Date(days[last].date))}</span>
        ) : (
          <span role="tooltip">{dayLabel(days[active])}</span>
        )}
        <span className="contribution-key">
          Less
          {[0, 1, 2, 3, 4].map(level => <span key={level} className="contribution-cell" data-level={level} />)}
          More
        </span>
      </div>
    </>
  );
}

let cachedContributions: ContributionDays | null | undefined;
let cachedStats: GitHubStatsResponse | null = null;

export function ContributionGraphTile({ active = true }: { active?: boolean }) {
  const [days, setDays] = useState<ContributionDays | null | undefined>(() => cachedContributions);

  useEffect(() => {
    if (!active || cachedContributions !== undefined) return;
    const controller = new AbortController();
    getContributions({ signal: controller.signal })
      .then((result) => {
        cachedContributions = result;
        setDays(result);
      })
      .catch(() => {
        if (!controller.signal.aborted) {
          cachedContributions = null;
          setDays(null);
        }
      });
    return () => controller.abort();
  }, [active]);

  return (
    <section className="contribution-card" aria-label="GitHub contribution calendar">
      <div className="contribution-heading">
        <h3>{days ? `${days.reduce((sum, day) => sum + day.count, 0).toLocaleString("en-US")} contributions in the last year` : "GitHub contributions"}</h3>
        <a href={`https://github.com/${GITHUB_USERNAME}`} target="_blank" rel="noopener noreferrer">
          <Github size={16} /> @{GITHUB_USERNAME} <ExternalLink size={13} />
        </a>
      </div>
      {days ? <Calendar days={days} /> : (
        <p role="status">{days === undefined ? "Loading contributions…" : "Calendar unavailable. View activity on GitHub using the profile link above."}</p>
      )}
    </section>
  );
}

export const GitHubStatsLoadingSkeleton = () => (
  <div className="relative overflow-hidden border p-5 sm:p-6 md:p-8 bg-[var(--panel)]">
    <div className="flex items-center gap-4 mb-6">
      <div className="w-12 h-12 sm:w-14 sm:h-14 rounded-full animate-pulse bg-[var(--line)]" />
      <div className="flex-1">
        <div className="h-4 w-32 mb-2 animate-pulse bg-[var(--line)]" />
        <div className="h-3 w-24 animate-pulse bg-[var(--line)]" />
      </div>
    </div>
    <div className="grid grid-cols-2 sm:grid-cols-4 gap-3 sm:gap-4">
      {[0, 1, 2, 3].map((i) => (
        <SkeletonTile key={i} />
      ))}
    </div>
  </div>
);

export function useNearViewport(rootMargin = "400px") {
  const ref = useRef<HTMLElement>(null);
  const [near, setNear] = useState(false);

  useEffect(() => {
    if (near) return;
    const el = ref.current;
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
      { rootMargin },
    );
    observer.observe(el);
    return () => observer.disconnect();
  }, [near, rootMargin]);

  return { ref, near };
}

export function useGitHubStats(active = true): { stats: GitHubStatsResponse | null; errored: boolean } {
  const [stats, setStats] = useState<GitHubStatsResponse | null>(() => cachedStats);
  const [errored, setErrored] = useState(false);

  useEffect(() => {
    if (!active || cachedStats) return;
    let cancelled = false;
    const ac = new AbortController();
    (async () => {
      try {
        const res = await fetch("/api/github-stats", { signal: ac.signal });
        if (!res.ok) throw new Error(`Status ${res.status}`);
        const data = (await res.json()) as GitHubStatsResponse;
        if (!cancelled) {
          cachedStats = data;
          setStats(data);
        }
      } catch (err) {
        if (cancelled) return;
        if (err instanceof Error && err.name === "AbortError") return;
        setErrored(true);
      }
    })();
    return () => {
      cancelled = true;
      ac.abort();
    };
  }, [active]);

  return { stats, errored };
}
