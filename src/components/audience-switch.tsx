import { Code2, Layers } from 'lucide-react';
import { useAudience } from '@/context/audience-provider';

const options = [
  { id: 'founder', label: 'For Founders', icon: Layers, tip: 'Outputs, outcomes, and how I work.' },
  { id: 'engineer', label: 'For Engineers', icon: Code2, tip: 'The technical breakdown.' },
] as const;

export default function AudienceSwitch({ founder }: { founder: boolean }) {
  const { setAudience } = useAudience();
  return (
    <div className="modes" role="group" aria-label="Choose portfolio audience">
      {options.map(({ id, label, icon: Icon, tip }) => {
        const active = founder === (id === 'founder');
        return (
          <button type="button" aria-pressed={active} key={id} title={tip} onClick={() => setAudience(id)}>
            {active && <span className="mode-pill" aria-hidden="true" />}
            <Icon size={15} />{label}
          </button>
        );
      })}
    </div>
  );
}
