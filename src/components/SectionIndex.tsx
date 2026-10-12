export default function SectionIndex({ num, label, className = "" }: { num: string; label: string; className?: string }) {
  return (
    <p className={`label section-index ${className}`}>
      <span className="section-index__num">{num}</span>
      <span className="section-index__rule" aria-hidden="true" />
      <span>{label}</span>
    </p>
  )
}
