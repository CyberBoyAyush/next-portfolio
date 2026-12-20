import { lazy, Suspense, useRef, useState } from 'react';
import { MessageCircle, X } from 'lucide-react';

const loadDialog = () => import('./cappy-bot-dialog');
const CappyBotDialog = lazy(loadDialog);

export default function CappyBot() {
  const [open, setOpen] = useState(false);
  const [loaded, setLoaded] = useState(false);
  const toggle = useRef<HTMLButtonElement>(null);

  function close() {
    setOpen(false);
    toggle.current?.focus();
  }

  function handleToggle() {
    if (!loaded) setLoaded(true);
    setOpen(prev => !prev);
  }

  return (
    <div className="assistant" onKeyDown={e => { if (e.key === 'Escape' && open) close(); }}>
      <button
        type="button"
        className="chat-toggle"
        ref={toggle}
        aria-expanded={open}
        aria-label="Toggle CappyBot"
        onPointerEnter={() => void loadDialog()}
        onFocus={() => void loadDialog()}
        onClick={handleToggle}
      >
        {open ? <X /> : <MessageCircle />}
      </button>
      {loaded && (
        <Suspense fallback={null}>
          <CappyBotDialog open={open} onClose={close} />
        </Suspense>
      )}
    </div>
  );
}
