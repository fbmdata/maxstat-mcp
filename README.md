# MaxStat MCP

[![MCP](https://img.shields.io/badge/MCP-Streamable%20HTTP-4830E6)](https://modelcontextprotocol.io/)
[![Tools](https://img.shields.io/badge/MCP_tools-16-4830E6)](#инструменты-mcp)
[![Version](https://img.shields.io/badge/release-1.3.0-4830E6)](CHANGELOG.md)
[![License: MIT](https://img.shields.io/badge/License-MIT-yellow.svg)](LICENSE)
[![Official MCP Registry](https://img.shields.io/badge/Official_MCP_Registry-live-2EA44F)](https://registry.modelcontextprotocol.io/v0/servers?search=io.github.fbmdata%2Fmaxstat-mcp)
[![Glama](https://img.shields.io/badge/Glama-listed-2EA44F)](https://glama.ai/mcp/connectors/io.github.fbmdata/maxstat-mcp)

**Поиск и аналитика каналов и публикаций MAX в вашем AI-клиенте.**

Разработчик и оператор: **ООО «ФБМ Аналитикс» / FBM Analytics**.

[Русский](#русский) · [English](#english)

[Получить API-токен](https://maxstat.ru/dashboard/api) ·
[Подключить MaxStat MCP](#быстрый-старт) ·
[16 инструментов MCP](#инструменты-mcp) ·
[Что нового в MaxStat](UPDATES.md) ·
[Установка через AI-агента](llms-install.md)

![Демонстрация MaxStat MCP](assets/maxstat-mcp-demo.gif)

> Сервер работает на MaxStat. Здесь — плагины, skill, настройки подключения
> и документация. Исходный код сервера и базы данных закрыты.

## Русский

### Что нового

**Показатели канала на дату.** Получайте рост аудитории, просмотры, ERR, ER,
рекламу, упоминания и сравнение с похожими каналами через
`get_channel_metrics`. Один вызов стоит 5 кредитов.
[Поля, даты и ограничения](docs/channel-metrics.md).

**Отбор каналов.** Фильтруйте и сортируйте каналы по просмотрам, ERR, росту
за 30 дней, упоминаниям и доле рекламы. Поиск стоит 3 кредита.
[Показатели и ограничения](#фильтры-и-сортировка-каналов).

**Метрики публикаций.** Сравнивайте просмотры, лайки и комментарии через
24 часа и 7 дней в REST-полях `at_24h` и `at_7d`.
[Состояние и точность замеров](#метрики-и-ссылки-публикаций).

**Мониторинг и уведомления.** Отслеживайте каналы и ключевые фразы в публикациях
и комментариях MAX. Получайте события в MAX, Telegram или на Webhook.
Настройка — в [личном кабинете](https://maxstat.ru/dashboard/monitoring).

[Новости сервиса, API и MCP](UPDATES.md) · [Версии интеграции](CHANGELOG.md).

### Возможности

| Область             | Какие данные возвращает MCP                                                                                                                 |
| ------------------- | ------------------------------------------------------------------------------------------------------------------------------------------- |
| Поиск каналов       | Текст, ID, ник или ссылка MAX/MaxStat, фильтры по категории, доступу, аудитории, просмотрам, росту и другим показателям                     |
| Карточка канала     | ID, название, описание, аватар, URL, публичный или закрытый доступ, подписчики, публикации, категории, даты и статус РКН, когда он доступен |
| Динамика аудитории  | Дневные значения, минимум, максимум, абсолютный и процентный рост за выбранный период                                                       |
| Просмотры и реакции | Суммарные, средние и максимальные значения на публикацию и текущие показатели по дням выхода публикаций                                     |
| Активность канала   | Число публикаций, дневная история и распределение по тексту, фото, видео, файлам и другим форматам                                          |
| Поиск публикаций    | Поиск по тексту, каналу, формату и датам; сортировка по просмотрам и реакциям                                                               |
| Карточка публикации | Текст и ссылки в нём, URL, вложения, просмотры, реакции, даты, признак удаления и источник пересылки                                        |
| История публикации  | Дневные значения просмотров и реакций                                                                                                       |
| Пересылки           | Найденные репосты, их URL, даты и ID каналов назначения                                                                                     |
| Тариф и расход      | Статус тарифа, период, включённые, купленные, использованные и оставшиеся кредиты и история списаний                                        |

`add_channel` добавляет публичный или доступный по приглашению канал в очередь
сбора данных MaxStat.

Мониторинг и Webhook настраиваются в
[личном кабинете](https://maxstat.ru/dashboard/monitoring). Через MCP они
недоступны. [Как настроить мониторинг](#мониторинг-в-личном-кабинете).

### Размер индекса

<!-- maxstat:index:ru:start -->

**Индекс поиска API.**

| На 30 декабря 2026 года |           Всего |
| ----------------------- | --------------: |
| Каналы MAX              |     **796 567** |
| Публикации              | **213 891 787** |
| Категории               |          **42** |

Итоги поиска без фильтров: публичные и приватные каналы, публикации включая удалённые.

[Источник: MaxStat API](https://maxstat.ru/api/docs).

<!-- maxstat:index:ru:end -->

### Быстрый старт

1. Создайте токен в
   [личном кабинете MaxStat API](https://maxstat.ru/dashboard/api).
2. Не публикуйте токен и не добавляйте его в Git.
3. Выберите платформу ниже.
4. Перезапустите клиент и проверьте, что доступны 16 инструментов MaxStat.

| Параметр             | Значение                     |
| -------------------- | ---------------------------- |
| Endpoint             | `https://maxstat.ru/api/mcp` |
| Транспорт            | Streamable HTTP              |
| Авторизация          | API-токен                    |
| Заголовок            | `X-API-Token: <API_TOKEN>`   |
| Переменная окружения | `MAXSTAT_API_TOKEN`          |

### Установка по платформам

| Платформа               | Способ                                                  |
| ----------------------- | ------------------------------------------------------- |
| Codex / ChatGPT desktop | Репозиторий-маркетплейс и нативный Codex-плагин         |
| Claude Code             | Claude-compatible marketplace                           |
| VS Code                 | Agent Plugins marketplace или прямой `.vscode/mcp.json` |
| GitHub Copilot CLI      | Общий Claude/Copilot marketplace                        |
| Gemini CLI              | Gemini extension с защищённой настройкой токена         |
| Cursor                  | Установка по ссылке или `~/.cursor/mcp.json`            |
| Windsurf                | `~/.codeium/windsurf/mcp_config.json`                   |
| JetBrains AI Assistant  | MCP-настройки IDE                                       |
| Claude Desktop          | Локальный мост `mcp-remote`                             |
| Cline                   | Удалённый Streamable HTTP из `llms-install.md`          |
| Yandex AI Studio        | [Внешний MCP-сервер](#российские-ии-платформы)          |
| Timeweb Cloud           | [Инструменты агента](#российские-ии-платформы)          |
| Just AI Agent Platform  | [Подключение по URL](#российские-ии-платформы)          |
| Другие клиенты          | Универсальный Streamable HTTP JSON                      |

#### Российские ИИ-платформы

Для подключения нужен [API-токен MaxStat](https://maxstat.ru/dashboard/api).
Локальная установка не требуется. Инструкции составлены по документации платформ.
Сквозная проверка в их кабинетах пока не проводилась.

1. Создайте подключение в выбранной платформе по таблице ниже.
2. Укажите адрес `https://maxstat.ru/api/mcp` и транспорт **Streamable HTTP**.
3. Сохраните токен в настройках авторизации. Не вставляйте его в URL, чат или инструкции
   агента. Оставьте подключение приватным. Запросы расходуют общий баланс MaxStat API и MCP.

| Платформа | Где создать подключение | Авторизация |
| --------- | ----------------------- | ----------- |
| [Yandex AI Studio](https://aistudio.yandex.ru/ru/docs/ai-studio/operations/mcp-servers/connect-external) | Agent Core → MCP-серверы → Создать MCP-сервер → Внешний MCP-сервер | Токен доступа → заголовок `X-API-Token` |
| [Timeweb Cloud](https://timeweb.cloud/docs/ai-agents/mcp-server) | ИИ-сервисы → Агенты → MCP-серверы → Добавить → HTTP | Кастомные заголовки → `X-API-Token` |
| [Just AI Agent Platform](https://docs.agentplatform.just-ai.com/integrations/mcp-servers/) | Создайте подключение MCP по URL и задайте имя коллекции `maxstat` | Выберите учётные данные, передающие `X-API-Token` или `Authorization: Bearer <API_TOKEN>`. Проверьте доступный формат в кабинете. |

В Yandex AI Studio также доступен
[готовый шаблон MaxStat](https://aistudio.yandex.ru/ru/docs/ai-studio/concepts/mcp-hub/templates#maxstat).
Для него нужен тот же API-токен.

Сохраните подключение и добавьте инструменты агента. Для проверки разрешите
`get_categories` и попросите агента «Вызови инструмент MaxStat для получения категорий
каналов MAX и покажи первые пять». В истории запуска проверьте вызов инструмента и ответ.
Если возникла ошибка `401`, проверьте имя заголовка и токен. Для `X-API-Token` префикс
`Bearer` не нужен.

#### n8n

Скачайте JSON нужного сценария и выберите **Import from File** в меню рабочего процесса.

- [Каналы по числу подписчиков](workflows/maxstat-channels.json) — до 10 каналов по теме.
- [Публикации по просмотрам](workflows/maxstat-posts.json) — до 10 доступных публикаций
  за семь завершённых календарных дней по Москве. Сортировка по общему числу просмотров
  публикации, не по приросту за неделю.

Откройте узел **MCP Client**. В **Header Auth** создайте или выберите учётные данные
с именем заголовка `X-API-Token` и значением из [кабинета](https://maxstat.ru/dashboard/api).
В JSON измените `search` с «электромобили» на свою тему. В сценарии публикаций сохраните
выражения дат. Нажмите **Execute Workflow** и откройте результат узла MCP Client.
Один запуск выполняет один поиск за 3 кредита. Расписания и рассылки выключены.
Если узел не распознан, проверьте наличие обычного MCP Client версии 1.1 в вашей сборке.

Оба файла проверены в n8n 2.50.17. Импорт выполнен с исходными настройками.
Для проверки вызовов и дат использован локальный MCP-сервер без авторизации.

#### Salebot и Альбато

Инструкции основаны на документации платформ. Сквозная проверка в кабинетах не проводилась.

- [Salebot](https://www.salebot.pro/docs/api-mcp-service-integration) — создайте внешнее
  MCP-подключение к `https://maxstat.ru/api/mcp`. Используйте защищённое поле для
  `X-API-Token`. Если такого поля нет, уточните способ у поддержки. Проверьте список
  инструментов через `connector_actions` и вызовите `get_categories` через `connector_call`.
  Для публичного бота ограничьте доступ к платным поискам и данным аккаунта.
- [Альбато](https://help.albato.ru/ru/article/konstruktor-integracij-vstuplenie-xswgep/) —
  в конструкторе приложений создайте REST-подключение с заголовком `X-API-Token`.
  Проверьте его запросом `GET https://maxstat.ru/api/v1/channels/categories`.
  Для поиска каналов добавьте действие `GET https://maxstat.ru/api/v1/channels`
  с параметрами `search` и `limit`. Публикация приложения в каталоге требует модерации.

#### Codex

До запуска Codex сохраните токен в окружении:

```bash
export MAXSTAT_API_TOKEN="<API_TOKEN>"
```

Добавьте marketplace и установите плагин:

```bash
codex plugin marketplace add fbmdata/maxstat-mcp
codex plugin add maxstat@maxstat-plugins
```

Готовые конфигурации передают токен в заголовке `X-API-Token`.
При ручной настройке можно также использовать `Authorization: Bearer <API_TOKEN>`.

Для прямой установки без плагина объедините
[`configs/codex.toml`](configs/codex.toml) со своим
`~/.codex/config.toml`:

```toml
[mcp_servers.maxstat]
url = "https://maxstat.ru/api/mcp"
env_http_headers = { "X-API-Token" = "MAXSTAT_API_TOKEN" }
```

#### Claude Code

```bash
export MAXSTAT_API_TOKEN="<API_TOKEN>"
claude plugin marketplace add fbmdata/maxstat-mcp
claude plugin install maxstat@maxstat-plugins
```

Прямая конфигурация находится в
[`configs/claude-code.json`](configs/claude-code.json).

#### Visual Studio Code

Добавьте marketplace в `settings.json`:

```json
{
  "chat.plugins.marketplaces": ["fbmdata/maxstat-mcp"]
}
```

Откройте Extensions, найдите `@agentPlugins`, выберите `MaxStat MCP` и нажмите
Install. Для прямого подключения скопируйте
[`configs/vscode.json`](configs/vscode.json) в `.vscode/mcp.json`.
VS Code запросит токен в поле пароля.

#### GitHub Copilot CLI

```bash
export MAXSTAT_API_TOKEN="<API_TOKEN>"
copilot plugin marketplace add fbmdata/maxstat-mcp
copilot plugin install maxstat@maxstat-plugins
```

Claude Code, VS Code и GitHub Copilot CLI используют один плагин и skill.

#### Gemini CLI

```bash
gemini extensions install https://github.com/fbmdata/maxstat-mcp
```

Расширение запросит токен и сохранит его как секретную настройку
`MAXSTAT_API_TOKEN`. Инструкции для Gemini — в [`GEMINI.md`](GEMINI.md).

#### Cursor

[![Add MaxStat MCP to Cursor](https://cursor.com/deeplink/mcp-install-dark.svg)](https://cursor.com/en/install-mcp?name=maxstat&config=eyJ1cmwiOiJodHRwczovL21heHN0YXQucnUvYXBpL21jcCIsImhlYWRlcnMiOnsiWC1BUEktVG9rZW4iOiIke2VudjpNQVhTVEFUX0FQSV9UT0tFTn0ifX0%3D)

Перед запуском Cursor задайте `MAXSTAT_API_TOKEN`, затем нажмите кнопку выше.
Альтернатива: объедините
[`configs/cursor.json`](configs/cursor.json) с `~/.cursor/mcp.json`.

#### Cline

Задайте `MAXSTAT_API_TOKEN` до запуска Cline и передайте агенту
[`llms-install.md`](llms-install.md). Он настроит подключение к
`https://maxstat.ru/api/mcp` и проверит список инструментов.

#### Windsurf

Задайте `MAXSTAT_API_TOKEN` до запуска Windsurf и объедините
[`configs/windsurf.json`](configs/windsurf.json) с
`~/.codeium/windsurf/mcp_config.json`. Токен подставляется из
`${env:MAXSTAT_API_TOKEN}`.

#### JetBrains AI Assistant

Откройте **Settings → Tools → AI Assistant → Model Context Protocol (MCP)**,
добавьте HTTP-конфигурацию из
[`configs/jetbrains.json`](configs/jetbrains.json). Вставьте свой токен вместо
`<API_TOKEN>` в настройках IDE.

#### Claude Desktop

Для Claude Desktop используйте локальный мост из
[`configs/claude-desktop.json`](configs/claude-desktop.json).
Нужны Node.js и npm. Токен хранится в локальных настройках Claude Desktop.
Облачному коннектору нужен OAuth 2.1, который MaxStat пока не поддерживает.

#### Универсальная конфигурация

Используйте [`configs/generic-mcp.json`](configs/generic-mcp.json):

```json
{
  "mcpServers": {
    "maxstat": {
      "type": "streamable-http",
      "url": "https://maxstat.ru/api/mcp",
      "headers": {
        "X-API-Token": "<API_TOKEN>"
      }
    }
  }
}
```

### Инструменты MCP

Вызовы оплачиваются кредитами. Цены — в таблицах ниже.

#### Поиск и каталог

| Инструмент        | Что возвращает или делает                                        |   Кредиты |
| ----------------- | ---------------------------------------------------------------- | --------: |
| `get_categories`  | Категории и число каналов в каждой                               | Бесплатно |
| `search_channels` | Каналы по фильтрам; сортировка и разбивка на страницы            |         3 |
| `get_channel`     | Карточка канала по ID                                            |         1 |
| `add_channel`     | Добавляет публичный или доступный по приглашению канал в очередь | Бесплатно |
| `search_posts`    | Публикации по фильтрам; сортировка и разбивка на страницы        |         3 |

#### Аналитика каналов

| Инструмент                | Что возвращает                                                    | Кредиты |
| ------------------------- | ----------------------------------------------------------------- | ------: |
| `get_channel_subscribers` | Минимум, максимум, абсолютный и процентный рост и дневную историю |       5 |
| `get_channel_metrics`     | Показатели канала на дату, методику и покрытие данных             |       5 |
| `get_channel_views`       | Просмотры всего, среднее, максимум и по дням выхода публикаций    |       5 |
| `get_channel_likes`       | Реакции всего, среднее, максимум и по дням выхода публикаций      |       5 |
| `get_channel_posts`       | Число публикаций, форматы и дневную историю активности            |       5 |

#### Аналитика публикаций

| Инструмент       | Что возвращает                                                      | Кредиты |
| ---------------- | ------------------------------------------------------------------- | ------: |
| `get_post`       | Текст, вложения, показатели, источник пересылки и найденные репосты |       1 |
| `get_post_views` | Текущее число просмотров и дневную историю                          |       5 |
| `get_post_likes` | Общее число реакций, разбивку по типам и дневную историю            |       5 |

#### Тариф и использование

| Инструмент                 | Что возвращает                                             |   Кредиты |
| -------------------------- | ---------------------------------------------------------- | --------: |
| `get_account_subscription` | Тариф, статус, период и состояние кредитов                 | Бесплатно |
| `get_account_limits`       | Включённые, купленные, использованные и оставшиеся кредиты | Бесплатно |
| `get_account_usage`        | Постраничную историю списаний по запросам                  | Бесплатно |

#### Параметры и ограничения данных

- ID каналов и публикаций передаются строками, включая отрицательные ID.
  Не преобразуйте их в JavaScript `Number`: возможна потеря точности.
- В поиске `limit` — от 1 до 100, `offset` — от 0; `offset + limit` не больше
  10 000. Для больших выборок уточняйте фильтры.
- В `search_channels.search` передавайте название, текст описания, ID канала,
  ник `@name` или ссылку на канал в MAX/MaxStat. Карточку по известному ID
  получайте через `get_channel` за 1 кредит. Поиск стоит 3 кредита.
- Для рейтинга по росту за 30 дней передайте в `search_channels`
  `order_by=growth_d30_pct` и `order=desc`. Для своего периода получите
  `get_channel_subscribers` по каждому кандидату за 5 кредитов и сравните
  рост за одинаковые даты.
- Для значений показателей на дату используйте `get_channel_metrics`
  за 5 кредитов. Сравнивайте каналы на одну дату с одинаковой
  `metrics.version` и учитывайте периоды из ответа.
- Даты `date_from` и `date_to` задаются как `YYYY-MM-DD`, обе границы включены.
  Истории каналов без дат используют последние 30 дней. Задавайте обе даты
  явно для сравнения; отсутствие снимков не означает нулевую аудиторию.
- `get_post` возвращает найденные пересылки при `include_forwards=true`.
  По умолчанию список не запрашивается. Пустой список не доказывает, что
  пересылок не было.
- `search_posts` поддерживает `is_deleted`: `true` — удалённые публикации,
  `false` — доступные, без параметра — обе группы. В карточке есть
  `is_deleted`, `deleted_at` и `text_links`; позиции ссылок — в единицах UTF-16.
- Передавайте тип строкой в `post_type` для `search_posts` или `GET /api/v1/posts`.
  Среди известных значений есть `poll`, `control` и `call`. Опустите `post_type`,
  чтобы искать по всем типам. Поиск стоит 3 кредита.
- В REST-результатах поиска и карточке публикации `type` — обязательная строка.
  Если встретится незнакомый тип, сохраните исходное значение.
- `get_account_usage` возвращает `items`, от новых к старым; `limit` — 1–100,
  `offset` — от 0. `request_id` связывает списание с запросом.

#### Показатели канала на дату

Передайте строковый `channel_id` в `get_channel_metrics` или
`GET /api/v1/channels/{channel_id}/metrics`. В `date` укажите `YYYY-MM-DD`
или опустите параметр для последней доступной даты. Один вызов стоит 5 кредитов.

Ответ содержит шесть групп показателей.

- `growth` — абсолютный и процентный прирост за день, 7 и 30 дней.
- `typical` — просмотры, ERR и ER через 7 дней после публикации.
- `first_day` — просмотры и ERR через 24 часа, разбивка по форматам,
  сравнение с предыдущим периодом.
- `ads` — число, доля и просмотры публикаций с рекламной маркировкой.
- `mentions` — упоминания в постах и комментариях, реклама и пересылки.
- `peers` — сравнение с каналами той же категории и близкого размера.

Проверяйте `date`, `metrics.version`, периоды `window` и число замеров.
При недостатке данных показатель равен `null`, причину показывают
`reason` или `*_reason`. В `coverage` указан объём данных для расчёта упоминаний.
Границы доступной истории — `history_start` и `latest_date`.

[Полный справочник, пропуски и ошибки](docs/channel-metrics.md).

#### Фильтры и сортировка каналов

В `search_channels` и `GET /api/v1/channels` добавьте к имени показателя
`_min` или `_max`, чтобы задать границы. Для сортировки передайте имя в
`order_by` и направление `asc` или `desc` в `order`. Поиск стоит 3 кредита.

| Что означает | Показатель |
| ------------ | ---------- |
| Медиана просмотров через 24 часа для публикаций за 30 дней | `first_day_views_median` |
| Средние просмотры через 24 часа к числу подписчиков, % | `first_day_err` |
| Медиана просмотров через 7 дней для публикаций за 30 дней | `typical_views_median` |
| Лайки к просмотрам через 7 дней, % | `typical_er_likes` |
| Прирост подписчиков за 30 дней, %, при оттоке отрицательный | `growth_d30_pct` |
| Число каналов, упомянувших канал за 30 дней | `mentions_channels` |
| Доля публикаций с рекламной маркировкой за 30 дней, % | `ads_share` |
| Доля каналов той же категории и близкого размера с меньшей медианой просмотров за 24 часа, % | `peers_percentile` |

Например, `growth_d30_pct_min=10`, `order_by=growth_d30_pct` и `order=desc`
отберут каналы с ростом от 10% за 30 дней и упорядочат их по убыванию роста.
Также доступны сортировки `subscribers`, `posts`, `date` и `score`.

Фильтр исключает каналы без нужного показателя, сортировка ставит их в конец.
Значения этих показателей получайте через `get_channel_metrics`.

#### Метрики и ссылки публикаций

В REST-результатах `GET /api/v1/posts` и карточке
`GET /api/v1/posts/{post_id}` обязательные объекты `at_24h` и `at_7d` описывают просмотры,
лайки и комментарии через 24 часа и 7 дней после выхода публикации.
Поиск стоит 3 кредита, карточка — 1 кредит.

Проверяйте `state` каждого замера. Значение `measured` означает, что данные
получены, `pending` — срок ещё не наступил или замер ожидается,
`missed` — замер вовремя не получен. Пустые значения метрик сохраняйте как
неизвестные.

`gap_minutes` показывает интервал между замерами, по которым получены
значения. Чем он меньше, тем точнее результат. Признак `within_tolerance`
показывает, достаточно ли точности для показателей канала.

- `comments` — текущее число комментариев. Значение `0` означает отсутствие
  комментариев или неизвестное количество.
- `erid` — список меток рекламной маркировки. Непустой список означает
  рекламную публикацию.
- `mentioned_channels` — упомянутые в тексте и ссылках каналы MaxStat,
  кроме собственного канала публикации. Список отсортирован по убыванию аудитории.
- `forwarded_from_channel` — канал исходной публикации для репоста или ответа.
  Пустое значение возможно, если оригинала нет в MaxStat или канал нельзя
  определить однозначно.

В `erid` и `mentioned_channels` значение `null` означает отсутствие данных,
пустой список — отсутствие меток или упоминаний. Ссылки на каналы содержат
строковый `id`, `name`, `url` и `avatar`.

Истории `get_channel_views` и `get_channel_likes` группируют текущие показатели
публикаций по дням их выхода.

#### Ошибки и диагностика

REST API возвращает `code`, `message`, `request_id` и, если есть, `details`.
MCP-клиент может оборачивать эту ошибку в результат вызова инструмента.

| HTTP | Действие |
| ---- | -------- |
| 401 | Проверить токен: он отсутствует, истёк или отозван |
| 402 | Проверить активный период и остаток кредитов |
| 403 | Проверить доступность аккаунта |
| 404 | Проверить ID и наличие данных за период |
| 422 | Исправить параметры по `details` |
| 429 | Снизить частоту запросов и повторить позже |
| 503 | Повторить позже с учётом `Retry-After`, если он доступен клиенту |

При обращении в поддержку передайте `request_id`, без API-токена.
При `Unknown tool` обновите список инструментов в клиенте. Старые
`create_channel_subscription`, `create_keyword_subscription`, `get_subscriptions`,
`get_subscription`, `update_subscription` и `delete_subscription` удалены.

### Мониторинг в личном кабинете

Настраивайте отслеживания в разделе
[«Мониторинг»](https://maxstat.ru/dashboard/monitoring).
Для активации нужен действующий платный тариф и свободное место: одно место
входит в тариф, дополнительные покупаются в кабинете. Приостановленные
мониторинги место не занимают.

Одно отслеживание — **один канал** или **один ключевой запрос**:

- Запрос содержит до **50 фраз** и может искать по всему индексу MaxStat или
  по списку до **100 каналов**. Запрос с таким фильтром занимает одно место.
- Для всех новых публикаций каждого из 50–100 каналов нужны 50–100 отдельных
  отслеживаний и столько же активных мест.
- Для каждого отслеживания действует лимит **1 000 событий в сутки по Москве**.

События сохраняются в истории без Webhook. Для доставки добавьте получателя в разделе
[«Уведомления»](https://maxstat.ru/dashboard/notifications) и выберите его
в мониторинге. Доступны личные чаты, группы и каналы MAX и Telegram, а также
Webhook. Для Webhook нужен публичный HTTPS-адрес с действительным сертификатом.
Один Webhook можно использовать в нескольких мониторингах.
В одном мониторинге можно выбрать не больше одного получателя каждого типа.
Лимиты доставки в мессенджеры на получателя: до 10 сообщений
в минуту и 100 событий мониторинга в сутки по Москве.

Сервер Webhook должен ответить 2xx за 5 секунд. Перенаправлений и автоматических
повторов доставки нет. Сохраняйте событие в очередь
и обрабатывайте асинхронно, учитывая `event_id` для защиты от дублей. После
10 ошибок подряд без успеха за 24 часа Webhook отключается; успешная
проверка кнопкой «Проверить» в «Уведомлениях» включает его снова.

Мониторинг собирает новые совпадения после создания или изменения условий.
Старые публикации в историю не попадают. История хранится 90 дней. Состояние
получателя, историю событий, лимиты и стоимость мест смотрите в кабинете.

### Пример на реальных данных

Данные канала **MAX • Анонсы** на 29 июля 2026 года:

- канал **MAX • Анонсы** с аудиторией 3 496 789 подписчиков;
- рост с 3 054 001 до 3 496 789 с 30 июня по 29 июля:
  **+442 788 / +14,5%**;
- [публикацию](https://max.ru/max_news/AZ70lsF7P0s) с
  **17 888 688 просмотрами** и **187 460 реакциями**;
- разбивку реакций, дневные истории просмотров и реакций;
- 184 найденных пересылки.

### Примеры запросов

```text
Сравни выбранные каналы через get_channel_metrics на одну доступную дату.
Покажи рост за 30 дней, медианы просмотров через 24 часа и 7 дней, ERR,
долю рекламы и упоминания. Укажи версию методики, периоды и причины пропусков.
```

```text
Найди 20 технологических каналов MAX с максимальным приростом подписчиков за
последние 30 дней. Верни ссылки, текущую аудиторию и процент роста.
```

```text
Сравни пять каналов по аудитории, средним просмотрам, реакциям, частоте
публикаций и распределению форматов.
```

```text
Найди публикации об ипотеке за июль. Верни ссылки, текст, вложения, просмотры,
детальные реакции и найденные пересылки.
```

```text
Объясни, как в личном кабинете настроить мониторинг фраз «искусственный
интеллект» в 80 выбранных каналах и подключить Webhook.
```

```text
Покажи мой тариф MaxStat, остаток кредитов и десять последних списаний.
```

### Тарифы и безопасность

MCP входит во все [тарифы MaxStat API](https://maxstat.ru/promo/api).
MCP и API расходуют общий баланс кредитов. Тариф, остаток кредитов и срок
действия смотрите в кабинете или через `get_account_subscription` и `get_account_limits`.

Никогда не публикуйте настоящий API-токен в issue, PR, конфигурации, логе или
скриншоте. Об уязвимостях сообщайте по инструкции из
[`SECURITY.md`](SECURITY.md).

## English

### What's new

**Channel metrics by date.** Use `get_channel_metrics` for audience growth,
views, ERR, ER, marked ads, mentions, and peer comparisons. Each call costs
5 credits. [Fields, dates, and limits](docs/channel-metrics.md) (Russian).

**Channel selection.** Filter and sort channels by views, ERR, 30-day growth,
mentions, and ad share. Each search costs 3 credits.

**Post metrics.** Compare views, likes, and comments after 24 hours and 7 days
in the REST fields `at_24h` and `at_7d`. Check each measurement's state and
precision.

**Monitoring and notifications.** Track channels and keyword matches in MAX
posts and comments. Receive events in MAX, Telegram, or through a webhook.
Configure them in the [dashboard](https://maxstat.ru/dashboard/monitoring).

[Service, API, and MCP news](UPDATES.md) (Russian) · [Integration versions](CHANGELOG.md).

Search MAX channels and posts, compare audience growth, views and reactions,
and find forwards from your AI client.
<!-- maxstat:index:en:start -->

**Search API totals.** As of December 30, 2026: **796,567 channels**,
**213,891,787 posts**, **42 categories**.
Unfiltered search totals cover public and private channels, and posts including deleted ones.
[Source: MaxStat API](https://maxstat.ru/api/docs).

<!-- maxstat:index:en:end -->

### Connection

| Parameter       | Value                                                        |
| --------------- | ------------------------------------------------------------ |
| Endpoint        | `https://maxstat.ru/api/mcp`                                 |
| Transport       | Streamable HTTP                                              |
| Header          | `X-API-Token: <API_TOKEN>`                                   |
| Token dashboard | [maxstat.ru/dashboard/api](https://maxstat.ru/dashboard/api) |

### Install

#### Automation workflows

Import the [channel search](workflows/maxstat-channels.json) or
[weekly post search](workflows/maxstat-posts.json) into n8n. Select Header Auth
with `X-API-Token` in MCP Client, edit `search` and run manually. Each run costs
3 credits. The weekly search covers the previous seven complete days in Moscow.
See [setup instructions](#n8n) and [Salebot and Albato](#salebot-и-альбато).

#### Cloud agents in Russia

Yandex AI Studio, Timeweb Cloud and Just AI Agent Platform document remote MCP connections.
See the [platform setup guide](#российские-ии-платформы) for menu paths and authentication.
These instructions have not been tested end to end in the platforms. Keep the connection
private and store the token in the platform’s credential settings. Enable `get_categories`
and check the agent’s tool history for a successful call.

#### Codex

```bash
export MAXSTAT_API_TOKEN="<API_TOKEN>"
codex plugin marketplace add fbmdata/maxstat-mcp
codex plugin add maxstat@maxstat-plugins
```

#### Claude Code

```bash
export MAXSTAT_API_TOKEN="<API_TOKEN>"
claude plugin marketplace add fbmdata/maxstat-mcp
claude plugin install maxstat@maxstat-plugins
```

#### GitHub Copilot CLI

```bash
export MAXSTAT_API_TOKEN="<API_TOKEN>"
copilot plugin marketplace add fbmdata/maxstat-mcp
copilot plugin install maxstat@maxstat-plugins
```

#### Gemini CLI

```bash
gemini extensions install https://github.com/fbmdata/maxstat-mcp
```

For VS Code, Cursor, Windsurf, JetBrains AI Assistant, Claude Desktop, and
other clients, use [`configs/`](configs/). Setup steps are in the Russian section above.

### Capabilities

- Find MAX channels by name, description, ID, `@nickname`, or a MAX/MaxStat
  channel link; filter channels and publications.
- Retrieve channel profiles, audience growth, views, reactions, activity, and
  content-format mix.
- Retrieve post text, attachments, metrics, reaction details, histories, and
  detected forwards.
- Add a MAX channel to the collection queue; this does not create monitoring.
- Inspect the active MaxStat plan, credit balance, and request-level usage.

See [Инструменты MCP](#инструменты-mcp) for all 16 tools, credit costs, limits, and errors.
Channel and post IDs are strings;
search pages contain 1–100 items and `offset + limit` cannot exceed 10,000.
Pass the channel query in `search_channels.search`. For a card with a known ID,
use `get_channel` for 1 credit. Channel search costs 3 credits.
For 30-day growth, pass `order_by=growth_d30_pct` and `order=desc` to
`search_channels`. Set bounds with `growth_d30_pct_min` and
`growth_d30_pct_max`. The same filter and sort pattern applies to
`first_day_views_median`, `first_day_err`, `typical_views_median`,
`typical_er_likes`, `mentions_channels`, `ads_share`, and `peers_percentile`.
Filters exclude channels without a metric, while sorting places them last.
Retrieve metric values through `get_channel_metrics` for 5 credits per channel.
Pass a string `channel_id` and an optional `date` in `YYYY-MM-DD` format.
Omit `date` for the latest available snapshot. Compare the same date,
`metrics.version`, and the windows returned by each metric group.
The response includes `growth`, `typical`, `first_day`, `ads`, `mentions`,
and `peers`. Preserve null values and read their `reason` or `*_reason`.
`coverage` describes the data used for mention calculations.
Check `history_start` and `latest_date` for the available history.
For a custom period, retrieve each candidate's `get_channel_subscribers`
history for the same dates at 5 credits per channel.
Use `get_post` with `include_forwards=true` to request detected forwards.
Pass a type string in `post_type` for `search_posts` or `GET /api/v1/posts`.
Known values include `poll`, `control`, and `call`. Omit `post_type` to search
across all types. A search costs 3 credits.
In REST responses, `type` is a required string in search results and post
details. Preserve the original value when you encounter an unfamiliar type.

REST post search and detail responses contain required `at_24h` and `at_7d`
objects with views, likes, and comments. Check `state` (`measured`, `pending`,
or `missed`) and preserve nulls as unknown. `gap_minutes` is the interval
between measurements used to derive the values. When true, `within_tolerance`
marks sufficient precision for channel metrics.
The current `comments` value of `0` means either none or unknown.
A nonempty `erid` list identifies ad labels. `mentioned_channels` lists
other MaxStat channels mentioned in text or links, sorted by audience.
In both fields, `null` means missing data and an empty list means no labels or mentions.
`forwarded_from_channel` identifies the original channel for a repost or reply.
It may be null when the original is absent from MaxStat or its channel is ambiguous.
Channel references contain string `id`, `name`, `url`, and `avatar` fields.
Channel view and like histories group current post totals by publication day.

### Monitoring and webhooks

Set up monitoring in the [dashboard](https://maxstat.ru/dashboard/monitoring).
MCP cannot manage it. The six old webhook-subscription tools have been removed;
`get_account_subscription` returns your billing plan.

An active paid plan includes one monitoring slot; extra slots are purchased
separately. Paused monitors do not occupy slots. One monitor tracks one channel
or one keyword query of up to 50 phrases, optionally restricted to 100 channels.
A query covering 80 channels takes one slot; collecting every new post from
80 channels takes 80 monitors and active slots. Each monitor records up to
1,000 events per Moscow calendar day; history is retained for 90 days.

Webhook delivery needs a public HTTPS endpoint. Add a recipient in
[Notifications](https://maxstat.ru/dashboard/notifications) and select it in
the monitor. MAX and Telegram support private chats, groups, and channels.
Messenger delivery is limited to 10 messages per minute and 100 monitoring
events per Moscow calendar day per recipient. One webhook
can serve several monitors, with at most one recipient of each type per monitor.
Respond with 2xx within five seconds; redirects and automatic delivery retries
are not supported. Deduplicate by `event_id`. A webhook is disabled after ten
consecutive failures without a success for 24 hours; a successful dashboard
check re-enables it. Historical events are not backfilled.

### Cloud connectors

Use a client that can send the `X-API-Token` header. Hosted ChatGPT and Claude
connectors need OAuth 2.1, which MaxStat does not yet support.

## Ссылки / Links

- [MaxStat MCP](https://maxstat.ru/promo/mcp)
- [Получить API-токен / Get a token](https://maxstat.ru/dashboard/api)
- [Документация API / API documentation](https://maxstat.ru/api/docs)
- [Тарифы API / API plans](https://maxstat.ru/promo/api)
- [ООО «ФБМ Аналитикс» / FBM Analytics](https://fbmdata.ru)
- [MaxStat Insights в MAX](https://max.ru/maxstat)
- [FBM API Insights в Telegram](https://t.me/fbmapi)

## Лицензия / License

Лицензия MIT покрывает файлы этого репозитория: плагины, skill, конфигурации,
документацию и проверки. Условия использования сервиса, API, данных и товарных
знаков — отдельно. Подробности — в [`NOTICE`](NOTICE).
