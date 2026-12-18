import { useState } from 'react';
import { Check, Copy } from 'lucide-react';

const command = 'npx ayush-cli@latest';

export default function TerminalCommand() {
  const [copied, setCopied] = useState(false);
  return (
    <button className="text-link" title="View portfolio in terminal" onClick={async () => {
      await navigator.clipboard.writeText(command);
      setCopied(true);
      setTimeout(() => setCopied(false), 2000);
    }}>
      <code>$ {command}</code>{copied ? <Check size={15} /> : <Copy size={15} />}
    </button>
  );
}
