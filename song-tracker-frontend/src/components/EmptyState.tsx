import type { ReactNode } from "react";

interface EmptyStateProps {
  action?: ReactNode;
  body: string;
  icon: ReactNode;
  title: string;
}

export function EmptyState({ action, body, icon, title }: EmptyStateProps) {
  return (
    <div className="flex flex-col items-center gap-y-3 py-16 text-center">
      <span aria-hidden={true} className="text-muted [&>svg]:size-10">
        {icon}
      </span>
      <p className="font-medium">{title}</p>
      <p className="max-w-sm text-sm text-muted">{body}</p>
      {action}
    </div>
  );
}
