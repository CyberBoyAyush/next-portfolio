'use client';

import { useEffect, useRef, useState, useCallback } from 'react';
import { usePathname } from '@/lib/navigation';

interface Position {
  x: number;
  y: number;
}

interface SpriteSet {
  [key: string]: [number, number][];
}

const SPRITE_SETS: SpriteSet = {
  idle: [[-3, -3]],
  alert: [[-7, -3]],
  scratchSelf: [[-5, 0], [-6, 0], [-7, 0]],
  scratchWallN: [[0, 0], [0, -1]],
  scratchWallS: [[-7, -1], [-6, -2]],
  scratchWallE: [[-2, -2], [-2, -3]],
  scratchWallW: [[-4, 0], [-4, -1]],
  tired: [[-3, -2]],
  sleeping: [[-2, 0], [-2, -1]],
  N: [[-1, -2], [-1, -3]],
  NE: [[0, -2], [0, -3]],
  E: [[-3, 0], [-3, -1]],
  SE: [[-5, -1], [-5, -2]],
  S: [[-6, -3], [-7, -2]],
  SW: [[-5, -3], [-6, -1]],
  W: [[-4, -2], [-4, -3]],
  NW: [[-1, 0], [-1, -1]],
};

const NEKO_SPEED = 12;
const LONG_PRESS_DURATION = 500;

const STORAGE_KEY_DISABLED = 'oneko-cat-disabled';
const STORAGE_KEY_SPRITE = 'oneko-sprite-type';

type SpriteType = 'cat' | 'dog';

