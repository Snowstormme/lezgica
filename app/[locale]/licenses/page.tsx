import { LegalPageShell } from '@/components/layout/legal-page-shell';
import { loadAndValidateContentBundle } from '@/content/loader';
import { buildPageMetadata } from '@/lib/seo';

export const metadata = buildPageMetadata({
  title: 'Источники и лицензии',
  description:
    'Сведения об авторских правах Lezgica, атрибуция Русского Викисловаря (CC BY-SA 4.0) и академических словарей.',
  path: '/licenses',
});

export default function LicensesPage() {
  const bundle = loadAndValidateContentBundle();
  const ccBySaEntries = bundle.words.filter(
    (w) => w.license === 'CC-BY-SA-4.0' || w.sourceId === 'ruwiktionary-cc-by-sa-4'
  );

  return (
    <LegalPageShell
      title="Источники и лицензии"
      subtitle="Прозрачное разделение прав: собственные материалы Lezgica, открытые словарные записи CC BY-SA 4.0 и академические источники."
      updatedAt="24 декабря 2026"
      activeTab="licenses"
    >
      <section className="space-y-2 rounded-2xl border border-border bg-card/60 p-5">
        <h2 className="text-base font-extrabold text-foreground">
          1. Платформа Lezgica, курс и иллюстрации
        </h2>
        <p className="text-muted-foreground">
          <strong className="text-foreground">Copyright © 2026 Snowstormme (Lezgica). Все права защищены.</strong>{' '}
          Программный код платформы, интерфейс, архитектура ML-модели, учебная программа (13 модулей, 104 урока),
          44 диорамы, 155+ энциклопедических иллюстраций (животные и анатомия) и авторские материалы являются
          собственностью проекта Lezgica.
        </p>
      </section>

      <section className="space-y-2.5 rounded-2xl border border-amber-500/35 bg-amber-500/5 p-5">
        <h2 className="text-base font-extrabold text-foreground">
          2. Русский Викисловарь — лицензия CC BY-SA 4.0
        </h2>
        <p className="text-muted-foreground">
          В словаре Lezgica <strong className="text-foreground">{ccBySaEntries.length}</strong> записей
          (помечены в структуре данных тегом <code className="rounded bg-muted px-1.5 py-0.5 text-xs">CC-BY-SA-4.0</code> и{' '}
          <code className="rounded bg-muted px-1.5 py-0.5 text-xs">ruwiktionary-cc-by-sa-4</code>) используют
          лексические определения из проекта{' '}
          <a
            href="https://ru.wiktionary.org"
            target="_blank"
            rel="noopener noreferrer"
            className="font-semibold text-primary underline underline-offset-4"
          >
            Русский Викисловарь (ru.wiktionary.org)
          </a>
          .
        </p>
        <ul className="list-disc space-y-1.5 pl-5 text-muted-foreground">
          <li>
            <strong className="text-foreground">Лицензия:</strong>{' '}
            <a
              href="https://creativecommons.org/licenses/by-sa/4.0/deed.ru"
              target="_blank"
              rel="noopener noreferrer"
              className="font-semibold text-primary underline underline-offset-4"
            >
              Creative Commons Attribution-ShareAlike 4.0 International (CC BY-SA 4.0)
            </a>
            .
          </li>
          <li>
            <strong className="text-foreground">Внесённые изменения:</strong> выполнена нормализация
            лезгинской палочки («Ӏ»), добавлены транскрипции кириллицей, проверка носителями языка и
            примеры употребления.
          </li>
          <li>
            <strong className="text-foreground">Условие ShareAlike:</strong> указанные словарные определения и
            производные от них адаптации остаются доступными на условиях CC BY-SA 4.0, включая право на
            коммерческое использование при сохранении указания авторства и ссылки на лицензию.
          </li>
        </ul>
      </section>

      <section className="space-y-2 rounded-2xl border border-border bg-card/60 p-5">
        <h2 className="text-base font-extrabold text-foreground">
          3. Академические лексикографические источники
        </h2>
        <p className="text-muted-foreground">
          В качестве справочной филологической основы и при верификации слов и пословиц носителями языка
          использован труд: <strong className="text-foreground">Б. Б. Талибов, М. М. Гаджиев</strong>{' '}
          «Лезгинско-русский словарь» (М.: «Советская энциклопедия», 1966).
        </p>
      </section>

      <section className="space-y-2 rounded-2xl border border-border bg-card/60 p-5">
        <h2 className="text-base font-extrabold text-foreground">
          4. Открытое программное обеспечение (Open Source)
        </h2>
        <p className="text-muted-foreground">
          Клиентская и серверная части платформы используют библиотеки с открытым исходным кодом (Next.js,
          React, Tailwind CSS, Zod, Lucide, Supabase SDK и др.) в соответствии с условиями их лицензий (MIT /
          Apache-2.0).
        </p>
      </section>
    </LegalPageShell>
  );
}
