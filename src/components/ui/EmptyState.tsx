import type { ReactNode } from 'react';
import { InboxIcon } from 'lucide-react';

interface EmptyStateProps {
  /** Lucide icon component (renders at w-10 h-10) */
  icon?: React.ComponentType<{ className?: string }>;
  title: string;
  /** Alias for description — use whichever you prefer */
  message?: string;
  description?: string;
  action?: ReactNode;
}

export function EmptyState({ icon: Icon = InboxIcon, title, message, description, action }: EmptyStateProps) {
  const body = message ?? description;
  return (
    <div className="flex flex-col items-center justify-center py-20 px-6 text-center">
      <div className="mb-5 opacity-30 text-accent">
        <Icon className="w-10 h-10" />
      </div>
      <h3 className="font-display text-2xl text-dark-600 mb-2">{title}</h3>
      {body && (
        <p className="text-dark-600 text-sm max-w-sm leading-relaxed mb-6">{body}</p>
      )}
      {action && <div>{action}</div>}
    </div>
  );
}
