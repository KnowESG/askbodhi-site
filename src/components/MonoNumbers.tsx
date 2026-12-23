/** Numbers are always set in the mono font, including amounts such as €1.950 and 4,8. */
export function MonoNumbers({ text }: { text: string }) {
  return text.split(/(€?\d+(?:[.,]\d+)*)/).map((part, i) => (i % 2 ? <span key={i} className="ab-num">{part}</span> : part));
}
