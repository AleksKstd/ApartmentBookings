type Block = { kind: "h"; text: string } | { kind: "p"; lines: string[] } | { kind: "ul"; items: string[] };

/** Splits admin-written text into headings ("## "), lists ("- ") and paragraphs (blank-line separated). */
export function parseLegalText(text: string): Block[] {
  const blocks: Block[] = [];
  let current: Block | null = null;
  for (const raw of text.replace(/\r\n/g, "\n").split("\n")) {
    const line = raw.trim();
    if (!line) {
      current = null;
    } else if (line.startsWith("## ")) {
      blocks.push({ kind: "h", text: line.slice(3).trim() });
      current = null;
    } else if (/^[-•]\s+/.test(line)) {
      const item = line.replace(/^[-•]\s+/, "");
      if (current?.kind === "ul") current.items.push(item);
      else blocks.push((current = { kind: "ul", items: [item] }));
    } else if (current?.kind === "p") {
      current.lines.push(line);
    } else {
      blocks.push((current = { kind: "p", lines: [line] }));
    }
  }
  return blocks;
}

/** Renders admin-written legal text as plain React elements — never as HTML. */
export function LegalText({ text }: { text: string }) {
  return (
    <div className="space-y-4">
      {parseLegalText(text).map((block, i) =>
        block.kind === "h" ? (
          <h2 key={i} className="pt-4 text-2xl">{block.text}</h2>
        ) : block.kind === "ul" ? (
          <ul key={i} className="list-disc space-y-2 pl-5 leading-relaxed text-ink-muted">
            {block.items.map((item, j) => <li key={j}>{item}</li>)}
          </ul>
        ) : (
          <p key={i} className="whitespace-pre-line leading-relaxed text-ink-muted">{block.lines.join("\n")}</p>
        ),
      )}
    </div>
  );
}
