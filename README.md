# MONO — Habit Tracker

Русскоязычный трекер с личным аккаунтом, добавлением и удалением привычек, ежедневной отметкой, календарём и графиками. React + TypeScript + Vite, Tailwind CSS, shadcn/ui, Recharts и Supabase.

## Запуск после распаковки

Нужны Node.js и npm. Фактически проверено с Node.js 26.13.0 и npm 11.20.0.

```sh
npm ci
```

Для настоящего аккаунта создайте свой проект Supabase, выполните `supabase/schema.sql` в SQL Editor и скопируйте `.env.example` в `.env.local`. Заполните Project URL и Publishable key. Подробная инструкция: [SETUP_CLOUD.md](SETUP_CLOUD.md). Ключи и данные автора в архив не включены.

```sh
npm run dev
```

Откройте http://localhost:5173/ или адрес из вывода Vite. Для проверки подтверждения email настройте Site URL и Redirect URLs в Supabase на этот адрес.

Без `.env.local` доступен локальный режим, явно обозначенный в интерфейсе. Он позволяет проверить Dashboard, но не демонстрирует настоящую авторизацию. Для проверки облака преподавателю нужен собственный Supabase-проект и тестовый аккаунт; пароль автора не передаётся.

## ИДЗ2: тесты и публикация

Нужен Node.js 26. Автотесты расчётов работают без дополнительных зависимостей:

```sh
npm test
npm run lint
npm run build
npm run test:smoke
```

Smoke проверяет production HTML и доступность его JS/CSS по HTTP. Для браузерных тестов установите фиксированную версию тестового инструмента (не меняет lockfile приложения):

```sh
npm install --no-save --package-lock=false @playwright/test@1.56.1
npx playwright install chromium
VITE_SUPABASE_URL= VITE_SUPABASE_PUBLISHABLE_KEY= npm run build
npm run test:e2e
```

Браузерные тесты используют отдельное хранилище и локальный режим: создание, отметка, блокировка повтора, перезагрузка, пустое название, отмена и подтверждение удаления. Они не подтверждают работу живой Supabase. Проверка опубликованной формы входа: `PLAYWRIGHT_BASE_URL=https://ВАШ-АДРЕС/ npm run test:public`.

[Публикация и проверка двух аккаунтов](DEPLOYMENT.md). [Аудит и ограничения безопасности](SECURITY_AUDIT.md). Workflow `.github/workflows/deploy.yml` запускает проверки, собирает облачную версию, публикует в GitHub Pages и проверяет публичный экран входа. Пока репозиторий не создан и workflow не запущен, CI/CD считается подготовленным, а не проверенным.

## Проверки и документы

```sh
npm run build
npm run lint
```

Build проверяет TypeScript и собирает dist, lint запускает Oxlint. Верифицированные результаты и ограничения: `VERIFICATION.md`. Идея и сценарии: `PRD.md`; оформление: `DESIGN.md`; структура данных: `ARCHITECTURE.md`.

Материалы итоговой сдачи: `REFLECTION.md`, `SUBMISSION_COMMENT.md`, `VIDEO_SCRIPT.md`, `SUBMISSION_CHECKLIST.md`, `README_SUBMISSION.md` и актуальный референс в references. Видео записывается отдельно автором; файл сценария не заменяет видео.

## Хранение

В облачном режиме привычки находятся в PostgreSQL Supabase и ограничены своим аккаунтом. Сессию ведёт официальный Supabase SDK. Старый локальный формат `habit-garden:v1` сохранён; перенос в аккаунт только по отдельной кнопке, без удаления исходных данных. Удаление привычки после подтверждения необратимо. Ограничения описаны в ARCHITECTURE.md.
