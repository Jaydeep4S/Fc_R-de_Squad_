/**
 * Renders a confirmed value, or a clearly-marked placeholder when the squad
 * hasn't supplied it yet. Keeps "never invent details" enforceable in one place.
 */
export default function Fill({ value, hint, as: Tag = "span", className = "" }) {
  if (value !== null && value !== undefined && value !== "") {
    return <Tag className={className}>{value}</Tag>;
  }
  return (
    <Tag className={`${className} italic text-bone-mute`}>
      <span className="sr-only">Placeholder: </span>[{hint}]
    </Tag>
  );
}
