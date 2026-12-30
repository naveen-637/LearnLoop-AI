/**
 * Renders inline **bold** and `code` segments safely without external markdown libraries.
 */
function formatInline(text) {
  const normalized = text.replace(/\\`/g, "`");
  const parts = normalized.split(/(\*\*[^*]+\*\*|`[^`]+`)/g);
  return parts.map((part, idx) => {
    if (part.startsWith("**") && part.endsWith("**")) {
      return <strong key={idx}>{part.slice(2, -2)}</strong>;
    }
    if (part.startsWith("`") && part.endsWith("`")) {
      return <code key={idx} className="inline-code">{part.slice(1, -1)}</code>;
    }
    return part;
  });
}

/**
 * Parses markdown text into structured blocks (code fences, headings, lists, hr, paragraphs)
 * and collapses consecutive blank lines.
 */
function parseBlocks(content) {
  const lines = content.replace(/\r\n/g, "\n").split("\n");
  const blocks = [];
  let i = 0;

  while (i < lines.length) {
    const line = lines[i];
    const trimmed = line.trim();

    // Fenced code block (```lang ... ```)
    if (trimmed.startsWith("```")) {
      const lang = trimmed.slice(3).trim();
      const codeLines = [];
      i++;
      while (i < lines.length && !lines[i].trim().startsWith("```")) {
        codeLines.push(lines[i]);
        i++;
      }
      i++; // skip closing ```
      // Remove redundant standalone language label right before a fenced code block (e.g. "**java**" or "java")
      if (
        lang &&
        blocks.length > 0 &&
        blocks[blocks.length - 1].type === "p" &&
        blocks[blocks.length - 1].text.replace(/\*/g, "").trim().toLowerCase() === lang.toLowerCase()
      ) {
        blocks.pop();
      }
      blocks.push({ type: "code", lang, content: codeLines.join("\n") });
      continue;
    }

    // Collapse consecutive blank lines
    if (!trimmed) {
      i++;
      continue;
    }

    // Horizontal rule (---, ***, ___, or escaped \---)
    if (/^\\?(-{3,}|\*{3,}|_{3,})$/.test(trimmed)) {
      blocks.push({ type: "hr" });
      i++;
      continue;
    }

    // Headings
    if (trimmed.startsWith("#### ")) {
      blocks.push({ type: "h4", text: trimmed.slice(5) });
      i++;
      continue;
    }
    if (trimmed.startsWith("### ")) {
      blocks.push({ type: "h4", text: trimmed.slice(4) });
      i++;
      continue;
    }
    if (trimmed.startsWith("## ")) {
      blocks.push({ type: "h3", text: trimmed.slice(3) });
      i++;
      continue;
    }
    if (trimmed.startsWith("# ")) {
      blocks.push({ type: "h2", text: trimmed.slice(2) });
      i++;
      continue;
    }

    // Bullet list item
    if (trimmed.startsWith("- ") || trimmed.startsWith("* ")) {
      blocks.push({ type: "bullet", text: trimmed.slice(2) });
      i++;
      continue;
    }

    // Numbered list item
    const numMatch = trimmed.match(/^(\d+)\.\s+(.*)$/);
    if (numMatch) {
      blocks.push({ type: "numbered", num: numMatch[1], text: numMatch[2] });
      i++;
      continue;
    }

    // Regular paragraph
    blocks.push({ type: "p", text: trimmed });
    i++;
  }

  return blocks;
}

export default function TextResultView({ content }) {
  if (!content) return null;

  const blocks = parseBlocks(content);

  return (
    <div className="text-result">
      {blocks.map((block, index) => {
        switch (block.type) {
          case "code":
            return (
              <div key={index} className="code-block">
                {block.lang && <div className="code-lang">{block.lang}</div>}
                <pre>
                  <code>{block.content}</code>
                </pre>
              </div>
            );
          case "hr":
            return <hr key={index} className="res-hr" />;
          case "h2":
            return <h2 key={index} className="res-h2">{formatInline(block.text)}</h2>;
          case "h3":
            return <h3 key={index} className="res-h3">{formatInline(block.text)}</h3>;
          case "h4":
            return <h4 key={index} className="res-h4">{formatInline(block.text)}</h4>;
          case "bullet":
            return (
              <div key={index} className="res-bullet">
                <span className="bullet-dot" />
                <span>{formatInline(block.text)}</span>
              </div>
            );
          case "numbered":
            return (
              <div key={index} className="res-numbered">
                <span className="num-label">{block.num}.</span>
                <span>{formatInline(block.text)}</span>
              </div>
            );
          default:
            return <p key={index} className="res-p">{formatInline(block.text)}</p>;
        }
      })}
    </div>
  );
}
