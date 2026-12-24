import { LegalPageShell } from '@/components/layout/legal-page-shell';
import { buildPageMetadata } from '@/lib/seo';

export const metadata = buildPageMetadata({
  title: 'Политика конфиденциальности',
  description:
    'Как Lezgica обрабатывает данные входа, учебный прогресс, повторения слов и обезличенную аналитику.',
  path: '/privacy',
});

export default function PrivacyPolicyPage() {
  return (
    <LegalPageShell
      title="Политика конфиденциальности"
      subtitle="Мы собираем только минимум данных, необходимый для сохранения вашего прогресса и стабильной работы платформы Lezgica."
      updatedAt="24 декабря 2026"
      activeTab="privacy"
    >
      <section className="space-y-2 rounded-2xl border border-border bg-card/60 p-5">
        <h2 className="text-base font-extrabold text-foreground">1. Какие данные мы обрабатываем</h2>
        <ul className="list-disc space-y-1.5 pl-5 text-muted-foreground">
          <li>
            <strong className="text-foreground">Гостевой режим:</strong> вы можете заниматься без регистрации.
            Прогресс уроков, выбранный аватар и настройки темы сохраняются локально в вашем браузере
            (cookies / localStorage) и не привязываются к личности.
          </li>
          <li>
            <strong className="text-foreground">Аккаунт (Supabase Auth):</strong> при входе по электронной почте
            сохраняются ваш email, идентификатор учётной записи, отображаемое имя и выбранный аватар.
          </li>
          <li>
            <strong className="text-foreground">Учебный прогресс (Supabase Postgres):</strong> пройденные уроки,
            баллы XP, серия дней, достижения и карточки интервального повторения (SRS).
          </li>
          <li>
            <strong className="text-foreground">Переводчик и ИИ-репетитор:</strong> отправленные вами фразы
            обрабатываются для выдачи перевода или объяснения (через собственную ML-модель и Cloudflare Workers AI).
            Мы не используем личные переписки для рекламного таргетинга.
          </li>
        </ul>
      </section>

      <section className="space-y-2 rounded-2xl border border-border bg-card/60 p-5">
        <h2 className="text-base font-extrabold text-foreground">2. Аналитика и cookies</h2>
        <p className="text-muted-foreground">
          На сайте используется <strong className="text-foreground">Cloudflare Web Analytics</strong> для
          подсчёта посещаемости и технических ошибок без сторонних рекламных трекеров и перекрёстного
          отслеживания. Технические cookies применяются только для сессии входа, темы оформления и
          гостевого прогресса.
        </p>
      </section>

      <section className="space-y-2 rounded-2xl border border-border bg-card/60 p-5">
        <h2 className="text-base font-extrabold text-foreground">3. Передача третьим лицам</h2>
        <p className="text-muted-foreground">
          Мы не продаём и не передаём ваши персональные данные рекламодателям или брокерам данных.
          Инфраструктура платформы работает на базе <strong className="text-foreground">Cloudflare</strong>{' '}
          (хостинг и Workers AI) и <strong className="text-foreground">Supabase</strong> (аутентификация и база данных).
        </p>
      </section>

      <section className="space-y-2 rounded-2xl border border-border bg-card/60 p-5">
        <h2 className="text-base font-extrabold text-foreground">4. Ваши права и удаление данных</h2>
        <p className="text-muted-foreground">
          Вы можете в любой момент очистить локальный прогресс в настройках браузера или запросить удаление
          учётной записи и связанного с ней прогресса, написав в репозиторий проекта:{' '}
          <a
            href="https://github.com/Snowstormme/lezgica/issues"
            target="_blank"
            rel="noopener noreferrer"
            className="font-semibold text-primary underline underline-offset-4"
          >
            github.com/Snowstormme/lezgica/issues
          </a>
          .
        </p>
      </section>
    </LegalPageShell>
  );
}
