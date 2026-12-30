/**
 * Renders inline **bold** and `code` segments safely without external markdown libraries.
 */
function formatInline(text) {
  const parts = text.split(/(\*\*[^*]+\*\*|`[^`]+`)/g);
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

export default function TextResultView({ content }) {
  if (!content) return null;

  const lines = content.split("\n");

  return (
    <div className="text-result">
      {lines.map((line, index) => {
        const trimmed = line.trim();
        if (!trimmed) {
          return <div key={index} className="text-spacer" />;
        }

        if (trimmed.startsWith("### ")) {
          return <h4 key={index} className="res-h4">{formatInline(trimmed.slice(4))}</h4>;
        }
        if (trimmed.startsWith("## ")) {
          return <h3 key={index} className="res-h3">{formatInline(trimmed.slice(3))}</h3>;
        }
        if (trimmed.startsWith("# ")) {
          return <h2 key={index} className="res-h2">{formatInline(trimmed.slice(2))}</h2>;
        }

        if (trimmed.startsWith("- ") || trimmed.startsWith("* ")) {
          return (
            <div key={index} className="res-bullet">
              <span className="bullet-dot" />
              <span>{formatInline(trimmed.slice(2))}</span>
            </div>
          );
        }

        return <p key={index} className="res-p">{formatInline(trimmed)}</p>;
      })}
    </div>
  );
}
