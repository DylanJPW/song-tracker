import type { ReactNode } from "react";
import { FiChevronRight } from "react-icons/fi";
import { Link } from "react-router";
import { BackLink, type ParentPage } from "@/components/navigation/BackLink";

interface HeaderProps {
  icon?: ReactNode;
  parent?: ParentPage;
  title: string;
}

export function Header({ icon, parent, title }: HeaderProps) {
  return (
    <header
      className={`w-full py-4 ${parent ? "md:pt-0 md:pb-6" : "md:sr-only"}`}
    >
      {parent && (
        <nav aria-label="Breadcrumb" className="mb-1 hidden md:block">
          <Link
            className="inline-flex items-center gap-x-1 rounded-sm text-sm text-muted transition-colors hover:text-content focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-accent"
            to={parent.to}
          >
            {parent.label}
            <FiChevronRight aria-hidden={true} />
          </Link>
        </nav>
      )}
      <div className="grid min-h-10 grid-cols-[1fr_auto_1fr] items-center md:flex">
        <div className="justify-self-start md:hidden">
          {parent && <BackLink parent={parent} />}
        </div>
        <h1
          className={`flex items-center gap-x-2 text-lg font-bold ${parent ? "md:text-2xl" : ""}`}
        >
          {icon}
          {title}
        </h1>
      </div>
    </header>
  );
}
