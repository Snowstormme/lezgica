import { LegalPageShell } from '@/components/layout/legal-page-shell';
import { Link } from '@/lib/i18n/routing';
import { buildPageMetadata } from '@/lib/seo';

export const metadata = buildPageMetadata({
  title: 'Условия использования',
  description:
    'Правила использования образовательной платформы Lezgica, ограничения ИИ-инструментов и авторские права.',
  path: '/terms',
});

export default function TermsOfUsePage() {
  return (
    <LegalPageShell
      title="Условия использования"
      subtitle="Правила доступа к платформе Lezgica, словарю, тренажёрам и ML/AI-сервисам."
      updatedAt="24 декабря 2026"
      activeTab="terms"
    >
      <section className="space-y-2 rounded-2xl border border-border bg-card/60 p-5">
        <h2 className="text-base font-extrabold text-foreground">1. Назначение платформы</h2>
        <p className="text-muted-foreground">
          <strong className="text-foreground">Lezgica</strong> — образовательная платформа для изучения
          лезгинского языка (курс, словарь, интервальное повторение, переводчик и ИИ-репетитор). Используя
          сайт, вы соглашаетесь применять его в законных учебных и справочных целях.
        </p>
      </section>

      <section className="space-y-2 rounded-2xl border border-border bg-card/60 p-5">
        <h2 className="text-base font-extrabold text-foreground">2. Учётная запись и добросовестное использование</h2>
        <ul className="list-disc space-y-1.5 pl-5 text-muted-foreground">
          <li>Не допускаются автоматизированный парсинг, накрутка квот API, DDoS-атаки и попытки обхода ограничений.</li>
          <li>Вы несёте ответственность за сохранность доступа к своей электронной почте, используемой для входа.</li>
          <li>Мы можем временно ограничивать частоту запросов к ИИ-инструментам для защиты стабильности сервиса.</li>
        </ul>
      </section>

      <section className="space-y-2 rounded-2xl border border-border bg-card/60 p-5">
        <h2 className="text-base font-extrabold text-foreground">3. Точность переводов и материалов</h2>
        <p className="text-muted-foreground">
          Основной словарь и курс проходят проверку носителями лезгинского языка, однако ML-переводчик и
          ИИ-репетитор могут допускать неточности, особенно в сложных или диалектных конструкциях. Платформа
          предоставляется по принципу «как есть» («as is»).
        </p>
      </section>

      <section className="space-y-2 rounded-2xl border border-border bg-card/60 p-5">
        <h2 className="text-base font-extrabold text-foreground">4. Интеллектуальная собственность и лицензии</h2>
        <p className="text-muted-foreground">
          Исходный код, дизайн, учебные модули, оригинальные иллюстрации и база проверенных носителями
          примеров принадлежат проекту <strong className="text-foreground">Lezgica (@Snowstormme)</strong>.
          Отдельные словарные записи, заимствованные из Русского Викисловаря, распространяются и
          атрибутируются по лицензии <strong className="text-foreground">CC BY-SA 4.0</strong>. Подробное
          описание источников и лицензий приведено на странице{' '}
          <Link href="/licenses" className="font-semibold text-primary underline underline-offset-4">
            «Источники и лицензии»
          </Link>
          .
        </p>
      </section>
    </LegalPageShell>
  );
}
