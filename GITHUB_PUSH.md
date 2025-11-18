# Инструкция по загрузке кода в GitHub

## Проблема
Автоматический push не работает из-за требований аутентификации GitHub.

## Решение: Ручная загрузка через GitHub веб-интерфейс

### Вариант 1: Через GitHub веб-интерфейс (самый простой)

1. **Откройте репозиторий**: https://github.com/ahmed11551/molitva-namaz

2. **Если репозиторий пустой**, вы увидите инструкцию для загрузки файлов:
   - Нажмите "uploading an existing file"
   - Или используйте кнопку "Add file" → "Upload files"

3. **Загрузите все файлы** из папки `prayer-debt-calculator`:
   - Выберите все файлы (кроме `node_modules`, `.next`, `.env*`)
   - Перетащите их в браузер или выберите через "choose your files"
   - Нажмите "Commit changes"

### Вариант 2: Через GitHub Desktop

1. **Скачайте GitHub Desktop**: https://desktop.github.com/

2. **Установите и войдите** в свой GitHub аккаунт

3. **Добавьте локальный репозиторий**:
   - File → Add Local Repository
   - Выберите папку: `C:\Users\Dev-Ops\Desktop\prayer-debt-calculator`
   - Нажмите "Add repository"

4. **Опубликуйте репозиторий**:
   - Нажмите "Publish repository"
   - Выберите: `ahmed11551/molitva-namaz`
   - Нажмите "Publish repository"

### Вариант 3: Через командную строку с Personal Access Token

1. **Создайте Personal Access Token**:
   - GitHub → Settings → Developer settings → Personal access tokens → Tokens (classic)
   - Generate new token (classic)
   - Выберите scope: `repo` (полный доступ к репозиториям)
   - Скопируйте токен

2. **Используйте токен для push**:
   ```bash
   git push -u origin main
   # Когда попросит username: введите ваш GitHub username
   # Когда попросит password: вставьте Personal Access Token (не пароль!)
   ```

### Вариант 4: Через SSH ключ

1. **Проверьте наличие SSH ключа**:
   ```bash
   ls ~/.ssh
   # Должны быть файлы: id_rsa и id_rsa.pub (или id_ed25519)
   ```

2. **Если ключа нет, создайте**:
   ```bash
   ssh-keygen -t ed25519 -C "your_email@example.com"
   # Нажмите Enter для всех вопросов
   ```

3. **Добавьте ключ в GitHub**:
   - Скопируйте публичный ключ: `cat ~/.ssh/id_ed25519.pub`
   - GitHub → Settings → SSH and GPG keys → New SSH key
   - Вставьте ключ и сохраните

4. **Используйте SSH URL**:
   ```bash
   git remote set-url origin git@github.com:ahmed11551/molitva-namaz.git
   git push -u origin main
   ```

## Текущий статус

✅ Git репозиторий инициализирован  
✅ Все файлы закоммичены (106 файлов, 10270 строк)  
✅ Remote origin настроен: `https://github.com/ahmed11551/molitva-namaz.git`  
✅ Ветка: `main`  
⏳ Осталось: загрузить в GitHub

## Проверка после загрузки

После успешной загрузки проверьте:
1. Откройте https://github.com/ahmed11551/molitva-namaz
2. Убедитесь, что все файлы видны
3. Проверьте, что есть файлы: `package.json`, `README.md`, `app/`, `components/` и т.д.

## Следующие шаги после загрузки

1. **Деплой на Vercel**:
   - Импортируйте репозиторий в Vercel
   - Добавьте environment variables
   - Deploy

2. **Настройка Telegram Mini App**:
   - Создайте бота через @BotFather
   - Используйте `/newapp` для создания Web App
   - Укажите URL вашего Vercel деплоя

## Полезные команды

```bash
# Проверить статус
git status

# Посмотреть коммиты
git log --oneline

# Проверить remote
git remote -v

# Попробовать push снова
git push -u origin main
```