export default function OnekoCat() {
  const pathname = usePathname();
  const nekoRef = useRef<HTMLDivElement>(null);

  // Store all high-frequency animation state in refs so mousemove & RAF cause ZERO React re-renders.
  const nekoPosRef = useRef<Position>({ x: 35, y: 35 });
  const mousePosRef = useRef<Position>({ x: 35, y: 35 });
  const frameCountRef = useRef(0);
  const idleTimeRef = useRef(0);
  const idleAnimationRef = useRef<string | null>(null);
  const idleAnimationFrameRef = useRef(0);
  const scaleRef = useRef(1);
  const isDisabledRef = useRef(false);

  const [isVisible, setIsVisible] = useState(false);
  const [isDisabled, setIsDisabled] = useState(false);
  const [spriteType, setSpriteType] = useState<SpriteType>('cat');
  const [showContextMenu, setShowContextMenu] = useState(false);
  const [contextMenuPos, setContextMenuPos] = useState<Position>({ x: 0, y: 0 });
  const contextMenuRef = useRef<HTMLDivElement>(null);
  const lastFrameTimestamp = useRef<number | null>(null);
  const animationFrameId = useRef<number | null>(null);
  const lastTapTime = useRef<number>(0);
  const tapCount = useRef<number>(0);
  const tapTimeoutRef = useRef<ReturnType<typeof setTimeout> | null>(null);
  const longPressTimeoutRef = useRef<ReturnType<typeof setTimeout> | null>(null);
  const touchStartPos = useRef<Position | null>(null);

  const applyTransform = useCallback(() => {
    const el = nekoRef.current;
    if (!el) return;
    const { x, y } = nekoPosRef.current;
    const scale = scaleRef.current;
    el.style.transform = scale === 1
      ? `translate3d(${x - 16}px, ${y - 16}px, 0)`
      : `translate3d(${x - 16}px, ${y - 16}px, 0) scale(${scale})`;
  }, []);

  const setSprite = useCallback((name: string, frame: number) => {
    const el = nekoRef.current;
    if (!el) return;
    const sprite = SPRITE_SETS[name][frame % SPRITE_SETS[name].length];
    el.style.backgroundPosition = `${sprite[0] * 32}px ${sprite[1] * 32}px`;
  }, []);

  useEffect(() => {
    const start = { x: 35, y: window.innerHeight - 36 };
    nekoPosRef.current = start;
    mousePosRef.current = start;
    setIsVisible(!document.hidden);
    try {
      const storedDisabled = localStorage.getItem(STORAGE_KEY_DISABLED);
      if (storedDisabled === 'true') {
        isDisabledRef.current = true;
        setIsDisabled(true);
        idleAnimationRef.current = 'sleeping';
        idleAnimationFrameRef.current = 0;
      }
      const storedSprite = localStorage.getItem(STORAGE_KEY_SPRITE) as SpriteType;
      if (storedSprite === 'cat' || storedSprite === 'dog') {
        setSpriteType(storedSprite);
      }
    } catch {
      // Ignore storage errors
    }

    return () => {
      if (tapTimeoutRef.current) clearTimeout(tapTimeoutRef.current);
      if (longPressTimeoutRef.current) clearTimeout(longPressTimeoutRef.current);
    };
  }, []);

  useEffect(() => {
    if (!showContextMenu) return;
    const handleClickOutside = (e: MouseEvent | TouchEvent) => {
      if (contextMenuRef.current && !contextMenuRef.current.contains(e.target as Node)) {
        setShowContextMenu(false);
      }
    };
    document.addEventListener('click', handleClickOutside);
    document.addEventListener('touchstart', handleClickOutside, { passive: true });
    return () => {
      document.removeEventListener('click', handleClickOutside);
      document.removeEventListener('touchstart', handleClickOutside);
    };
  }, [showContextMenu]);

  const isBlogPage = pathname?.startsWith('/blog');

  useEffect(() => {
    const handleVisibilityChange = () => {
      setIsVisible(!document.hidden);
    };
    document.addEventListener('visibilitychange', handleVisibilityChange);
    return () => {
      document.removeEventListener('visibilitychange', handleVisibilityChange);
    };
  }, []);

  useEffect(() => {
    if (!isVisible || isBlogPage) return;
    const isReducedMotion = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
    applyTransform();
    if (isReducedMotion) {
      setSprite('idle', 0);
      return;
    }

    const resetIdleAnimation = () => {
      idleAnimationRef.current = null;
      idleAnimationFrameRef.current = 0;
    };

    const handleIdle = () => {
      idleTimeRef.current += 1;
      const idleTime = idleTimeRef.current;
      const pos = nekoPosRef.current;

      if (idleTime > 10 && Math.floor(Math.random() * 200) === 0 && !idleAnimationRef.current) {
        const availableIdleAnimations = ['sleeping', 'scratchSelf'];
        if (pos.x < 32) availableIdleAnimations.push('scratchWallW');
        if (pos.y < 32) availableIdleAnimations.push('scratchWallN');
        if (pos.x > window.innerWidth - 32) availableIdleAnimations.push('scratchWallE');
        if (pos.y > window.innerHeight - 32) availableIdleAnimations.push('scratchWallS');
        idleAnimationRef.current = availableIdleAnimations[Math.floor(Math.random() * availableIdleAnimations.length)];
      }

      const anim = idleAnimationRef.current;
      const animFrame = idleAnimationFrameRef.current;

      switch (anim) {
        case 'sleeping':
          if (animFrame < 8) {
            setSprite('tired', 0);
            break;
          }
          setSprite('sleeping', Math.floor(animFrame / 4));
          if (animFrame > 192) resetIdleAnimation();
          break;
        case 'scratchWallN':
        case 'scratchWallS':
        case 'scratchWallE':
        case 'scratchWallW':
        case 'scratchSelf':
          setSprite(anim, animFrame);
          if (animFrame > 9) resetIdleAnimation();
          break;
        default:
          setSprite('idle', 0);
          return;
      }
      idleAnimationFrameRef.current += 1;
    };

    const handleFrame = () => {
      if (!nekoRef.current) return;

      if (isDisabledRef.current) {
        if (idleAnimationRef.current === 'sleeping') {
          const animFrame = idleAnimationFrameRef.current;
          if (animFrame < 8) {
            setSprite('tired', 0);
          } else {
            setSprite('sleeping', Math.floor(animFrame / 4));
          }
          idleAnimationFrameRef.current += 1;
        } else {
          setSprite('idle', 0);
        }
        return;
      }

      frameCountRef.current += 1;
      const pos = nekoPosRef.current;
      const mouse = mousePosRef.current;
      const diffX = pos.x - mouse.x;
      const diffY = pos.y - mouse.y;
      const distance = Math.hypot(diffX, diffY);

      if (distance < NEKO_SPEED || distance < 48) {
        handleIdle();
        return;
      }

      idleAnimationRef.current = null;
      idleAnimationFrameRef.current = 0;

      if (idleTimeRef.current > 1) {
        setSprite('alert', 0);
        idleTimeRef.current = Math.max(idleTimeRef.current - 1, 0);
        return;
      }

      let direction = '';
      direction += diffY / distance > 0.5 ? 'N' : '';
      direction += diffY / distance < -0.5 ? 'S' : '';
      direction += diffX / distance > 0.5 ? 'W' : '';
      direction += diffX / distance < -0.5 ? 'E' : '';
      setSprite(direction, frameCountRef.current);

      const newX = pos.x - (diffX / distance) * NEKO_SPEED;
      const newY = pos.y - (diffY / distance) * NEKO_SPEED;

      nekoPosRef.current = {
        x: Math.min(Math.max(16, newX), window.innerWidth - 16),
        y: Math.min(Math.max(16, newY), window.innerHeight - 16),
      };
      applyTransform();
      idleTimeRef.current = 0;
    };

    const handleMouseMove = (event: MouseEvent) => {
      if (isDisabledRef.current) return;
      mousePosRef.current = { x: event.clientX, y: event.clientY };
      idleTimeRef.current = 0;
    };

    const handleClick = () => {
      if (isDisabledRef.current) return;
      scaleRef.current = 1.2;
      applyTransform();
      window.setTimeout(() => {
        scaleRef.current = 1;
        applyTransform();
      }, 100);
    };

    const animate = (timestamp: number) => {
      if (!lastFrameTimestamp.current) {
        lastFrameTimestamp.current = timestamp;
      }
      if (timestamp - lastFrameTimestamp.current > 100) {
        lastFrameTimestamp.current = timestamp;
        handleFrame();
      }
      animationFrameId.current = requestAnimationFrame(animate);
    };

    document.addEventListener('mousemove', handleMouseMove, { passive: true });
    document.addEventListener('click', handleClick, { passive: true });
    animationFrameId.current = requestAnimationFrame(animate);

    return () => {
      document.removeEventListener('mousemove', handleMouseMove);
      document.removeEventListener('click', handleClick);
      if (animationFrameId.current) {
        cancelAnimationFrame(animationFrameId.current);
      }
    };
  }, [isVisible, isBlogPage, applyTransform, setSprite]);

  const toggleDisabledState = useCallback(() => {
    const next = !isDisabledRef.current;
    isDisabledRef.current = next;
    setIsDisabled(next);
    idleAnimationRef.current = next ? 'sleeping' : null;
    idleAnimationFrameRef.current = 0;
    try {
      localStorage.setItem(STORAGE_KEY_DISABLED, String(next));
    } catch {
      // Ignore storage errors
    }
  }, []);

  const showContextMenuAtPosition = useCallback((x: number, y: number) => {
    const menuWidth = 150;
    const menuHeight = 80;
    const padding = 8;
    const adjustedX = Math.min(x, window.innerWidth - menuWidth - padding);
    const adjustedY = Math.min(y, window.innerHeight - menuHeight - padding);
    setContextMenuPos({
      x: Math.max(padding, adjustedX),
      y: Math.max(padding, adjustedY),
    });
    setShowContextMenu(true);
  }, []);

  const handleContextMenu = (e: React.MouseEvent) => {
    e.preventDefault();
    e.stopPropagation();
    showContextMenuAtPosition(e.clientX, e.clientY);
  };

  const handleSpriteChange = (type: SpriteType) => {
    setSpriteType(type);
    try {
      localStorage.setItem(STORAGE_KEY_SPRITE, type);
    } catch {
      // Ignore storage errors
    }
    setShowContextMenu(false);
  };

  const handleDoubleClick = (e: React.MouseEvent) => {
    e.preventDefault();
    e.stopPropagation();
    toggleDisabledState();
  };

  const handleMouseDown = (e: React.MouseEvent) => {
    if (e.button === 2) {
      e.preventDefault();
      e.stopPropagation();
    }
  };

  const clearLongPressTimeout = useCallback(() => {
    if (longPressTimeoutRef.current) {
      clearTimeout(longPressTimeoutRef.current);
      longPressTimeoutRef.current = null;
    }
  }, []);

  const handleTouchStart = (e: React.TouchEvent) => {
    e.preventDefault();
    e.stopPropagation();
    const touch = e.touches[0];
    const now = Date.now();
    const timeSinceLastTap = now - lastTapTime.current;
    touchStartPos.current = { x: touch.clientX, y: touch.clientY };

    if (tapTimeoutRef.current) clearTimeout(tapTimeoutRef.current);
    clearLongPressTimeout();

    if (timeSinceLastTap < 300 && timeSinceLastTap > 0) {
      tapCount.current += 1;
    } else {
      tapCount.current = 1;
    }
    lastTapTime.current = now;

    if (tapCount.current === 2) {
      toggleDisabledState();
      tapCount.current = 0;
    } else {
      longPressTimeoutRef.current = setTimeout(() => {
        if (touchStartPos.current) {
          showContextMenuAtPosition(touchStartPos.current.x, touchStartPos.current.y);
        }
        tapCount.current = 0;
      }, LONG_PRESS_DURATION);

      tapTimeoutRef.current = setTimeout(() => {
        tapCount.current = 0;
      }, 300);
    }
  };

  const handleTouchMove = (e: React.TouchEvent) => {
    e.preventDefault();
    clearLongPressTimeout();
    const touch = e.touches[0];
    if (touchStartPos.current) {
      const dx = touch.clientX - touchStartPos.current.x;
      const dy = touch.clientY - touchStartPos.current.y;
      if (Math.hypot(dx, dy) > 10) {
        tapCount.current = 0;
      }
    }
  };

  const handleTouchEnd = (e: React.TouchEvent) => {
    e.preventDefault();
    clearLongPressTimeout();
    touchStartPos.current = null;
  };

  if (!isVisible || isBlogPage) return null;

  const spriteImage = spriteType === 'cat' ? '/oneko.gif' : '/oneko-dog.gif';

  return (
    <>
      <div
        ref={nekoRef}
        aria-hidden="true"
        onContextMenu={handleContextMenu}
        onDoubleClick={handleDoubleClick}
        onMouseDown={handleMouseDown}
        onTouchStart={handleTouchStart}
        onTouchMove={handleTouchMove}
        onTouchEnd={handleTouchEnd}
        style={{
          width: '32px',
          height: '32px',
          position: 'fixed',
          left: 0,
          top: 0,
          pointerEvents: 'auto',
          cursor: 'pointer',
          imageRendering: 'pixelated',
          zIndex: 9999,
          backgroundImage: `url(${spriteImage})`,
          willChange: 'transform',
          filter: 'drop-shadow(0 2px 4px rgba(0,0,0,0.3))',
          opacity: isDisabled ? 0.5 : 1,
          touchAction: 'none',
          userSelect: 'none',
          WebkitUserSelect: 'none',
          WebkitTouchCallout: 'none',
        }}
      />
      {showContextMenu && (
        <div
          ref={contextMenuRef}
          style={{
            position: 'fixed',
            left: `${contextMenuPos.x}px`,
            top: `${contextMenuPos.y}px`,
            zIndex: 10000,
            backgroundColor: 'rgba(0, 0, 0, 0.9)',
            backdropFilter: 'blur(8px)',
            border: '1px solid rgba(255, 255, 255, 0.1)',
            borderRadius: '8px',
            padding: '4px',
            boxShadow: '0 4px 12px rgba(0, 0, 0, 0.3)',
            minWidth: '150px',
          }}
        >
          <button
            type="button"
            onClick={() => handleSpriteChange('cat')}
            style={{
              width: '100%',
              padding: '8px 12px',
              textAlign: 'left',
              background: spriteType === 'cat' ? 'rgba(255, 255, 255, 0.1)' : 'transparent',
              border: 'none',
              color: '#fff',
              cursor: 'pointer',
              borderRadius: '4px',
              fontSize: '14px',
              fontFamily: 'inherit',
            }}
          >
            Oneko Cat
          </button>
          <button
            type="button"
            onClick={() => handleSpriteChange('dog')}
            style={{
              width: '100%',
              padding: '8px 12px',
              textAlign: 'left',
              background: spriteType === 'dog' ? 'rgba(255, 255, 255, 0.1)' : 'transparent',
              border: 'none',
              color: '#fff',
              cursor: 'pointer',
              borderRadius: '4px',
              fontSize: '14px',
              fontFamily: 'inherit',
            }}
          >
            OnlyCode Dog
          </button>
        </div>
      )}
    </>
  );
}
