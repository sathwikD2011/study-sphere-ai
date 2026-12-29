import React from 'react';

/**
 * Shared Study Sphere Design System primitives.
 * Enforces consistent typography, spacing, single-level elevation,
 * hairline borders, tabular numerals, and calm cosmic readability
 * across desktop, tablet, and mobile viewports.
 */

interface PageHeaderProps {
  title: string;
  description?: string;
  meta?: string;
  actions?: React.ReactNode;
  className?: string;
}

export const PageHeader: React.FC<PageHeaderProps> = ({
  title,
  description,
  meta,
  actions,
  className = '',
}) => (
  <div
    className={`flex flex-col sm:flex-row sm:items-end justify-between gap-4 pb-5 border-b border-slate-200/70 dark:border-slate-800/70 ${className}`}
  >
    <div className="min-w-0 space-y-1">
      {meta && (
        <p className="text-xs font-medium text-indigo-600 dark:text-indigo-300">
          {meta}
        </p>
      )}
      <h1 className="font-display text-2xl sm:text-3xl font-bold tracking-tight text-slate-900 dark:text-white leading-tight">
        {title}
      </h1>
      {description && (
        <p className="text-sm text-slate-600 dark:text-slate-300 max-w-2xl leading-relaxed">
          {description}
        </p>
      )}
    </div>
    {actions && (
      <div className="flex flex-wrap items-center gap-2 shrink-0">{actions}</div>
    )}
  </div>
);

interface SurfaceCardProps {
  children: React.ReactNode;
  className?: string;
  padded?: 'none' | 'sm' | 'md' | 'lg';
  interactive?: boolean;
  onClick?: () => void;
  ariaLabel?: string;
}

const PAD_MAP: Record<NonNullable<SurfaceCardProps['padded']>, string> = {
  none: '',
  sm: 'p-4',
  md: 'p-5 sm:p-6',
  lg: 'p-6 sm:p-7',
};

export const SurfaceCard: React.FC<SurfaceCardProps> = ({
  children,
  className = '',
  padded = 'md',
  interactive = false,
  onClick,
  ariaLabel,
}) => {
  const classes = `ss-glass-panel rounded-2xl ${PAD_MAP[padded]} ${
    interactive
      ? 'ss-glass-interactive cursor-pointer text-left w-full'
      : ''
  } ${className}`;

  if (onClick) {
    return (
      <button type="button" onClick={onClick} aria-label={ariaLabel} className={classes}>
        {children}
      </button>
    );
  }
  return <div className={classes}>{children}</div>;
};

interface SectionHeadingProps {
  title: string;
  subtitle?: string;
  action?: React.ReactNode;
  className?: string;
}

export const SectionHeading: React.FC<SectionHeadingProps> = ({
  title,
  subtitle,
  action,
  className = '',
}) => (
  <div className={`flex items-baseline justify-between gap-3 ${className}`}>
    <div className="min-w-0">
      <h2 className="font-display text-lg font-semibold tracking-tight text-slate-900 dark:text-white">
        {title}
      </h2>
      {subtitle && (
        <p className="text-xs sm:text-sm text-slate-500 dark:text-slate-400 mt-0.5 leading-relaxed">
          {subtitle}
        </p>
      )}
    </div>
    {action && <div className="shrink-0">{action}</div>}
  </div>
);

export interface WorkspaceTabItem<T extends string = string> {
  id: T;
  label: string;
  icon?: React.ComponentType<{ className?: string }>;
  count?: number;
}

interface WorkspaceTabsProps<T extends string> {
  tabs: ReadonlyArray<WorkspaceTabItem<T>>;
  activeId: T;
  onChange: (id: T) => void;
  variant?: 'segmented' | 'underline';
  ariaLabel?: string;
  className?: string;
}

