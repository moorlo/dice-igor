# Roll20 — Owlbear Rodeo D20 Extension

Кинематографичный D20-роллер для Owlbear Rodeo: собственная 3D-геометрия икосаэдра, Three.js, частицы, критические результаты и синхронизация бросков через metadata API комнаты.

## Локальная разработка

```bash
npm install
npm run dev
npm run build
```

## Публикация

Репозиторий публикуется GitHub Actions на GitHub Pages. После включения Pages через **Settings → Pages → GitHub Actions** manifest будет доступен по адресу:

`https://USERNAME.github.io/REPOSITORY/manifest.json`

В Owlbear Rodeo: профиль → **Add Extension** → вставить эту ссылку.

## Честность и сеть

Результат выбирается через `crypto.getRandomValues` до начала анимации и передаётся другим игрокам вместе с уникальным ID. Повторная обработка одного события защищена локальным набором ID. Физически вдохновлённая траектория одинакова по событию, а видимые цифры соответствуют объявленному результату.
