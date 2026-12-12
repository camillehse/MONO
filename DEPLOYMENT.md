# MONO · публикация для ИДЗ2

## 1. GitHub и история

Создать аккаунт на https://github.com/signup самостоятельно; пароль не передавать. Создать публичный пустой репозиторий MONO, без README и лицензии. Авторство коммитов настроить своим именем и GitHub noreply email.

В Терминале Mac открыть папку проекта. Среда агента не смогла создать .git, поэтому выполнить вручную:

```sh
cd "$HOME/Documents/habit garden"
git init -b main
```

Сначала выбрать только исходное приложение и документы (не git add .):

```sh
git add src public supabase package.json package-lock.json index.html vite.config.ts tsconfig.json tsconfig.app.json tsconfig.node.json components.json .oxlintrc.json .gitignore .env.example README.md PRD.md DESIGN.md ARCHITECTURE.md SETUP_CLOUD.md
git diff --cached --stat
git commit -m "chore: import existing MONO application from IDZ1"
git add tests scripts playwright.config.ts .github DEPLOYMENT.md SECURITY_AUDIT.md IDZ2_STATUS.md
git commit -m "test: add regression tests, security checks and Pages deployment"
npm run security:repo
```

Первый коммит фиксирует существующий проект на момент начала ИДЗ2, включая подготовленные настройки. Даты и прошлые коммиты ИДЗ1 не воссоздаются. Если Git попросит имя/email, настроить user.name и user.email и повторить commit. Заменить USERNAME в командах ниже:

```sh
git remote add origin https://github.com/USERNAME/MONO.git
git push -u origin main
```

Для входа использовать GitHub Desktop или штатный механизм авторизации Git, не пароль/токен в URL. После следующих исправлений делать новые осмысленные коммиты.

## 2. Настройки публикации

В репозитории Settings → Secrets and variables → Actions → Variables добавить:

- VITE_SUPABASE_URL — HTTPS Project URL.
- VITE_SUPABASE_PUBLISHABLE_KEY — публичный sb_publishable_ ключ (не secret/service_role).

Эти значения встраиваются в клиентскую сборку. .env.local не загружать. Settings → Pages → Source: GitHub Actions. Затем Actions → Test and deploy MONO → Run workflow (или новый push).

Workflow: lint, unit, аудит, smoke и браузерные тесты → облачная сборка → Pages → публичный smoke. Ссылка приложения появляется в github-pages. Для сдачи нужна ссылка на полностью успешный запуск того же коммита, а не только на зелёный job build.

## 3. Supabase

В Authentication → URL Configuration указать Site URL с полным HTTPS адресом приложения, включая /MONO/. Добавить этот же адрес в Redirect URLs. Проверить, что выполнен supabase/schema.sql, RLS включён, доступны регистрация и отправка подтверждения email. Не запускать повторно SQL на личной базе без понимания миграции.

Проверяющий регистрирует свой тестовый аккаунт, подтверждает email и входит. Пароль автора не сообщается. Если регистрация ограничена или почта не приходит, заранее согласовать отдельный тестовый доступ.

## 4. Публичная проверка

В новом приватном окне открыть HTTPS ссылку и пройти регистрацию/вход аккаунта A. Создать тестовую привычку, отметить сегодня, проверить статистику, календарь и график. Повторная отметка недоступна. Обновить страницу, выйти и войти: запись и отметка на месте.

В другом изолированном профиле войти аккаунтом B: записей A нет. Создать запись B, убедиться, что A её не видит. На тестовой записи проверить отмену удаления, затем подтверждение и перезагрузку. Для полноценной проверки RLS дополнительно отправить запрос чтения/удаления записи A с сессией B: данные A не возвращаются и не меняются. Токены не сохранять в документах и отчётах.

Проверить экран телефона, ошибки консоли, отсутствие личных данных в публичном коде и доступность репозитория без входа.

## 5. Сдать до конца 13 декабря

1. HTTPS ссылку MONO и пояснение самостоятельной регистрации.
2. Ссылку на публичный репозиторий.
3. Ссылку Actions на успешный запуск опубликованного коммита (при ошибке — честно ссылку на ошибочный запуск).
4. Короткий комментарий об изменениях после ИДЗ1 и фактически выполненных проверках. Не выдавать подготовленные тесты за пройденные.

До 18 декабря выполнить peer review двух назначенных работ. Пока назначения нет, этот пункт выполнить невозможно.
