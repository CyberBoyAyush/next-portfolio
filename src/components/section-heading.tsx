interface SectionHeadingProps {
  subtitle: string;
  title: string;
  description?: string;
  className?: string;
}

export default function SectionHeading({ subtitle, title, description, className = '' }: SectionHeadingProps) {
  const split = title.lastIndexOf(' ') + 1;
  return (
    <div className={`section-title ${className}`}>
      <div>
        <span className="eyebrow">{subtitle}</span>
        <h2>{title.slice(0, split)}<em>{title.slice(split)}</em></h2>
      </div>
      {description && <p>{description}</p>}
    </div>
  );
}
