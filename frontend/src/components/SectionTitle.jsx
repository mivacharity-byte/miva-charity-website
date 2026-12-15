export default function SectionTitle({ eyebrow, title, description, centered = false, action = null }) {
  return (
    <div className={`section-title${centered ? ' centered' : ''}`}>
      {eyebrow && <div className="eyebrow"><span>{eyebrow}</span></div>}
      {title && <h2>{title}</h2>}
      {description && <p>{description}</p>}
      {action}
    </div>
  );
}
