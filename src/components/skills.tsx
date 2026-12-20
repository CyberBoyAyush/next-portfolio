'use client';

import { useState } from 'react';
import {
  SiJavascript, SiTypescript, SiReact,
  SiNextdotjs, SiNodedotjs, SiMongodb, SiTailwindcss,
  SiFirebase, SiPython, SiAmazon, SiDocker,
  SiGit, SiPostgresql, SiVercel, SiAppwrite, SiSupabase, SiPlanetscale,
  SiC, SiCplusplus, SiCloudflare, SiBun
} from 'react-icons/si';
import { DiRedis } from 'react-icons/di';
import { Code } from 'lucide-react';
import { OpenRouter } from '@/components/brand-icons';
import SectionHeading from './section-heading';
import { useThemeSafe } from './theme-provider';

const techStack = [
  { id: 'react', name: 'React', icon: SiReact },
  { id: 'nextjs', name: 'Next.js', icon: SiNextdotjs },
  { id: 'typescript', name: 'TypeScript', icon: SiTypescript },
  { id: 'vercel-ai', name: 'Vercel AI SDK', icon: SiVercel },
  { id: 'openrouter', name: 'OpenRouter', icon: OpenRouter },
  { id: 'javascript', name: 'JavaScript', icon: SiJavascript },
  { id: 'tailwindcss', name: 'Tailwind', icon: SiTailwindcss },
  { id: 'nodejs', name: 'Node.js', icon: SiNodedotjs },
  { id: 'python', name: 'Python', icon: SiPython },
  { id: 'c', name: 'C', icon: SiC },
  { id: 'cplusplus', name: 'C++', icon: SiCplusplus },
  { id: 'mongodb', name: 'MongoDB', icon: SiMongodb },
  { id: 'postgresql', name: 'PostgreSQL', icon: SiPostgresql },
  { id: 'planetscale', name: 'PlanetScale', icon: SiPlanetscale },
  { id: 'firebase', name: 'Firebase', icon: SiFirebase },
  { id: 'appwrite', name: 'Appwrite', icon: SiAppwrite },
  { id: 'supabase', name: 'Supabase', icon: SiSupabase },
  { id: 'aws', name: 'AWS', icon: SiAmazon },
  { id: 'vercel', name: 'Vercel', icon: SiVercel },
  { id: 'cloudflare', name: 'Cloudflare', icon: SiCloudflare },
  { id: 'docker', name: 'Docker', icon: SiDocker },
  { id: 'git', name: 'Git', icon: SiGit },
  { id: 'redis', name: 'Redis', icon: DiRedis },
  { id: 'bun', name: 'Bun.js', icon: SiBun },
];

const TECH_COLORS: Record<string, string> = {
  'React': '#61DAFB',
  'Next.js': '#ffffff',
  'TypeScript': '#3178C6',
  'Vercel AI SDK': '#ffffff',
  'OpenRouter': '#ffffff',
  'JavaScript': '#F7DF1E',
  'Tailwind': '#06B6D4',
  'Node.js': '#339933',
  'Python': '#3776AB',
  'C': '#A8B9CC',
  'C++': '#00599C',
  'MongoDB': '#47A248',
  'PostgreSQL': '#4169E1',
  'PlanetScale': '#ffffff',
  'Firebase': '#FFCA28',
  'Appwrite': '#FD366E',
  'Supabase': '#3ECF8E',
  'AWS': '#FF9900',
  'Vercel': '#ffffff',
  'Cloudflare': '#F38020',
  'Docker': '#2496ED',
  'Git': '#F05032',
  'Redis': '#DC382D',
  'Bun.js': '#FBF0DF',
};

