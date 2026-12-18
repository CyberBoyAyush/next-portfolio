'use client';

import React, { useEffect, useState, useCallback, useRef } from 'react';
import { ChevronDown, ChevronUp, List } from 'lucide-react';

interface Heading {
    id: string;
    text: string;
    level: number;
}

interface TableOfContentsProps {
    headings: Heading[];
    contentTriggerId?: string;
    contentEndId?: string;
}

export default function TableOfContents({ headings, contentTriggerId, contentEndId }: TableOfContentsProps) {
    const [activeId, setActiveId] = useState<string>('');
    const [isMobileOpen, setIsMobileOpen] = useState(false);
    const [isVisible, setIsVisible] = useState(false);
    
    // Refs to store DOM elements to avoid repeated lookups
    const startElementRef = useRef<HTMLElement | null>(null);
    const endElementRef = useRef<HTMLElement | null>(null);
    const rafIdRef = useRef<number | null>(null);
    const tocNavRef = useRef<HTMLElement | null>(null);

    // Memoized scroll handler for TOC visibility
    const updateVisibility = useCallback(() => {
        const startEl = startElementRef.current;
        const endEl = endElementRef.current;
        
        if (!startEl) return;
        
        const startRect = startEl.getBoundingClientRect();
        const hasPassedStart = startRect.top < 100;
        
        if (endEl) {
            const endRect = endEl.getBoundingClientRect();
            // Hide when end element is visible in viewport (before it reaches top)
            // Using viewport height to hide TOC when engagement section comes into view
            const hasReachedEnd = endRect.top < window.innerHeight * 0.7;
            setIsVisible(hasPassedStart && !hasReachedEnd);
        } else {
            setIsVisible(hasPassedStart);
        }
    }, []);

    // Throttled scroll handler using RAF
    const handleScroll = useCallback(() => {
        if (rafIdRef.current) return;
        
        rafIdRef.current = requestAnimationFrame(() => {
            updateVisibility();
            rafIdRef.current = null;
        });
    }, [updateVisibility]);

    // Setup visibility tracking
    useEffect(() => {
        const startId = contentTriggerId || headings[0]?.id;
        if (!startId) return;

        // Cache DOM elements
        startElementRef.current = document.getElementById(startId);
        endElementRef.current = contentEndId ? document.getElementById(contentEndId) : null;
        
        if (!startElementRef.current) return;

        // Initial check
        updateVisibility();
        
        window.addEventListener('scroll', handleScroll, { passive: true });
        
        return () => {
            window.removeEventListener('scroll', handleScroll);
            if (rafIdRef.current) {
                cancelAnimationFrame(rafIdRef.current);
            }
        };
    }, [headings, contentTriggerId, contentEndId, handleScroll, updateVisibility]);

    // Track active heading with IntersectionObserver
    useEffect(() => {
        if (headings.length === 0) return;
        
        const observer = new IntersectionObserver(
            (entries) => {
                // Find the entry that's most in view
                const visibleEntries = entries.filter(entry => entry.isIntersecting);
                if (visibleEntries.length > 0) {
                    // Get the one closest to the top
                    const topEntry = visibleEntries.reduce((prev, curr) => 
                        prev.boundingClientRect.top < curr.boundingClientRect.top ? prev : curr
                    );
                    setActiveId(topEntry.target.id);
                }
            },
            { 
                rootMargin: '-80px 0px -60% 0px',
                threshold: 0 
            }
        );

        headings.forEach((heading) => {
            const element = document.getElementById(heading.id);
            if (element) {
                observer.observe(element);
            }
        });

        return () => observer.disconnect();
    }, [headings]);

    // Auto-scroll TOC to keep active item visible
    useEffect(() => {
        if (!activeId || !tocNavRef.current) return;
        
        const activeElement = tocNavRef.current.querySelector(`a[href="#${activeId}"]`);
        if (activeElement) {
            const navRect = tocNavRef.current.getBoundingClientRect();
            const activeRect = activeElement.getBoundingClientRect();
            
            // Check if active item is outside visible area of TOC
            const isAbove = activeRect.top < navRect.top + 60; // 60px buffer for header
            const isBelow = activeRect.bottom > navRect.bottom - 20;
            
            if (isAbove || isBelow) {
                activeElement.scrollIntoView({ 
                    behavior: 'smooth', 
                    block: 'center' 
                });
            }
        }
    }, [activeId]);

    const handleClick = (e: React.MouseEvent<HTMLAnchorElement>, id: string) => {
        e.preventDefault();
        const element = document.getElementById(id);
        if (element) {
            element.scrollIntoView({ behavior: 'smooth' });
            setActiveId(id);
            setIsMobileOpen(false);
        }
    };

    if (headings.length === 0) return null;

    // Helper to generate numbers (1., 2., ...) and roman numerals (i, ii, ...)
    let h2Count = 0;
    let h3Count = 0;

    const getNumbering = (level: number) => {
        if (level === 2) {
            h2Count++;
            h3Count = 0;
            return `${h2Count}.`;
        } else if (level === 3) {
            h3Count++;
            const romans = ['i', 'ii', 'iii', 'iv', 'v', 'vi', 'vii', 'viii', 'ix', 'x'];
            return romans[h3Count - 1] || `${h3Count}`;
        }
        return '';
    };

    const contents = (
        <ul className="story-index">
            {headings.map(heading => (
                <li key={heading.id} style={{ paddingLeft: `${(heading.level - 2) * 14}px` }}>
                    <a
                        href={`#${heading.id}`}
                        onClick={e => handleClick(e, heading.id)}
                        aria-current={activeId === heading.id ? 'location' : undefined}
                    >
                        <span className={heading.level === 3 ? 'italic' : undefined}>
                            {getNumbering(heading.level)}
                        </span>
                        {heading.text}
                    </a>
                </li>
            ))}
        </ul>
    );

    if (!contentTriggerId) {
        return (
            <nav aria-label="Table of Contents" className="mobile-index">
                <button onClick={() => setIsMobileOpen(!isMobileOpen)} aria-expanded={isMobileOpen}>
                    <List size={18} /> Table of Contents
                    {isMobileOpen ? <ChevronUp size={18} /> : <ChevronDown size={18} />}
                </button>
                {isMobileOpen && contents}
            </nav>
        );
    }

    return (
        <nav ref={tocNavRef} aria-label="Table of Contents" className="story-sidebar" inert={!isVisible}>
            <h3 className="caption"><List size={18} /> Table of Contents</h3>
            {contents}
        </nav>
    );
}
