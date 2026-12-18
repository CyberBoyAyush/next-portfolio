'use client';

import { FileText } from 'lucide-react';

interface BlogImagePlaceholderProps {
  title: string;
}

export default function BlogImagePlaceholder({ title }: BlogImagePlaceholderProps) {
  return (
    <div className="w-full aspect-[1408/768] bg-(--panel) flex items-center justify-center border-b border-(--line)">
      <div className="flex flex-col items-center gap-3">
        <div className="p-4 bg-(--background) border border-(--line)">
          <FileText size={32} className="text-(--accent)" />
        </div>
        <p className="text-sm text-(--muted) font-medium max-w-[200px] text-center line-clamp-2">
          {title}
        </p>
      </div>
    </div>
  );
}
