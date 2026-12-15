<p align="center">
  <a href="https://kuum-oss.github.io/alchemised-play/"><img src="assets/png/AppIcon.png" width="164" alt="Alchemised · золотая буква A и луна"></a>
</p>

<h1 align="center">Alchemised · Под железным небом</h1>
<p align="center"><strong>Неофициальная фан-игра по роману SenLinYu</strong> · 0.12.2</p>

<p align="center">
  <a href="https://kuum-oss.github.io/alchemised-play/"><strong>Играть в браузере</strong></a>
  &nbsp; · &nbsp;
  <a href="https://github.com/kuum-oss/Alchemised/releases/download/v0.12.2-desktop/Alchemised-0.12.2.app.zip"><strong>Скачать для Mac (.app.zip)</strong></a>
  &nbsp; · &nbsp;
  <a href="https://github.com/kuum-oss/Alchemised/releases/download/v0.12.2-desktop/Alchemised-Windows-0.12.2.exe"><strong>Скачать для Windows (.exe)</strong></a>
</p>

<p align="center">Unofficial fan game by <a href="https://github.com/kuum-oss">kuum-oss</a> · Russian interface · English and Russian dialogue</p>

Хелена приходит в себя в лаборатории. Сначала ей предстоит разобраться, что с ней сделали. Дальше важны детали, которые легко пропустить при первом осмотре. Запоминайте лица, возвращайтесь к знакомым предметам и сопоставляйте наблюдения в дневнике.

В версии 0.12.2 доступны пролог и избранные сцены из глав 1 и 3–24. В режиме практики можно отдельно пройти 26 мини-игр без изменения сюжетного сохранения. В главах 20–24 рост Хелены и положение её ног теперь учитывают перспективу каждой локации.

> В игре есть сцены насилия и самоповреждения. Руководства и файлы сценариев содержат спойлеры.

## Как начать

| Версия | Запуск |
| --- | --- |
| [Браузер](https://kuum-oss.github.io/alchemised-play/) | Откройте игру на GitHub Pages. Вход и установка не требуются. |
| [macOS · Apple Silicon](https://github.com/kuum-oss/Alchemised/releases/download/v0.12.2-desktop/Alchemised-0.12.2.app.zip) | Распакуйте ZIP и откройте `Alchemised-0.12.2.app`. |
| [Windows 10 и 11](https://github.com/kuum-oss/Alchemised/releases/download/v0.12.2-desktop/Alchemised-Windows-0.12.2.exe) | Запустите EXE. Он распакует игру в `%LOCALAPPDATA%\kuum-oss\Alchemised\0.12.2` и откроет отдельное окно Edge. Если Edge недоступен, откроется стандартный браузер. |

Для скачивания нужен доступ к приватному [релизу на GitHub](https://github.com/kuum-oss/Alchemised/releases/tag/v0.12.2-desktop). Веб-версия доступна всем. Обе настольные версии работают без интернета. Прогресс хранится локально и не синхронизируется между устройствами. У приложения для Mac локальная подпись без нотариальной проверки Apple. EXE не подписан цифровым сертификатом.

## Управление

| Клавиша | Действие |
| --- | --- |
| Enter | Продолжить игру или прочитать следующую реплику |
| WASD или стрелки | Перемещение |
| E | Взаимодействие |
| L | Переключить русский и английский текст диалога |
| J | Открыть дневник |
| G в главном меню | Практика |
| Esc | Пауза |

## Публикация сайта

При изменении игровых файлов в `main` [GitHub Actions](https://github.com/kuum-oss/Alchemised/actions/workflows/web.yml) собирает `dist/`, запускает `node test.cjs --web` и передаёт прошедшие проверку файлы в [alchemised-play](https://github.com/kuum-oss/alchemised-play). При изменении сборки [Pages](https://github.com/kuum-oss/alchemised-play/actions/workflows/pages.yml) обновляет [сайт игры](https://kuum-oss.github.io/alchemised-play/). Обе задачи можно запустить вручную через **Actions → Run workflow**.

Сайт публичный. В браузере доступны собранный HTML, JavaScript, реплики, переводы и изображения WebP. В исходном репозитории остаются оригинальные PNG и инструменты сборки. Для отправки файлов используется ключ деплоя `ALCHEMISED_PLAY_DEPLOY_KEY` с правом записи в репозиторий сайта. Прогресс с предыдущего домена автоматически не переносится.

## Работа с кодом

Для локального запуска откройте `game.html` в корне распакованного проекта. Оставьте папку [assets/png](assets/png) рядом с файлом. Она содержит 69 игровых изображений и логотип.

На Mac команда `bash build.sh` собирает приложение с исходными PNG через Swift. Для компактных сборок нужны Python 3 и `cwebp`. Windows-сборка на Mac дополнительно использует Mono (`mcs` и `mono`) и штатную утилиту `sips`.

| Команда | Результат |
| --- | --- |
| `python3 packaging/build_web.py` | Статический сайт в `dist/` со сжатыми копиями изображений WebP |
| `bash build.sh --compact` | Приложение для Mac и ZIP в `build/` |
| `python3 packaging/build_windows.py` | Один Windows EXE в `build/` с теми же файлами, что и на сайте |

Игровой движок и интерфейс используют JavaScript и Canvas. Оболочка для macOS написана на Swift с WebKit. Сценарии глав 20–24 находятся в [episodes](episodes), исходники мини-игр глав 15–24 в [modules](modules).

Для проверки проекта нужны Node.js и Python 3. Внешние пакеты устанавливать не нужно.

```sh
python3 repack.py --check
node test.cjs
```

После изменений в сценариях или модулях запустите `python3 repack.py`. На Mac команда `./Dev.command --check` также выполняет тесты и собирает приложение. Для необязательной сверки реплик задайте путь к своей копии английского издания через переменную `ALCHEMISED_EPUB`. Сам EPUB в репозиторий не входит.

[Руководство](GUIDE.md) · [Мини-игры и управление](GAMEPLAY.md) · [Иллюстрации](ART.md)

## Fan project and license

This independent fan project is unaffiliated with SenLinYu and the publisher. The [MIT License](LICENSE) applies to the original software code. It does not grant rights to the novel, its characters, quoted passages, translations or artwork. The game includes excerpts from the book in its source files.

Проект создан поклонником романа и не связан с автором или издательством. [Лицензия MIT](LICENSE) распространяется на оригинальный программный код игры. Книжный текст, персонажи, переводы и иллюстрации в эту лицензию не входят.
