# Инструкция по деплою на Vercel

## Быстрый старт

### 1. Подготовка проекта

1. Убедитесь, что все изменения закоммичены:
```bash
git add .
git commit -m "Prepare for Vercel deployment"
```

2. Запушите код в GitHub/GitLab/Bitbucket:
```bash
git push origin main
```

### 2. Деплой на Vercel

#### Вариант A: Через веб-интерфейс Vercel

1. Перейдите на [vercel.com](https://vercel.com)
2. Войдите через GitHub/GitLab/Bitbucket
3. Нажмите "Add New Project"
4. Выберите ваш репозиторий `prayer-debt-calculator`
5. Настройте проект:
   - **Framework Preset**: Next.js (определится автоматически)
   - **Root Directory**: `./` (корень проекта)
   - **Build Command**: `npm run build` (или `pnpm build`)
   - **Output Directory**: `.next` (по умолчанию)
   - **Install Command**: `npm install` (или `pnpm install`)

6. Добавьте Environment Variables:
   - `NEXT_PUBLIC_SUPABASE_URL` - URL вашего Supabase проекта
   - `NEXT_PUBLIC_SUPABASE_ANON_KEY` - Anon key из Supabase
   - `NEXT_PUBLIC_DEV_SUPABASE_REDIRECT_URL` - URL вашего Vercel деплоя (например: `https://your-app.vercel.app`)

7. Нажмите "Deploy"

#### Вариант B: Через Vercel CLI

1. Установите Vercel CLI:
```bash
npm i -g vercel
```

2. Войдите в Vercel:
```bash
vercel login
```

3. Деплой:
```bash
vercel
```

4. Добавьте переменные окружения:
```bash
vercel env add NEXT_PUBLIC_SUPABASE_URL
vercel env add NEXT_PUBLIC_SUPABASE_ANON_KEY
vercel env add NEXT_PUBLIC_DEV_SUPABASE_REDIRECT_URL
```

5. Для production деплоя:
```bash
vercel --prod
```

### 3. Настройка Supabase

1. Перейдите в ваш Supabase проект
2. Settings → API
3. Скопируйте:
   - **Project URL** → `NEXT_PUBLIC_SUPABASE_URL`
   - **anon public** key → `NEXT_PUBLIC_SUPABASE_ANON_KEY`

4. Settings → Authentication → URL Configuration
5. Добавьте ваш Vercel URL в:
   - **Site URL**: `https://your-app.vercel.app`
   - **Redirect URLs**: `https://your-app.vercel.app/**`

### 4. Настройка базы данных

1. В Supabase перейдите в SQL Editor
2. Выполните скрипт из `scripts/001_create_tables.sql`
3. Проверьте, что все таблицы созданы

### 5. Настройка Telegram Mini App

1. Откройте [@BotFather](https://t.me/botfather) в Telegram
2. Создайте бота (если еще не создан):
   ```
   /newbot
   ```
3. Создайте Web App:
   ```
   /newapp
   ```
4. Выберите вашего бота
5. Укажите название приложения
6. Укажите URL: `https://your-app.vercel.app`
7. Добавьте описание (опционально)
8. Добавьте иконку (опционально)

9. Получите username бота и добавьте в Vercel:
   ```bash
   vercel env add NEXT_PUBLIC_TELEGRAM_BOT_USERNAME
   # Введите username бота (без @)
   ```

10. Передеплойте приложение:
   ```bash
   vercel --prod
   ```

### 6. Проверка работы

1. Откройте ваш Vercel URL в браузере
2. Проверьте, что приложение загружается
3. Попробуйте зарегистрироваться
4. Проверьте работу всех функций

### 7. Тестирование Telegram Mini App

1. Откройте вашего бота в Telegram
2. Нажмите на кнопку меню (если есть) или отправьте команду `/start`
3. Нажмите на кнопку "Web App" или "Open App"
4. Проверьте, что приложение открывается внутри Telegram
5. Проверьте работу всех функций

## Troubleshooting

### Проблема: Ошибка при сборке

**Решение:**
- Проверьте, что все зависимости установлены
- Проверьте логи сборки в Vercel Dashboard
- Убедитесь, что TypeScript ошибки не критичны (в `next.config.mjs` установлено `ignoreBuildErrors: true`)

### Проблема: Ошибка аутентификации

**Решение:**
- Проверьте, что `NEXT_PUBLIC_SUPABASE_URL` и `NEXT_PUBLIC_SUPABASE_ANON_KEY` правильно установлены
- Проверьте Redirect URLs в Supabase
- Убедитесь, что `NEXT_PUBLIC_DEV_SUPABASE_REDIRECT_URL` указывает на ваш Vercel URL

### Проблема: Telegram Mini App не открывается

**Решение:**
- Проверьте, что URL правильно указан в BotFather
- Убедитесь, что приложение доступно по HTTPS
- Проверьте, что заголовки в `next.config.mjs` правильно настроены
- Проверьте консоль браузера на ошибки

### Проблема: База данных не работает

**Решение:**
- Убедитесь, что SQL скрипт выполнен в Supabase
- Проверьте RLS (Row Level Security) политики
- Проверьте, что пользователь имеет права на таблицы

## Полезные команды

```bash
# Локальная разработка
npm run dev

# Сборка для production
npm run build

# Запуск production версии локально
npm run start

# Проверка типов
npm run lint

# Просмотр логов Vercel
vercel logs

# Просмотр переменных окружения
vercel env ls
```

## Дополнительные ресурсы

- [Vercel Documentation](https://vercel.com/docs)
- [Next.js Deployment](https://nextjs.org/docs/deployment)
- [Supabase Documentation](https://supabase.com/docs)
- [Telegram Mini Apps](https://core.telegram.org/bots/webapps)

