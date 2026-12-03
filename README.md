# Абай әлемі — Мир Абая (React)

Цифровая библиотека произведений Абая Кунанбаева с **марафоном чтения**: пользователь
находит произведения в каталоге (API), собирает их в личные планы чтения (Firestore),
отмечает прочитанное вместе со своей мыслью о прочитанном и получает очки опыта и уровни.
Интерфейс на **казахском и русском**, работает как устанавливаемое PWA и офлайн.

- **Продакшен:** `https://<ваш-проект>.vercel.app` ← вставьте ссылку после деплоя
- **Стек:** React 19 · TypeScript · Vite · React Router 7 · Tailwind CSS 4 · Firebase Auth + Firestore · vite-plugin-pwa (Workbox) · Vercel Functions · Framer Motion

---

## Содержание

1. [Запуск](#запуск)
2. [Переменные окружения](#переменные-окружения)
3. [Сущности и бизнес-функция](#сущности-и-бизнес-функция)
4. [API](#api)
5. [Маршруты](#маршруты)
6. [Архитектура](#архитектура)
7. [PWA и офлайн](#pwa-и-офлайн)
8. [Безопасность данных](#безопасность-данных)
9. [Деплой](#деплой)
10. [Соответствие требованиям](#соответствие-требованиям)

---

## Запуск

Требуется Node.js 20+.

```bash
npm install
cp .env.example .env.local   # заполните ключи Firebase (см. ниже)
npm run dev                  # http://localhost:5173
```

| Скрипт | Что делает |
|---|---|
| `npm run dev` | dev-сервер Vite; `/api/*` обслуживается тем же кодом, что и на Vercel |
| `npm run build` | проверка типов (`tsc -b`) + production-сборка в `dist/` + service worker |
| `npm run preview` | запуск собранной версии (здесь удобно проверять PWA и офлайн) |
| `npm run lint` | линтер (oxlint) |
| `npm run generate:data` | пересобрать `api/_data/works.js` из `content/*.ts` |
| `npm run generate:icons` | пересоздать PWA-иконки из `public/logo.svg` |

Без ключей Firebase каталог, поиск, тест и офлайн работают; вход, планы и дашборд показывают
сообщение «Firebase не настроен».

В WebStorm: **File → Open** → папка `abai-alemiReact`, затем запустить npm-скрипт `dev`.

## Переменные окружения

Файл `.env.local` (не коммитится; образец — `.env.example`):

| Переменная | Где взять |
|---|---|
| `VITE_FIREBASE_API_KEY` | Firebase Console → Project settings → Your apps → Web app |
| `VITE_FIREBASE_AUTH_DOMAIN` | там же |
| `VITE_FIREBASE_PROJECT_ID` | там же |
| `VITE_FIREBASE_STORAGE_BUCKET` | там же |
| `VITE_FIREBASE_MESSAGING_SENDER_ID` | там же |
| `VITE_FIREBASE_APP_ID` | там же |

> Web-ключ Firebase не является секретом — он попадает в клиентский бандл. Данные защищают
> правила Firestore (`firestore.rules`), а не скрытность ключа.

## Сущности и бизнес-функция

### 1. Произведение (`Work`) — основная сущность, 114 записей, через API

Слова назидания (45), стихи (48), песни (4), поэмы (3), переводы (14).
Поля: тип, номер, название и подзаголовок (kz/ru), год, период, темы, сложность 1–3,
время чтения, популярность, наличие медиа, аннотация, оригинальный текст, смысл, вопрос для размышления.

Исходные данные — `content/*.ts`; скрипт `scripts/generate-works.mjs` собирает их в
`api/_data/works.js`, который читают серверные функции.

### 2. План чтения (`Plan`) — вторая сущность, полный CRUD

`users/{uid}/plans/{planId}` в Firestore: название, цель, дедлайн, минут в день,
список произведений, прочитанные, статус (`active`/`completed`).

| Операция | Где в интерфейсе | Код |
|---|---|---|
| Create | `/plans` → «Новый план» | `plansService.createPlan` |
| Read | `/plans`, `/plans/:planId` (подписка в реальном времени) | `subscribePlans`, `subscribePlan` |
| Update | редактирование плана, добавление/удаление произведений | `updatePlan`, `addWorkToPlan`, `removeWorkFromPlan` |
| Delete | кнопка удаления с подтверждением | `deletePlan` |

### 3. Бизнес-функция «Марафон чтения» — связь сущностей

Произведение из API добавляется в план (кнопка «В план» на карточке и странице произведения,
или подбор внутри плана). Чтобы отметить его прочитанным, пользователь пишет свою мысль
(20–2000 символов). `marathonService.completeReading` **одной атомарной записью** (`writeBatch`):

1. добавляет произведение в `completedIds` плана;
2. если прочитано всё — переводит план в `completed`;
3. сохраняет мысль в `users/{uid}/reflections/{workId}`;
4. начисляет XP и увеличивает счётчик прочитанного в профиле.

**Очки:** сложность × 10 (10/20/30) + 5 за мысль от 150 символов + 50 за завершённый план.
Повторное прочтение того же произведения в другом плане XP не даёт.
**Уровни:** 0 XP → «Оқырман / Читатель», 150 → «Зерттеуші / Исследователь», 400 → «Абай білгірі / Знаток Абая».

Прогноз плана (`useMarathon` → `planProgress`): процент, оставшиеся минуты, сколько дней нужно при
текущем темпе и успеваете ли к дедлайну.

## API

Серверные функции Vercel (`api/`), общий код — `api/_lib/works.js`. Локально тот же код
подключён middleware'ом в `vite.config.ts`.

### `GET /api/works` — список с поиском, фильтрами, сортировкой и пагинацией

| Параметр | Значения | Описание |
|---|---|---|
| `q` | строка | серверный поиск по названию, подзаголовку, аннотации, тексту, номеру (kz + ru) |
| `type` | `word,poem,poema,translation,song` | фильтр 1: тип (несколько через запятую) |
| `theme` | `nature,love,knowledge,morality,society,faith,art` | фильтр 2: темы |
| `period` | `before-1886,1886-1890,1891-1895,1896-1904,undated` | фильтр 3: период |
| `difficulty` | `1,2,3` | фильтр 4: сложность |
| `maxMinutes` | число | фильтр 5: время чтения не больше N минут |
| `media` | `1` | фильтр 6: только с аудио/видео |
| `popular` | `1` | фильтр 7: только популярные |
| `ids` | `id1,id2` | выборка по id (избранное) |
| `sort` | `default,year,title,minutes,difficulty` | сортировка |
| `order` | `asc,desc` | направление |
| `lang` | `kz,ru` | язык для сортировки по названию |
| `page` | ≥ 1 | страница |
| `limit` | 1–48 (по умолчанию 12) | размер страницы |

Ответ:

```json
{
  "data": [{ "id": "word-7", "type": "word", "title": { "kz": "7-сөз", "ru": "Слово 7" }, "...": "..." }],
  "meta": { "total": 114, "page": 1, "limit": 12, "totalPages": 10 }
}
```

Некорректные значения дают `400 { "error": "..." }`.

### `GET /api/works/:id`

Полная запись + `prevId`, `nextId`, `position` (для навигации «предыдущее/следующее»).
`404`, если id не существует.

### `GET /api/stats`

Сводка каталога для дашборда: `total`, `totalMinutes`, `avgMinutes`, `withMedia`, `dated`,
`byType`, `byTheme`, `byPeriod`, `byDifficulty`.

Все ответы с `Cache-Control: public, max-age=…, s-maxage=…` (кэш CDN Vercel).

## Маршруты

```
/                         Главная (сразу в бандле)
/about                    О проекте                      lazy
/login, /signup           Вход, регистрация              lazy
/works                    Каталог (параметры в URL)      lazy
/works/:id                Произведение (динамический)    lazy
/favorites                Избранное                      lazy
/biography /today /music /world /quiz                    lazy
/offline                  Офлайн-страница                lazy
── защищённые (ProtectedRoute → /login, после входа — обратно) ──
/dashboard                Дашборд                        lazy
/plans                    Мои планы                      lazy
/plans/:planId            План (динамический)            lazy
/profile                  Профиль (вложенный layout)     lazy
  ├─ index                Обзор и настройки
  ├─ favorites            Избранное
  └─ reflections          Мои мысли
/poems/:id, /words/:id    редирект на /works/:id (старые ссылки)
*                         404
```

Все страницы рендерятся внутри общего `Layout` (вложенный маршрут с `<Outlet>`),
ленивые страницы обёрнуты в `Suspense` — шапка не исчезает при загрузке чанка.

## Архитектура

```
api/                 Vercel Functions + общая логика и данные
content/             исходные данные произведений (TypeScript)
scripts/             генерация api/_data/works.js
src/
  config/firebase.ts инициализация Firebase (Auth + Firestore с офлайн-кэшем)
  context/           AuthContext, FavoritesContext, ToastContext (+ i18n/LangContext)
  hooks/             пользовательские хуки
  services/          вся работа с сетью, Firestore и localStorage
  components/        common · works · plans · auth · pwa · dashboard
  pages/             страницы (большинство — lazy)
  types/models.ts    типы сущностей
```

**Правило слоёв:** компоненты не обращаются к `fetch`, Firestore или `localStorage` напрямую —
только через `services/` и хуки.

### Состояние (Context)

| Контекст | Что хранит |
|---|---|
| `AuthContext` | пользователь, профиль из Firestore (XP, уровень), `signUp/signIn/signOut` |
| `FavoritesContext` | избранное: гость — `localStorage`, пользователь — Firestore; при входе гостевое избранное переносится в аккаунт |
| `ToastContext` | уведомления |
| `LangContext` | язык (kz/ru) и функция перевода `t()` |

### Пользовательские хуки

| Хук | Назначение |
|---|---|
| `useDebounce` | задержка значения (поиск отправляется через 400 мс после остановки ввода) |
| `useFetch` | загрузка с `AbortController`, защитой от устаревших ответов, `loading/refreshing/error/refetch` |
| `useWorksQuery` | двусторонняя синхронизация фильтров с URL (`useSearchParams`) |
| `useWorks`, `useWork`, `useWorksByIds` | данные каталога поверх `useFetch` |
| `usePlans`, `usePlansSummary` | CRUD планов и сводка для дашборда |
| `useMarathon` | бизнес-логика марафона: план + прогресс, добавить/убрать произведение, «прочитано» (XP, уровень) |
| `useReflections`, `useWorkReflection` | мысли пользователя |
| `useOnlineStatus` | состояние сети для индикатора |
| `useQuizBest`, `useInstallPrompt` | лучший результат теста, установка PWA |

### Клиент API (`services/apiClient.ts`)

- кэш в памяти с TTL — повторный переход на страницу не делает запрос;
- объединение одинаковых одновременных запросов;
- отмена запросов при смене фильтров (`AbortController`);
- `ApiError` с признаком `offline` — при отсутствии сети показывается офлайн-страница.

### Персонализация

Данные каждого пользователя лежат в `users/{uid}`: профиль, планы, мысли, избранное.
Гость может пользоваться избранным, тестом и мыслями на устройстве; после входа избранное
переносится в аккаунт.

## PWA и офлайн

`vite-plugin-pwa` (режим `generateSW`, Workbox):

| Что | Стратегия | Кэш |
|---|---|---|
| App shell: HTML, JS-чанки всех страниц, CSS, иконки | **Precache** | `workbox-precache` |
| `/api/works`, `/api/stats` | **NetworkFirst** (таймаут 4 с) | `api-lists`, 1 день |
| `/api/works/:id` | **StaleWhileRevalidate** | `api-work-details`, 7 дней |
| Google Fonts CSS | StaleWhileRevalidate | `google-fonts-css` |
| Файлы шрифтов, изображения | **CacheFirst** | `google-fonts-files`, `images` |

- навигация офлайн отдаёт `index.html` (`navigateFallback`), API-запросы не перехватываются им;
- открытые ранее произведения и страницы каталога доступны без сети;
- при неоткрытом без сети разделе показывается страница `/offline`;
- **индикатор сети** (`NetworkStatus`) — полоса «Нет подключения» / «Снова онлайн»;
- новая версия приложения не подменяется молча — появляется окно «Обновить» (`UpdatePrompt`);
- кнопка «Установить приложение» (`beforeinstallprompt`);
- Firestore работает офлайн через `persistentLocalCache` — изменения отправятся при появлении сети.

Проверка: `npm run build && npm run preview` → DevTools → Application → Service Workers →
отметить **Offline** → перезагрузить страницу.

## Безопасность данных

`firestore.rules`:

- пользователь читает и пишет только `users/{свой uid}/…`;
- план проверяется на сервере: длина названия 3–60, цель ≤ 300, дедлайн `YYYY-MM-DD`,
  5–180 минут в день, допустимый статус, нельзя менять `createdAt`;
- XP и счётчик прочитанного могут только расти и не более чем на 200 за запись;
- всё, что не описано явно, запрещено.

Пароль при регистрации: от 8 символов, хотя бы одна цифра и один спецсимвол
(`services/validation.ts`), ошибки Firebase переводятся на kz/ru (`authService.authErrorKey`).

## Деплой

### Firebase

1. [console.firebase.google.com](https://console.firebase.google.com) → **Add project**.
2. **Build → Authentication → Get started → Email/Password → Enable**.
3. **Build → Firestore Database → Create database** (production mode, регион `eur3` или ближайший).
4. **Firestore → Rules** → вставить содержимое `firestore.rules` → **Publish**.
5. **Project settings → Your apps → Web (`</>`)** → зарегистрировать приложение → скопировать 6 значений в `.env.local`.

### Vercel

1. Загрузить проект на GitHub.
2. [vercel.com](https://vercel.com) → **Add New → Project** → импортировать репозиторий
   (Framework: Vite определится автоматически, настройки берутся из `vercel.json`).
3. **Settings → Environment Variables** → добавить 6 переменных `VITE_FIREBASE_*` → **Redeploy**.
4. Firebase → **Authentication → Settings → Authorized domains** → добавить `<проект>.vercel.app`.

HTTPS Vercel выдаёт автоматически. `vercel.json` перенаправляет все не-API пути на
`index.html` (иначе прямой переход на `/works/word-7` дал бы 404) и запрещает кэширование `sw.js`.

## Соответствие требованиям

| Требование | Реализация |
|---|---|
| Деплой по HTTPS | Vercel |
| Вложенные маршруты | `Layout` → все страницы; `/profile` → `index`, `favorites`, `reflections`; `/works`, `/plans` |
| Динамические маршруты | `/works/:id`, `/plans/:planId` |
| Защищённые маршруты | `ProtectedRoute`: `/dashboard`, `/plans/*`, `/profile/*` |
| Lazy loading 3+ страниц | 20 страниц через `React.lazy` + `Suspense` (`src/App.tsx`) |
| Основная сущность 100+ | 114 произведений через `/api/works` |
| Серверный поиск | `q` в `/api/works`, с debounce 400 мс |
| 5+ фильтров | тип, тема, период, сложность, время чтения, медиа, популярные (7) |
| Сортировка | 5 полей × 2 направления |
| Пагинация | серверная, 6/12/24/48 на странице |
| Состояние в URL | все фильтры, поиск, сортировка, страница; работают «назад/вперёд» и ссылки |
| Вторая сущность с CRUD | План чтения (Firestore) |
| Бизнес-функция | Марафон чтения: план ↔ произведения, `writeBatch`, XP, уровни |
| Firebase Auth | email/пароль, правила пароля, перевод ошибок |
| Персональные данные | `users/{uid}/…` + `firestore.rules` |
| Context | Auth, Favorites, Toast, Lang |
| 3+ кастомных хука | `useDebounce`, `useFetch`, `useMarathon` и ещё 11 |
| PWA | манифест, иконки (в т. ч. maskable), service worker, установка |
| Стратегии кэширования | Precache, NetworkFirst, StaleWhileRevalidate, CacheFirst |
| Офлайн-страница | `/offline` |
| Индикатор сети | `NetworkStatus` |
| Дашборд 4+ показателя | 6 карточек: каталог, часы чтения, прочитано, XP, планы, мысли |
| 2+ интерактивных разбивки | по темам, по типам, по периодам — клик открывает каталог с этим фильтром |

## Источники

Тексты слов назидания и стихов — по открытым публикациям наследия Абая. Пояснения и аннотации
— интерпретации проекта, а не слова самого Абая; на страницах это отмечено.
