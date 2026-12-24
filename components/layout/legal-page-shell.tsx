import type { ReactNode } from 'react';
import { Link } from '@/lib/i18n/routing';
import { ThemeToggleButton } from '@/components/theme/theme-provider';

interface LegalPageShellProps {
  title: string;
  subtitle: string;
  updatedAt: string;
  activeTab: 'privacy' | 'terms' | 'licenses';
  children: ReactNode;
}

const TABS: Array<{ id: 'privacy' | 'terms' | 'licenses'; href: string; label: string }> = [
  { id: 'privacy', href: '/privacy', label: 'Конфиденциальность' },
  { id: 'terms', href: '/terms', label: 'Условия' },
  { id: 'licenses', href: '/licenses', label: 'Источники и лицензии' },
];

export function LegalPageShell({
  title,
  subtitle,
  updatedAt,
  activeTab,
  children,
}: LegalPageShellProps) {
  return (
    <div className="min-h-dvh bg-background text-foreground">
      <header className="sticky top-0 z-20 border-b border-border/70 bg-background/85 backdrop-blur-md">
        <div className="mx-auto flex max-w-3xl items-center justify-between gap-3 px-5 py-3.5">
          <div className="flex items-center gap-3">
            <Link
              href="/learn"
              className="inline-flex items-center gap-2 rounded-xl border border-border bg-card/80 px-3 py-1.5 text-xs font-bold text-foreground transition-colors hover:bg-card"
            >
              <span>←</span>
              <span>К платформе</span>
            </Link>
            <Link href="/" className="text-sm font-black tracking-tight text-foreground">
              Lezgica
            </Link>
          </div>
          <ThemeToggleButton />
        </div>
      </header>

      <main className="mx-auto max-w-3xl px-5 py-8 pb-16">
        <nav
          aria-label="Юридические документы"
          className="mb-6 flex flex-wrap gap-2"
        >
          {TABS.map((tab) => {
            const isActive = tab.id === activeTab;
            return (
              <Link
                key={tab.id}
                href={tab.href}
                className={
                  isActive
                    ? 'rounded-xl border border-primary/50 bg-primary/15 px-3.5 py-2 text-xs font-extrabold text-primary'
                    : 'rounded-xl border border-border bg-card/70 px-3.5 py-2 text-xs font-bold text-muted-foreground transition-colors hover:bg-card hover:text-foreground'
                }
              >
                {tab.label}
              </Link>
            );
          })}
        </nav>

        <div className="mb-8 space-y-2 border-b border-border/70 pb-6">
          <p className="text-xs font-bold uppercase tracking-widest text-muted-foreground">
            Обновлено: {updatedAt}
          </p>
          <h1 className="text-2xl font-black tracking-tight sm:text-3xl">{title}</h1>
          <p className="text-sm leading-relaxed text-muted-foreground">{subtitle}</p>
        </div>

        <div className="space-y-6 text-sm leading-relaxed text-foreground/90">
          {children}
        </div>
      </main>
    </div>
  );
}
