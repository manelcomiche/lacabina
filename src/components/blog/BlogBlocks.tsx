import Link from "../LocalLink";
import type { Block, Inline, Rich } from "@/content/blog";
import { slugify } from "@/lib/text";
import { PlaneGlyph } from "../ui";

// Renders the typed blocks of a blog post (src/content/blog). Server component: no client JS.

/** The few interface words the blocks need, in the post's language (the blog's UI texts). */
type Labels = { source: string; newTab: string; table: string };

function InlinePiece({ piece, newTab }: { piece: Inline; newTab: string }) {
  if (typeof piece === "string") return <>{piece}</>;
  if ("href" in piece) {
    if (piece.href.startsWith("/")) return <Link href={piece.href}>{piece.text}</Link>;
    return (
      <a href={piece.href} target="_blank" rel="noopener noreferrer">
        {piece.text}
        <span className="sr-only">{newTab}</span>
      </a>
    );
  }
  if ("b" in piece) return <b>{piece.b}</b>;
  return <i>{piece.i}</i>;
}

function RichText({ text, newTab }: { text: Rich; newTab: string }) {
  if (typeof text === "string") return <>{text}</>;
  return (
    <>
      {text.map((piece, i) => (
        <InlinePiece key={i} piece={piece} newTab={newTab} />
      ))}
    </>
  );
}

function BlockView({ block, labels }: { block: Block; labels: Labels }) {
  switch (block.type) {
    case "p":
      return (
        <p>
          <RichText text={block.text} newTab={labels.newTab} />
        </p>
      );
    case "h2":
      return <h2 id={slugify(block.text)}>{block.text}</h2>;
    case "h3":
      return <h3 id={slugify(block.text)}>{block.text}</h3>;
    case "list": {
      const items = block.items.map((item, i) => (
        <li key={i}>
          <RichText text={item} newTab={labels.newTab} />
        </li>
      ));
      return block.ordered ? <ol>{items}</ol> : <ul>{items}</ul>;
    }
    case "quote":
      return (
        <figure className="blog-quote">
          <blockquote>
            <p>
              <RichText text={block.text} newTab={labels.newTab} />
            </p>
          </blockquote>
          <figcaption>
            <RichText text={block.source} newTab={labels.newTab} />
          </figcaption>
        </figure>
      );
    case "figure": {
      const numeric = new Set(block.table.numeric ?? []);
      return (
        <figure className="blog-figure">
          {/* Scrolls sideways on its own if a narrow screen cannot fit it (WCAG 1.4.10). */}
          <div className="blog-table" tabIndex={0} role="region" aria-label={typeof block.caption === "string" ? block.caption : labels.table}>
            <table>
              <caption>
                <RichText text={block.caption} newTab={labels.newTab} />
              </caption>
              <thead>
                <tr>
                  {block.table.head.map((h, i) => (
                    <th key={i} scope="col" className={numeric.has(i) ? "num" : undefined}>
                      {h}
                    </th>
                  ))}
                </tr>
              </thead>
              <tbody>
                {block.table.rows.map((row, r) => (
                  <tr key={r}>
                    {row.map((cell, c) => (
                      <td key={c} className={numeric.has(c) ? "num" : undefined}>
                        {cell}
                      </td>
                    ))}
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
          <figcaption>
            <b>{labels.source}:</b> <RichText text={block.source} newTab={labels.newTab} />
          </figcaption>
        </figure>
      );
    }
    case "callout":
      return (
        <aside className="note blog-callout">
          {block.title && <b className="blog-callout-title">{block.title}</b>}
          <p>
            <RichText text={block.text} newTab={labels.newTab} />
          </p>
        </aside>
      );
    case "stage":
      return (
        <aside className="blog-stage">
          <p>
            <RichText text={block.text} newTab={labels.newTab} />
          </p>
          <Link className="btn orange" href={block.href}>
            {block.label} <PlaneGlyph size={15} />
          </Link>
        </aside>
      );
  }
}

export function BlogBlocks({ blocks, labels }: { blocks: Block[]; labels: Labels }) {
  return (
    <>
      {blocks.map((b, i) => (
        <BlockView key={i} block={b} labels={labels} />
      ))}
    </>
  );
}
