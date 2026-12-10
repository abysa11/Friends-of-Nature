# Sproutly

Экологические игры для 1–3 классов: учитель открывает комнату, класс играет на доске или с телефонов, общий лес растёт от очков.

Всё приложение лежит в папке [`sproutly/`](sproutly/) — там же подробный [README](sproutly/README.md).

## Запуск локально

```bash
cd sproutly
node server/server.js
```

Сайт и API: http://localhost:3000

## Где работает

- Сайт: Vercel, проект `sproutly`, Root Directory `sproutly` (деплой из `main`).
- API комнат: Render, сервис `friends-of-nature` (`render.yaml`). Папка `friends-of-nature/` — только переходник для старых настроек Render, он запускает `sproutly/server/server.js`.