export function WorkspaceTabs<T extends string>({
  tabs,
  activeId,
  onChange,
  variant = 'segmented',
  ariaLabel = 'Workspace sections',
  className = '',
}: WorkspaceTabsProps<T>) {
  if (variant === 'underline') {
    return (
      <div
        role="tablist"
        aria-label={ariaLabel}
        className={`flex items-center gap-1 overflow-x-auto no-scrollbar border-b border-slate-200/80 dark:border-slate-800/80 ${className}`}
      >
        {tabs.map((tab) => {
          const Icon = tab.icon;
          const active = tab.id === activeId;
          return (
            <button
              key={tab.id}
              type="button"
              role="tab"
              aria-selected={active}
              onClick={() => onChange(tab.id)}
              className={`relative min-h-[42px] inline-flex items-center gap-2 px-3.5 py-2 text-xs sm:text-sm font-medium whitespace-nowrap shrink-0 cursor-pointer transition-colors ${
                active
                  ? 'text-indigo-600 dark:text-indigo-300 font-semibold'
                  : 'text-slate-600 dark:text-slate-400 hover:text-slate-900 dark:hover:text-white'
              }`}
            >
              {Icon && <Icon className="w-4 h-4 shrink-0" />}
              <span>{tab.label}</span>
              {typeof tab.count === 'number' && (
                <span className="text-xs text-slate-400 dark:text-slate-500 tabular-nums">
                  {tab.count}
                </span>
              )}
              {active && (
                <span className="absolute inset-x-2 bottom-0 h-0.5 rounded-full bg-indigo-600 dark:bg-indigo-400" />
              )}
            </button>
          );
        })}
      </div>
    );
  }

  return (
    <div
      role="tablist"
      aria-label={ariaLabel}
      className={`inline-flex items-center gap-1 p-1 rounded-xl bg-slate-200/65 dark:bg-slate-900/75 border border-slate-200/80 dark:border-slate-800/80 overflow-x-auto no-scrollbar max-w-full ${className}`}
    >
      {tabs.map((tab) => {
        const Icon = tab.icon;
        const active = tab.id === activeId;
        return (
          <button
            key={tab.id}
            type="button"
            role="tab"
            aria-selected={active}
            onClick={() => onChange(tab.id)}
            className={`min-h-[36px] inline-flex items-center gap-1.5 px-3.5 py-1.5 rounded-lg text-xs sm:text-sm font-medium whitespace-nowrap shrink-0 cursor-pointer transition-all ${
              active
                ? 'bg-white dark:bg-slate-800 text-slate-900 dark:text-white font-semibold shadow-sm'
                : 'text-slate-600 dark:text-slate-400 hover:text-slate-900 dark:hover:text-white'
            }`}
          >
            {Icon && <Icon className="w-3.5 h-3.5 shrink-0" />}
            <span>{tab.label}</span>
            {typeof tab.count === 'number' && (
              <span className="text-[11px] opacity-70 tabular-nums">{tab.count}</span>
            )}
          </button>
        );
      })}
    </div>
  );
}

interface MetricTileProps {
  label: string;
  value: string | number;
  helper?: string;
  icon?: React.ComponentType<{ className?: string }>;
  onClick?: () => void;
  className?: string;
}

export const MetricTile: React.FC<MetricTileProps> = ({
  label,
  value,
  helper,
  icon: Icon,
  onClick,
  className = '',
}) => {
  const inner = (
    <div className="space-y-1.5">
      <div className="flex items-center justify-between gap-2 text-xs text-slate-500 dark:text-slate-400 font-medium">
        <span className="truncate">{label}</span>
        {Icon && <Icon className="w-4 h-4 text-slate-400 dark:text-slate-500 shrink-0" />}
      </div>
      <div className="font-display text-2xl sm:text-[26px] font-bold tracking-tight text-slate-900 dark:text-white tabular-nums leading-none">
        {value}
      </div>
      {helper && (
        <div className="text-xs text-slate-500 dark:text-slate-400 truncate">
          {helper}
        </div>
      )}
    </div>
  );

  return (
    <SurfaceCard
      padded="md"
      interactive={Boolean(onClick)}
      onClick={onClick}
      className={className}
    >
      {inner}
    </SurfaceCard>
  );
};

interface EmptyStateProps {
  title: string;
  description: string;
  icon?: React.ComponentType<{ className?: string }>;
  action?: React.ReactNode;
  className?: string;
}

export const EmptyState: React.FC<EmptyStateProps> = ({
  title,
  description,
  icon: Icon,
  action,
  className = '',
}) => (
  <div className={`text-center py-10 px-4 space-y-3 ${className}`}>
    {Icon && (
      <div className="w-11 h-11 rounded-2xl bg-indigo-500/10 text-indigo-600 dark:text-indigo-300 mx-auto flex items-center justify-center">
        <Icon className="w-5 h-5" />
      </div>
    )}
    <div className="space-y-1">
      <h3 className="text-sm font-semibold text-slate-900 dark:text-white">{title}</h3>
      <p className="text-xs sm:text-sm text-slate-500 dark:text-slate-400 max-w-md mx-auto leading-relaxed">
        {description}
      </p>
    </div>
    {action && <div className="pt-1">{action}</div>}
  </div>
);
