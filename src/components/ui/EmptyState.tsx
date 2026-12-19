import Link from "../LocalLink";
import { Icon } from "./Icon";
import { PlaneGlyph } from "./PlaneGlyph";

/** Nothing to show yet: says why, and links to the stage that fills it. */
export function EmptyState({ title, href, cta, text }: { title: string; href: string; cta: string; text?: React.ReactNode }) {
  return (
    <div className="empty">
      <span className="empty-ico" aria-hidden="true">
        <PlaneGlyph size={20} />
      </span>
      <p className="empty-title">{title}</p>
      {text && <p className="empty-text">{text}</p>}
      <Link className="btn small" href={href}>
        {cta} <Icon name="chevR" size={14} />
      </Link>
    </div>
  );
}
