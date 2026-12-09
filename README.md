# minis
Персональный сайт. GitHub Pages.

## Настройка
1. Settings → Pages → Source → GitHub Actions.
2. Локально: `pip install -r requirements.txt`, затем `python scripts/authorize.py`. Авторизуйтесь в Telegram; сохраните выведенную строку только как секрет.
3. Settings → Secrets and variables → Actions: создайте TG_API_ID, TG_API_HASH, TG_SESSION (repository secrets). Не добавляйте их в код или коммиты. Сессия предоставляет доступ к аккаунту; используйте отдельный аккаунт с доступом только к публичным каналам.
4. Actions → Deploy minis → Run workflow.

Обновление каждые 30 минут. На сайт попадают только фото из minissschannel и minissslife.