const TECH_COLORS_LIGHT: Record<string, string> = {
  'React': '#087ea4',
  'Next.js': '#000000',
  'TypeScript': '#3178C6',
  'Vercel AI SDK': '#000000',
  'OpenRouter': '#000000',
  'JavaScript': '#b8860b',
  'Tailwind': '#0891b2',
  'Node.js': '#339933',
  'Python': '#3776AB',
  'C': '#555555',
  'C++': '#00599C',
  'MongoDB': '#47A248',
  'PostgreSQL': '#4169E1',
  'PlanetScale': '#000000',
  'Firebase': '#dd7200',
  'Appwrite': '#FD366E',
  'Supabase': '#3ECF8E',
  'AWS': '#FF9900',
  'Vercel': '#000000',
  'Cloudflare': '#F38020',
  'Docker': '#2496ED',
  'Git': '#F05032',
  'Redis': '#DC382D',
  'Bun.js': '#8B7355',
};

const SkillItem = ({ tech, isLight }: { tech: typeof techStack[0]; isLight: boolean }) => {
  const [isHovered, setHovered] = useState(false);
  const Icon = tech.icon;
  const color = isLight ? TECH_COLORS_LIGHT[tech.name] : TECH_COLORS[tech.name] || '#ffffff';
  const isRedis = tech.id === 'redis';

  return (
    <div
      className="relative flex items-center justify-center group"
      onMouseEnter={() => setHovered(true)}
      onMouseLeave={() => setHovered(false)}
    >
      <div className="p-2 sm:p-3 cursor-pointer transition-transform duration-200 ease-out hover:scale-120 hover:-translate-y-1.5">
        <Icon
          className={`transition-colors duration-300 ${isHovered ? '' : isLight ? 'text-gray-400' : 'text-gray-600'} ${
            isRedis
              ? 'w-10 h-10 sm:w-12 sm:h-12 md:w-16 md:h-16'
              : 'w-8 h-8 sm:w-10 sm:h-10 md:w-12 md:h-12'
          }`}
          style={{ color: isHovered ? color : undefined }}
        />

        {isHovered && (
          <div
            className="absolute inset-0 blur-2xl -z-10 opacity-20 transition-opacity duration-200"
            style={{ backgroundColor: color }}
          />
        )}
      </div>

      {isHovered && (
        <div
          className={`absolute -top-8 left-1/2 -translate-x-1/2 z-50 px-3 py-1.5 rounded-lg border backdrop-blur-md text-xs font-medium whitespace-nowrap shadow-xl pointer-events-none enter ${isLight ? 'border-gray-200 bg-white/90 text-gray-800' : 'border-white/10 bg-gray-900/90 text-white'}`}
        >
          {tech.name}
          <div className={`absolute -bottom-1 left-1/2 -translate-x-1/2 w-2 h-2 rotate-45 border-r border-b ${isLight ? 'bg-white/90 border-gray-200' : 'bg-gray-900/90 border-white/10'}`} />
        </div>
      )}
    </div>
  );
};

const Skills = () => {
  const themeContext = useThemeSafe();
  const isLight = themeContext?.theme === 'light';

  return (
    <section id="skills" className="wrap chapter">
      <div>
        <SectionHeading
          subtitle="Tech Stack"
          title="Skills"
          description="The technologies I build with."
          className="mb-16"
        />

        <div className="flex flex-wrap justify-center gap-x-6 gap-y-6 sm:gap-x-8 sm:gap-y-8 md:gap-x-12 md:gap-y-12 max-w-5xl mx-auto">
          {techStack.map((tech) => (
            <SkillItem key={tech.id} tech={tech} isLight={isLight ?? false} />
          ))}
        </div>

        <div className="mt-16 text-center">
          <div className={`inline-flex items-center gap-2 px-4 py-2 rounded-full border text-sm transition-colors ${isLight ? 'bg-gray-100 border-gray-200 text-gray-500 hover:text-gray-700' : 'bg-white/5 border-white/5 text-gray-500 hover:text-gray-300'}`}>
            <Code size={14} />
            <span>{techStack.length}+ technologies in my arsenal</span>
          </div>
        </div>
      </div>
    </section>
  );
};

export default Skills;
