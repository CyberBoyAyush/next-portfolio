'use client';

import { useState, useRef, useEffect } from 'react';
import { Check, Copy } from 'lucide-react';

interface CodeBlockProps {
  children: React.ReactNode;
}

export default function CodeBlock({ children }: CodeBlockProps) {
  const [copied, setCopied] = useState(false);
  const [language, setLanguage] = useState('');
  const codeRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    if (codeRef.current) {
      const codeElement = codeRef.current.querySelector('code');
      if (codeElement) {
        const classes = codeElement.className.split(' ');
        const langClass = classes.find(c => c.startsWith('language-'));
        if (langClass) {
          setLanguage(langClass.replace('language-', ''));
        }
      }
    }
  }, []);

  const handleCopy = async () => {
    if (codeRef.current) {
      const codeElement = codeRef.current.querySelector('code');
      if (codeElement) {
        const text = codeElement.textContent || '';
        await navigator.clipboard.writeText(text);
        setCopied(true);
        setTimeout(() => setCopied(false), 2000);
      }
    }
  };

  return (
    <div ref={codeRef} className="code-sample">
      <header>
        <span className="caption">{language || 'Code'}</span>
        <button onClick={handleCopy} aria-label={copied ? 'Code copied' : 'Copy code'}>
          {copied ? <Check size={16} className="text-(--accent)" /> : <Copy size={16} />}
        </button>
      </header>
      {children}
    </div>
  );
}
