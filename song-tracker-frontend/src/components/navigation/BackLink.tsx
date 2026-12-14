import { FiChevronLeft } from "react-icons/fi";
import { Link, useNavigate } from "react-router";

const BACK_BUTTON_CLASSES =
  "flex size-10 cursor-pointer items-center justify-center rounded-full bg-surface text-muted transition-colors hover:bg-surface-hover hover:text-content focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-accent";

export interface ParentPage {
  label: string;
  to: string;
}

interface BackLinkProps {
  parent?: ParentPage;
}

export function BackLink({ parent }: BackLinkProps) {
  const navigate = useNavigate();

  if (parent) {
    return (
      <Link
        aria-label={`Back to ${parent.label}`}
        className={BACK_BUTTON_CLASSES}
        to={parent.to}
      >
        <FiChevronLeft aria-hidden={true} size={22} />
      </Link>
    );
  }

  if (globalThis.history.length > 1) {
    return (
      <button
        aria-label="Back"
        className={BACK_BUTTON_CLASSES}
        onClick={() => navigate(-1)}
        type="button"
      >
        <FiChevronLeft aria-hidden={true} size={22} />
      </button>
    );
  }

  return (
    <Link aria-label="Back to home" className={BACK_BUTTON_CLASSES} to="/">
      <FiChevronLeft aria-hidden={true} size={22} />
    </Link>
  );
}
