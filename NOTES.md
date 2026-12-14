# Notes

Demo (GitHub Pages): https://olga-smolianinova.github.io/claude-pokemons/

## Feature 1

### Prompt

Створи сторінку-каталог з картками покемонів. Є назва, зображення, короткий опис.
Дані бери Покемони.
Документація API: https://pokeapi.co/v2
Стек: Vite, React, TypeScript, React Compiler, ES Lint чи Oxlint на твій вибір. Стилізувати Tailwind CSS. Палітру обери самостійно або запропонуй мені варіанти. Спочатку створи каркас проєкту і підготуй його для роботи. Окрім файлів каркасу мені нічого непотрібно.
Готово, коли dev сервер запускається, відкривається сторінка з назвою застосунку, на сторінці є 20 карток із картинкою, назвою, коротким описом. Поки дані завантажуються, видно індикатор, при помилці завантаження - виведено текст з повідомленням про це.
Перевір результат у браузері: покажи, що перевірив, що побачив і чого не перевірив.
Якщо в консолі є помилки, наведи їх.
Перед планом спитай мене про все, що незрозуміло.
Після затвердження плану спершу створи в NOTES.md розділ «Feature 1» з підрозділами Prompt, Plan changes і Plan.
У Prompt встав цей промпт без змін.
У Plan changes перелічи українською, що я просив змінити в плані, або напиши None.
У Plan встав затверджений план без змін, тільки зроби його заголовки на три рівні нижчими.

### Plan changes

- Змінити назву застосунку на «Pokemon catalog».

### Plan

#### Plan: Pokémon catalog scaffold (Vite + React + TS)

##### Context

The repo `claude-pokemons` has only `NOTES.md` and one commit.
The user wants a project scaffold with one page: a catalog of 20 Pokémon cards (image, name, short info).
Data source: PokeAPI (https://pokeapi.co/api/v2, docs https://pokeapi.co/docs/v2).
UI text: English. Palette: light, red accent.
Done when: the dev server starts, the page shows the app title, 20 cards, a loading indicator while data loads, and an error text if loading fails.
Only scaffold files plus the minimal code for this page. No tests, router, state library or extra features.

##### Environment (checked)

- Node 26.13.1, npm 11.20.0. No pnpm/yarn/bun → use npm.
- Latest: create-vite 9.4.0, vite 8.4.2, @vitejs/plugin-react 6.3.1, babel-plugin-react-compiler 1.0.0, oxlint 1.97.0, tailwindcss 4.3.5.
- create-vite 9.4.0 has the template `react-compiler-ts` (TypeScript + React Compiler via `@rolldown/plugin-babel` + `reactCompilerPreset()`). Its default linter is Oxlint (`.oxlintrc.json` with react/typescript/oxc plugins).
- Risk: create-vite with `--overwrite` deletes everything in the target dir except `.git` (would delete NOTES.md). So scaffold in the scratchpad and copy.

##### Steps

0. **NOTES.md first.** Add section `## Feature 1` with `### Prompt` (prompt verbatim), `### Plan changes` (Ukrainian list of requested changes, or `None`), `### Plan` (this plan, headings shifted three levels down: `#` → `####`, `##` → `#####`, `###` → `######`).

1. **Scaffold.**
   `npm create vite@9.4.0 <scratchpad>/app -- --template react-compiler-ts --no-interactive --no-immediate`
   Copy all generated files (with `.gitignore`, `.oxlintrc.json`) into the project root. Do not touch `NOTES.md` and `.git`.
   Set `"name": "claude-pokemons"` in `package.json`. Run `npm install`.

2. **Linter: Oxlint** (template default, fast, already configured with `react/rules-of-hooks`). Keep `.oxlintrc.json` as is.

3. **Tailwind CSS v4.**
   `npm install -D tailwindcss @tailwindcss/vite` (peer: vite ^8 OK).
   `vite.config.ts`: add `tailwindcss()` to `plugins`, keep `react()` and `babel({ presets: [reactCompilerPreset()] })`.
   `src/index.css`: replace with `@import "tailwindcss";`.

4. **Remove template demo:** `src/App.css`, `src/assets/*` (hero.png, react.svg, vite.svg), `public/icons.svg`. Keep `public/favicon.svg`. Set `<title>Pokemon catalog</title>` in `index.html`.

5. **Code** (files in `src/`):
   - `api/pokemon.ts` — types + `fetchPokemonList(signal)`:
     1. `GET /pokemon?limit=20` → `results[{ name, url }]`.
     2. In parallel `GET` each `url` (`/pokemon/{id}`) → `id`, `name`, `sprites.other["official-artwork"].front_default` (fallback `sprites.front_default`), `types[].type.name`, `height` (dm), `weight` (hg).
     3. Throw on `!response.ok`. Return `Pokemon[]` with `id, name, image, types, heightM, weightKg`.
   - `hooks/usePokemonList.ts` — `useEffect` + `AbortController`; state union `{status: 'loading'} | {status: 'error', message} | {status: 'success', data}`. Ignore AbortError on unmount (StrictMode).
   - `components/PokemonCard.tsx` — card: image (`loading="lazy"`, `alt` = name, fixed size), `#001` number, capitalized name, short info line: `Grass / Poison · 0.7 m · 6.9 kg`, type badges.
   - `components/Loader.tsx` — spinner + text "Loading Pokémon…" (`role="status"`).
   - `components/ErrorMessage.tsx` — "Failed to load Pokémon. Please try again later." (`role="alert"`).
   - `App.tsx` — header with title "Pokemon catalog", then loader / error / grid (`grid-cols-1 sm:2 lg:3 xl:4`).
   - Palette: `bg-slate-50`, cards `bg-white` + `shadow`, header/accent `red-600`, text `slate-900` / `slate-600`.
   - No manual `useMemo`/`useCallback` (React Compiler handles memoization).

##### Verification

1. `npm run lint` (oxlint) and `npm run build` (`tsc -b && vite build`) → no errors.
2. `npm run dev` in background → check the server answers on http://localhost:5173.
3. Browser (Claude in Chrome, new tab):
   - Page title and heading "Pokemon catalog".
   - Count cards = 20 (via `read_page`/JS `document.querySelectorAll('article').length`), each has image, name, info line; screenshot.
   - Loading indicator: screenshot right after reload. The extension has no network throttling. If the loader is too fast to capture, I report it as "not seen visually".
   - Error state: I temporarily change the API base URL to an invalid one, reload, take a screenshot of the error text, then revert the change and confirm `git diff` shows no trace of it.
   - Read console messages; report all errors and warnings.
4. Stop the dev server I started.
5. Report: what I checked, what I saw, what I did not check. No commit (only on request).

##### Decisions not specified by user

- Short info = types + height + weight from `/pokemon/{id}` (user: "на твій розсуд"). 21 requests total.
- Linter: Oxlint (template default).
- App title: "Pokemon catalog".
- Image: official artwork.

### Code review

1. `.gitignore:28` — `.env.example` ігнорується git, тому в новій копії репозиторію немає переліку потрібних змінних. Рішення: прибрати блок `# Local notes` із кінця `.gitignore` і додати `.env.example` поруч із `.env`. Потім файл `.env.example` видалено, а рядок `.env.example` прибрано з `.gitignore`. У проєкті залишився тільки `.env`, і git його ігнорує. Потім `.env.example` повернуто командою `Copy-Item .env .env.example`; git його не ігнорує, бо в `.gitignore` є тільки `.env`. У `.env.example` є назви змінних (`VITE_API_BASE_URL`, `VITE_ARTWORK_BASE_URL`, `VITE_PAGE_SIZE`): перші дві — порожній рядок `""`, `VITE_PAGE_SIZE=20`.
2. `src/api/pokemon.ts:17` — без `.env` сторінка показує помилку замість 20 карток, бо в коді немає значень за замовчуванням. Рішення: значення за замовчуванням не додавати; `.env` створено локально командою `cp .env.example .env` (спочатку з помилкою в назві `.env.`, потім перейменовано командою `mv .env. .env`).
3. `src/components/PokemonCard.tsx:22` — у картках немає короткого опису (типи, зріст, вага), який був у плані. Рішення: видалити. Опис прибрано свідомо, щоб не робити 20 додаткових запитів. Опис раніше прибрано на прохання видалити 20 запитів деталей і залишити тільки ім'я, а потім повернути картинку.

### After review

- Видалити мої зміни в `.gitignore` (блок `# Local notes` з `.env.example`) і додати `.env.example` у `.gitignore`.
- Видалити файл `.env.example`.
- Видалити `.env.example` з `.gitignore`.
- Повернути `.env.example`, скопіювавши його з `.env`.

### Browser check

- Відкрив http://localhost:5173 — title і заголовок «Pokemon catalog», 20 карток із картинкою, назвою й описом, битих картинок немає.
- Прочитав консоль після першого відкриття — лише debug-повідомлення Vite і підказка React DevTools, помилок немає.
- Перезавантажив сторінку — індикатор завантаження не встиг побачити, одразу з'явилися картки.
- Тимчасово змінив адресу API на `http://10.255.255.1/api/v2` і відкрив сторінку — спінер і текст «Loading Pokémon…», 0 карток.
- Тимчасово змінив адресу API на `https://pokeapi.invalid/api/v2` і відкрив сторінку — текст «Failed to load Pokémon. Please try again later.», 0 карток, у консолі помилок немає.
- Повернув адресу API і відкрив сторінку — 20 карток, повідомлення про помилку немає, у консолі помилок немає.
- Після видалення 20 запитів відкрив і перезавантажив сторінку — 20 карток лише з іменами, 0 картинок, до API тільки запит `pokemon?limit=20` (двічі через StrictMode), у консолі помилок немає.
- Після повернення картинки відкрив сторінку і прокрутив вниз і вгору — 20 карток, 20 картинок завантажено, битих немає, у консолі помилок немає.
- Після перенесення змінних у env відкрив сторінку без `.env` — повідомлення про помилку, 0 карток, 0 запитів до PokeAPI, у консолі помилок немає.
- Після створення `.env` відкрив сторінку і прокрутив вниз і вгору — 20 карток, спершу 14 із 20 картинок; після повторної прокрутки 20 із 20, запит `pokemon?limit=20`, у консолі помилок і попереджень немає.

## Feature 2

### Prompt

Додай над каталогом поле пошуку за ім'ям.
Якщо пошук іде через API, використай наявну функцію запиту для цього, якщо не знайдеш такої функції, дай знати про це. 
Коли нічого не знайдено, сторінка показує повідомлення про це.
Готово, коли є інпут, куди користувач вводить дані, на сторінці відображаються результати пошуку або повідомлення про відсутність даних.
Перевір результат у браузері: покажи, що перевірив, що побачив і чого не перевірив.
Якщо в консолі є помилки, наведи їх.
Перед планом спитай мене про все, що незрозуміло.
Після затвердження плану спершу створи в NOTES.md розділ «Feature 2» з підрозділами Prompt, Plan changes і Plan.
У Prompt встав цей промпт без змін.
У Plan changes перелічи українською, що я просив змінити в плані, або напиши None.
У Plan встав затверджений план без змін, тільки зроби його заголовки на три рівні нижчими.

### Plan changes

- Коли інпут повністю очищено, знову показувати каталог із двадцяти карток (без натискання Enter чи кнопки).

### Plan

#### Plan: Search Pokémon by name

##### Context

The catalog page shows the first `VITE_PAGE_SIZE` Pokémon (20).
The user wants a search field above the catalog to find a Pokémon by name.
The code has only one request function, `fetchPokemonList` (`src/api/pokemon.ts`). There is no search function.
PokeAPI has no partial-name search; it has only the exact lookup `GET /pokemon/{name}`.
User choice: search via API by exact name, with a new function `fetchPokemonByName`.
Done when: there is an input for the name; the page shows the found card or a "nothing found" message.

##### Steps

0. **NOTES.md first.** Add at the end `## Feature 2` with `### Prompt` (prompt verbatim), `### Plan changes` (Ukrainian list of requested changes, or `None`), `### Plan` (this plan, headings shifted three levels down).

1. **API** — `src/api/pokemon.ts`: add `fetchPokemonByName(name, signal): Promise<Pokemon | null>`.
   - Reuse `getConfig()` and the `Pokemon` type.
   - `GET ${apiBaseUrl}/pokemon/${encodeURIComponent(name)}`.
   - `404` → return `null` (not found). Other `!response.ok` → throw, same text as in `fetchPokemonList`.
   - Map the response `{ id, name }` → `{ name, image: `${artworkBaseUrl}/${id}.png` }` (same image source as the list).

2. **Hook** — new `src/hooks/usePokemonSearch.ts`: `usePokemonSearch(query: string)`.
   - Same pattern as `usePokemonList`: `useEffect` + `AbortController`, ignore abort errors.
   - State: `idle` (empty query) | `loading` | `error` | `notFound` | `success` with one `Pokemon`.
   - To avoid a synchronous `setState` in the effect, store the result together with the query it belongs to; if the stored query differs from the current one, the state is `loading`.

3. **Search form** — new `src/components/SearchForm.tsx`.
   - `<form role="search">` with a labeled `<input type="search">` (placeholder "Search by exact name, e.g. pikachu") and a "Search" button.
   - The search runs on submit (Enter or button), not on every key: with exact match, each partial name would be a 404 request.
   - Before the search: `trim()` and `toLowerCase()` (API names are lowercase).
   - When the input becomes fully empty (typing, Backspace, or the native clear "×"), the form calls `onSearch('')` at once, without submit. The page shows the catalog of 20 cards again.

4. **Not found message** — new `src/components/NotFoundMessage.tsx`: `No Pokémon found with the name "<query>".` (`role="status"`, neutral slate style).

5. **App** — `src/App.tsx`.
   - `const [query, setQuery] = useState('')`; render `SearchForm` above the catalog in `<main>`.
   - Empty query → current catalog (`usePokemonList`, unchanged).
   - Non-empty query → `loading` → `Loader`; `error` → `ErrorMessage`; `notFound` → `NotFoundMessage`; `success` → the same grid with one `PokemonCard`.
   - Clearing the field fully (no submit needed) returns to the full catalog of 20 cards.

UI text stays in English, like the existing UI. No new dependencies.

##### Verification

1. `npm run lint` and `npm run build` → no errors.
2. `npm run dev` in background.
3. Browser (Claude in Chrome, new tab), screenshot for each case:
   - Input is above the catalog; 20 cards are shown at start.
   - `pikachu` + Enter → one card "Pikachu".
   - `  Pikachu ` → also finds Pikachu (trim + lowercase).
   - `pika` → "No Pokémon found…" message.
   - After a search, clear the field fully (no Enter) → 20 cards again.
   - Network requests: check that the search calls `/pokemon/pikachu`.
   - Read console messages; report all errors and warnings.
4. Stop the dev server.
5. Not planned to check: network error during search (needs a temporary code change); loader during search if the response is too fast to capture.
6. Report; no commit (only on request).

##### Decisions not specified by user

- Search runs on submit, not while typing (avoids a 404 request per key).
- Input is trimmed and lowercased before the request.
- A field with only spaces counts as empty after `trim()` on submit; it shows the catalog.
- The catalog list is not reloaded when the field is cleared: `usePokemonList` stays mounted in `App`, so the 20 cards come back with no new request.
- A numeric input (e.g. `25`) also works, because the API accepts an ID at the same endpoint. I do not block it.

### Code review

1. `src/api/pokemon.ts:72` — пошук `.` або `..` робить сторінку порожньою. `encodeURIComponent` не екранує крапки, тому запит іде на `/pokemon/` (список) або на корінь API. Відповідь 200 не має `name` і `id`, і `capitalize(pokemon.name)` у `PokemonCard.tsx:4` падає з TypeError. Рішення: виправити. `fetchPokemonByName` повертає `null` (не знайдено), якщо у відповіді немає рядка `name` або числа `id`.
2. `src/components/SearchForm.tsx:13` — після помилки повторний пошук того самого імені нічого не робить: `setQuery` отримує той самий рядок, React не оновлює стан, нового запиту немає. Рішення: виправити. `App` зберігає `{ query, attempt }`, кожен submit збільшує `attempt`, а `usePokemonSearch(query, attempt)` робить запит знову, коли `attempt` змінюється.

### After review

- Виправити обидва баги з code review.

### Browser check

- Відкрив http://localhost:5173 — поле пошуку над каталогом, 20 карток.
- Клікнув у поле, ввів `pikachu`, натиснув Enter — одна картка Pikachu.
- Натиснув Ctrl+A, ввів `  Pikachu `, клікнув Search — одна картка Pikachu.
- Натиснув Ctrl+A, ввів `pika`, натиснув Enter — фокус був на кнопці Search, текст не потрапив у поле, на сторінці лишилася картка Pikachu.
- Потрійним кліком виділив текст у полі, ввів `pika`, натиснув Enter — повідомлення «No Pokémon found with the name "pika".».
- Потрійним кліком виділив текст у полі, ввів `  Charmander `, натиснув Enter — одна картка Charmander.
- Стер текст Backspace без Enter — поле порожнє, знову 20 карток.
- Клікнув у поле, ввів `pikachu`, натиснув Enter, стер 3 символи, натиснув Enter — у Network `GET /api/v2/pokemon/pikachu` 200 і `GET /api/v2/pokemon/pika` 404, на сторінці повідомлення для `pika`.
- Прочитав консоль — лише debug-повідомлення Vite і підказка React DevTools, помилок немає.
- Після виправлень відкрив сторінку, клікнув у поле, ввів `.`, натиснув Enter — повідомлення «No Pokémon found with the name ".".», запит `GET /api/v2/pokemon/` 200.
- Дописав `.`, натиснув Enter — повідомлення для `..`, сторінка не порожня, запит `GET /api/v2/` 200.
- Змінив `fetch` у вкладці (одна помилка для `pikachu`), потрійним кліком виділив текст, ввів `pikachu`, натиснув Enter — «Failed to load Pokémon. Please try again later.».
- Знову натиснув Enter з тим самим текстом — новий запит `GET /api/v2/pokemon/pikachu` 200, картка Pikachu; потім повернув `fetch`.
- Стер текст Backspace без Enter — поле порожнє, 20 карток.
- Прочитав консоль після виправлень — помилок немає.

## Feature 3

### Prompt

Додай перемикач світлої і темної теми.
Вибрана тема зберігається після перезавантаження сторінки.
Готово, коли є перемикач зверху сторінки і він змінює кольори разом з картками, полем, фоном тощо.
Перевір результат у браузері: покажи, що перевірив, що побачив і чого не перевірив.
Якщо в консолі є помилки, наведи їх.
Перед планом спитай мене про все, що незрозуміло.
Після затвердження плану спершу створи в NOTES.md розділ «Feature 3» з підрозділами Prompt, Plan changes і Plan.
У Prompt встав цей промпт без змін.
У Plan changes перелічи українською, що я просив змінити в плані, або напиши None.
У Plan встав затверджений план без змін, тільки зроби його заголовки на три рівні нижчими.

### Plan changes

None

### Plan

#### Plan: Light / dark theme switch

##### Context

The catalog page has only a light palette (Tailwind classes `bg-slate-50`, `bg-white`, `text-slate-900`, red header).
The user wants a light/dark theme switch at the top of the page.
The chosen theme must persist after a page reload.
Done when: the switch is at the top of the page and changes the colors of the background, header, search field, cards, loader and messages.
User choices: first visit follows the system theme (`prefers-color-scheme`); the switch is one icon button (sun/moon) in the red header; the header becomes darker red (`red-800`) in the dark theme.
Stack: Tailwind CSS v4 (`@import "tailwindcss"` in `src/index.css`), React 19 + React Compiler. No new dependencies.

##### Steps

0. **NOTES.md first.** Add at the end `## Feature 3` with `### Prompt` (prompt verbatim), `### Plan changes` (Ukrainian list of requested changes, or `None`), `### Plan` (this plan, headings shifted three levels down).

1. **Tailwind dark variant by class** — `src/index.css`:
   - `@custom-variant dark (&:where(.dark, .dark *));` (Tailwind v4 way to switch `dark:` from media query to a class).
   - `html.dark { color-scheme: dark; }` so native parts (scrollbar, the "×" in `type="search"`) are dark too.

2. **No flash on load** — `index.html`: a small inline `<script>` in `<head>`, before the app loads:
   - read `localStorage.getItem('theme')`; if it is `'dark'` or `'light'`, use it; otherwise use `matchMedia('(prefers-color-scheme: dark)')`.
   - set `document.documentElement.classList.toggle('dark', isDark)`.
   - wrap in `try/catch` (localStorage can throw in private mode) → fall back to the system theme.

3. **Hook** — new `src/hooks/useTheme.ts`: `useTheme(): { theme: 'light' | 'dark', toggleTheme }`.
   - Initial state: read from `document.documentElement.classList.contains('dark')` (the inline script already set it).
   - `toggleTheme`: compute the next theme, toggle the `dark` class on `<html>`, save to `localStorage` key `theme` (in `try/catch`), update state.
   - Saved only after the user clicks; before that the page follows the system theme.

4. **Switch** — new `src/components/ThemeToggle.tsx`.
   - `<button type="button">` with an inline SVG icon: moon in the light theme, sun in the dark theme (no icon package).
   - `aria-label` / `title`: "Switch to dark theme" / "Switch to light theme".
   - Style: round, white icon, `hover:bg-white/15`, `focus-visible:ring-2 ring-white`.

5. **Header** — `src/App.tsx`: header gets `bg-red-600 dark:bg-red-800`; inside the `max-w-6xl` container: `h1` left, `ThemeToggle` right (`flex items-center justify-between`).

6. **Dark colors** (add `dark:` classes next to existing ones; light classes stay unchanged):
   - `App.tsx` root: `dark:bg-slate-950 dark:text-slate-100`.
   - `PokemonCard.tsx`: card `dark:bg-slate-900 dark:ring-slate-800`, image circle `dark:bg-slate-800`, name `dark:text-slate-100`.
   - `SearchForm.tsx` input: `dark:border-slate-700 dark:bg-slate-900 dark:text-slate-100 dark:placeholder:text-slate-500`; button stays red.
   - `Loader.tsx`: `dark:text-slate-400`, ring `dark:border-slate-700` (top stays red).
   - `NotFoundMessage.tsx`: `dark:border-slate-700 dark:bg-slate-900 dark:text-slate-400`.
   - `ErrorMessage.tsx`: `dark:border-red-900 dark:bg-red-950/50 dark:text-red-300`.

UI text stays in English, like the existing UI.

##### Verification

1. `npm run lint` and `npm run build` → no errors.
2. `npm run dev` in background.
3. Browser (Claude in Chrome, new tab), screenshot for each case:
   - Switch is visible in the header at the top right; record which theme opens first (my system's theme) and that `localStorage.theme` is empty.
   - Click the switch → background, header, search field and cards become dark; `aria-label` changes; `localStorage.theme === 'dark'`.
   - Reload → theme stays dark.
   - Search `pikachu` and `pika` in the dark theme → dark card and dark "not found" message.
   - Click again → light theme; reload → stays light.
   - Read console messages; report all errors and warnings.
4. Stop the dev server.
5. Not planned to check: the other system theme on first visit (the extension cannot emulate `prefers-color-scheme`); dark loader and error message (too fast / need a temporary code change); flash before load (too fast to see).
6. Report; no commit (only on request).

##### Decisions not specified by user

- Dark mode via `dark` class on `<html>` + Tailwind `@custom-variant`, not via media query, so the user's choice can override the system.
- Inline script in `index.html` sets the theme before React renders, to avoid a light flash in the dark theme.
- localStorage key: `theme`, values `'light'` / `'dark'`.
- If the system theme changes while the page is open and the user has not chosen yet, the page does not update live; it uses the new system theme on the next load.
- No "back to system theme" option: after the first click the choice is saved.

### Code review

None

### After review

- Видалити закоментований текст. Видалено три коментарі: в `index.html` і два в `src/hooks/useTheme.ts`; порожній `catch` записано в один рядок.
- Пояснити, чому `catch` порожній. Пояснення: помилку localStorage ігнорують навмисно, щоб сторінка працювала далі. Рішення: залишити як є.

### Browser check

- Відкрив http://localhost:5173 — світла тема (системна тема світла), `localStorage.theme` порожній, кнопка з місяцем справа в шапці, 20 карток.
- Клікнув перемикач — фон, шапка, поле пошуку і картки стали темними, іконка сонця, підпис кнопки «Switch to light theme», `localStorage.theme` = `dark`.
- Перезавантажив сторінку — тема залишилася темною, 20 карток.
- Клікнув у поле, ввів `pikachu`, натиснув Enter — темна картка Pikachu, рамка поля у фокусі червона.
- Стер 3 символи Backspace, натиснув Enter — темне повідомлення «No Pokémon found with the name "pika".».
- Клікнув перемикач — світла тема, `localStorage.theme` = `light`.
- Перезавантажив сторінку — тема залишилася світлою, 20 карток.
- Прочитав консоль після останнього завантаження — лише debug-повідомлення Vite і підказка React DevTools, помилок немає.

## Feature 4

### Prompt

Додай модальне вікно з докладнішими даними про покемона, яке відкривається при кліку на картку. Дані бери з документації API: https://pokeapi.co/v2. Вікно закривається кнопкою, клавішею Esc і кліком поза ним. У вікні немає undefined, null і порожніх полів. Якщо виникла помилка при запиті про деталі покемона або відкритті модального вікна виведи повідомлення про це.
Готово, коли відкривається модальне вікно з повнем іменем покемона, є деталі про нього. Поки дані завантажуються, видно індикатор, при помилці завантаження - виведено  текст з повідомленням про це.
Перед планом спитай мене про все, що незрозуміло.
Після затвердження плану спершу створи в NOTES.md розділ «Feature 4» з підрозділами Prompt, Plan changes і Plan.
У Prompt встав цей промпт без змін.
У Plan changes перелічи українською, що я просив змінити в плані, або напиши None.
У Plan встав затверджений план без змін, тільки зроби його заголовки на три рівні нижчими.

### Plan changes

None

### Plan

#### Plan: Pokémon details modal

##### Context

The catalog shows cards with only an image and a name (`src/components/PokemonCard.tsx`).
The user wants a modal with more details that opens on a card click.
The modal closes by a button, by Esc and by a click outside it.
The modal has no `undefined`, `null` or empty fields.
If the details request fails, or the modal fails to open or render, the user sees an error message.
Done when: the modal opens with the Pokémon name and details; a loader is visible while data loads; an error text is shown if loading fails.
User choices: show basic info + species info; the title is the API name capitalized (same as the card); render errors inside the modal are caught by an error boundary.
Data: PokeAPI (`VITE_API_BASE_URL`), docs https://pokeapi.co/docs/v2 (the link in the prompt, https://pokeapi.co/v2, does not exist).
Stack: React 19 + React Compiler, Tailwind v4 with the `dark` class variant. No new dependencies.

##### Steps

0. **NOTES.md first.** Add at the end `## Feature 4` with `### Prompt` (prompt verbatim), `### Plan changes` (Ukrainian list of requested changes, or `None`), `### Plan` (this plan, headings shifted three levels down).

1. **API** — `src/api/pokemon.ts`: add type `PokemonDetails` and `fetchPokemonDetails(name, signal)`.
   - Reuse `getConfig()`. Throw on `!response.ok` with the same text as the other functions.
   - `GET ${apiBaseUrl}/pokemon/${encodeURIComponent(name)}` → `id`, `name`, `types[].type.name`, `height` (dm), `weight` (hg), `abilities[].ability.name` + `is_hidden`, `species.url`.
   - Then `GET species.url` (`/pokemon-species/{id}`) → `genera` (language `en`) → genus, `flavor_text_entries` (language `en`, last entry; replace `\f`, `\n` and extra spaces with one space) → description, `habitat?.name`, `color.name`.
   - Image: `${artworkBaseUrl}/${id}.png` (same source as the card).
   - Validate types at runtime (like `fetchPokemonByName`): keep only non-empty strings and finite positive numbers. A missing value becomes absent in the result, never `undefined`/`null` text.
   - Return `{ name, image, number, types[], heightM?, weightKg?, abilities[], genus?, description?, habitat?, color? }`. Ability names: replace `-` with space, mark hidden ones as `(hidden)`.

2. **Hook** — new `src/hooks/usePokemonDetails.ts`: `usePokemonDetails(name)`.
   - Same pattern as `usePokemonList`: `useEffect` + `AbortController`, ignore abort errors.
   - State: `loading` | `error` | `success` with `PokemonDetails`.
   - The modal content is mounted with `key={name}`, so each open starts in `loading`.

3. **Error boundary** — new `src/components/ErrorBoundary.tsx`: small class component (React 19 still needs a class for this) with a `fallback` prop; `getDerivedStateFromError` → show the fallback.

4. **Error text** — `src/components/ErrorMessage.tsx`: add an optional `message` prop; the default stays "Failed to load Pokémon. Please try again later." (existing usages unchanged).

5. **Modal** — new `src/components/PokemonModal.tsx`, native `<dialog>` (focus trap, Esc and top layer built in).
   - Mounted only when a Pokémon is selected. In `useEffect`: `dialog.showModal()` inside `try/catch`; on failure call `onOpenError()`.
   - Close: "×" button (`aria-label="Close"`) → `onClose`; Esc → `onCancel` with `preventDefault()` → `onClose`; click where `event.target === dialog` (the backdrop area; the content sits in an inner wrapper) → `onClose`.
   - `aria-labelledby` → title `h2`: capitalized API name (reuse `capitalize`, exported from `PokemonCard.tsx`).
   - Body inside `<ErrorBoundary fallback={<ErrorMessage message="Failed to show Pokémon details." />}>`:
     - `loading` → `Loader`; `error` → `ErrorMessage` "Failed to load Pokémon details. Please try again later.";
     - `success` → image, `#025`, type badges, then a `<dl>` built from a list of `{ label, value }` rows filtered to non-empty values: Height `0.4 m`, Weight `6 kg`, Abilities, Genus, Habitat, Color; description as a paragraph only if present.
   - Style: `max-w-lg` centered, rounded, `bg-white dark:bg-slate-900`, `backdrop:bg-slate-950/60`, scrollable if taller than the screen.
   - `src/index.css`: `body:has(dialog[open]) { overflow: hidden; }` so the page does not scroll under the modal.

6. **Card** — `src/components/PokemonCard.tsx`: new prop `onSelect: () => void`.
   - The name inside `h2` becomes a `<button type="button">` with a stretched `after:absolute after:inset-0` area, so the whole card is clickable and keyboard accessible; `article` gets `relative cursor-pointer`, focus ring on the card.

7. **App** — `src/App.tsx`:
   - `const [selected, setSelected] = useState<string | null>(null)` and `const [openError, setOpenError] = useState(false)`.
   - `PokemonGrid` passes `onSelect` to each card (works for the catalog and the search result).
   - Render `<PokemonModal key={selected} name={selected} onClose={() => setSelected(null)} onOpenError={...} />` when `selected` is set.
   - On open failure: clear `selected`, show `ErrorMessage` "Failed to open Pokémon details." above the grid; hide it on the next card click.

UI text stays in English, like the existing UI.

##### Verification

1. `npm run lint` and `npm run build` → no errors.
2. `npm run dev` in background.
3. Browser (Claude in Chrome, new tab), screenshot for each case:
   - Click the Pikachu card → modal with title "Pikachu", image, `#025`, type, height, weight, abilities, genus, habitat, color, description.
   - Check page text in the modal has no `undefined`, `null` or empty rows (JS check on `dialog` text and empty `dd`).
   - Close by "×", by Esc, by a click outside → modal closed each time; a click inside the content does not close it.
   - Open a Pokémon without habitat (e.g. search `rayquaza` or another with `habitat: null`; I check the API first) → no Habitat row.
   - Request error: in the tab, wrap `fetch` to fail for `pokemon-species` → "Failed to load Pokémon details…" in the modal; restore `fetch`.
   - Dark theme: modal is dark.
   - Read console messages; report all errors and warnings.
4. Stop the dev server.
5. Not planned to check: the loader (likely too fast to capture; I try a screenshot right after the click); the render-error fallback and the `showModal()` failure (need a temporary code change).
6. Report; no commit (only on request).

##### Decisions not specified by user

- 2 requests per open (`/pokemon/{name}` + its species URL); if either fails, the modal shows the error (no partial data).
- Native `<dialog>` instead of a custom overlay: built-in Esc, focus handling and accessibility, no dependency.
- Description: the last English flavor text (newest game).
- Details are not cached: reopening the same Pokémon makes the requests again.
- `showModal()` failure is shown as a message on the page, because the modal itself cannot be shown.

### Code review

1. `src/components/PokemonModal.tsx:80` — ефект відкриття не має cleanup. У StrictMode (dev) він запускається двічі, і `showModal()` викликається вдруге на вже відкритому вікні. У старих браузерах (наприклад, Safari до 16.4) це може кинути `InvalidStateError`: вікно закриється і з'явиться «Failed to open Pokémon details.». У поточному Chrome другий виклик нічого не робить. Рішення: виправити. Тепер `showModal()` викликається, тільки якщо `dialog.open` ще не `true`.
2. `src/api/pokemon.ts:66` — спільний кеш `jsonCache` зберігає всі успішні відповіді (список, пошук, деталі) до перезавантаження сторінки, без ліміту. Це суперечить плану («Details are not cached»), а відповідь 200 з битими даними лишається в кеші. Рішення: відкотити зміни щодо кешування.

### After review

- Виправити першу знахідку code review (повторний `showModal()`).
- Відкотити зміни щодо кешування: прибрано `jsonCache`, `HttpError` і `rejectOnAbort`; `fetchPokemonList` і `fetchPokemonByName` знову такі, як в останньому коміті; `fetchPokemonDetails` робить запити без кешу.

### Browser check

- Відкрив http://localhost:5173 — каталог у темній темі, поле пошуку, картки.
- Клікнув у поле, ввів `pikachu`, натиснув Enter, клікнув картку Pikachu — модальне вікно «Pikachu»: картинка, `#025`, тип Electric, опис, Height, Weight, Abilities, Genus, Habitat, Color.
- Перевірив текст вікна скриптом — немає `undefined`, `null` і порожніх рядків.
- Клікнув усередині вікна — вікно залишилося відкритим.
- Натиснув Esc — вікно закрилося.
- Клікнув картку, потім × — вікно закрилося.
- Клікнув картку, потім поза вікном — вікно закрилося.
- Клікнув картку — вікно відкрите, прокрутка сторінки заблокована (`overflow: hidden`).
- Потрійним кліком виділив текст у полі, ввів `piplup`, натиснув Enter, клікнув картку — вікно «Piplup» без рядка Habitat, без `undefined` і `null`.
- Змінив `fetch` у вкладці (затримка 4 с), клікнув картку Piplup — у вікні спінер і «Loading Pokémon…».
- Змінив `fetch` у вкладці (помилка для `pokemon-species`), клікнув картку — у вікні «Failed to load Pokémon details. Please try again later.»; потім повернув `fetch`.
- Клікнув перемикач теми, очистив поле, клікнув картку Ivysaur — світле вікно з деталями; потім повернув темну тему.
- Прочитав консоль — лише debug-повідомлення Vite і підказка React DevTools, помилок немає.
- Відкрив сторінку, клікнув картку Ivysaur — у Network два `GET /pokemon/ivysaur` (перший `canceled`) і `GET /pokemon-species/2`.
- Ввів `pikachu`, натиснув Enter, клікнув картку — `GET /pokemon/pikachu` для пошуку, ще два для вікна (один `canceled`) і `GET /pokemon-species/25`.
- Після кешу для `/pokemon/{name}` (потім відкочено) клікнув картку Ivysaur — один `GET /pokemon/ivysaur` і один `GET /pokemon-species/2`, без `canceled`.
- Закрив вікно і знову клікнув Ivysaur — нових запитів немає, дані показано.
- Ввів `pikachu`, натиснув Enter, клікнув картку — один `GET /pokemon/pikachu` і один `GET /pokemon-species/25`.
- Ввів `pika`, натиснув Enter — «No Pokémon found with the name "pika".», запит 404.
- Змінив `fetch` у вкладці (одна помилка для `bulbasaur`), ввів `bulbasaur`, натиснув Enter — «Failed to load Pokémon. Please try again later.».
- Знову натиснув Enter — новий `GET /pokemon/bulbasaur` 200, картка Bulbasaur; потім повернув `fetch`, у консолі помилок немає.
- Після кешу для списку (потім відкочено) перезавантажив сторінку — один `GET /pokemon?limit=20` 200, без `canceled`, 20 карток.
- Ввів `pikachu`, натиснув Enter, очистив поле Ctrl+A і Backspace — 20 карток, нового запиту списку немає, тільки `GET /pokemon/pikachu`; у консолі помилок немає.
- Після додавання `cursor-pointer` відкрив сторінку, клікнув картку Ivysaur, прочитав `cursor` скриптом — у всіх 23 кнопок `pointer`.
- Після виправлень з code review перезавантажив сторінку — два `GET /pokemon?limit=20`, перший `canceled`.
- Клікнув картку Ivysaur — вікно відкрите як модальне, заголовок «Ivysaur», 6 рядків деталей, повідомлення про помилку відкриття немає; запити: два `GET /pokemon/ivysaur` (перший `canceled`) і `GET /pokemon-species/2`.
- Натиснув Esc — вікно закрилося, фокус повернувся на картку.
- Клікнув картку, потім × — вікно закрилося.
- Клікнув картку, потім поза вікном — вікно закрилося; у консолі помилок немає.

## Feature 5

### Prompt

Додай пагінацію.
Готово коли є кнопка "Завантажити ще" англійською внизу сторінки. При кліку на неї, підвантажується ще 20 карток і додаються до існуючих. Коли карток для завантаження більше немає кнопка не відображається.
Перевір результат у браузері: покажи, що перевірив, що побачив і чого не перевірив.
Якщо в консолі є помилки, наведи їх.
Перед планом спитай мене про все, що незрозуміло.
Після затвердження плану спершу створи в NOTES.md розділ «Feature 5» з підрозділами Prompt, Plan changes і Plan.
У Prompt встав цей промпт без змін.
У Plan changes перелічи українською, що я просив змінити в плані, або напиши None.
У Plan встав затверджений план без змін, тільки зроби його заголовки на три рівні нижчими.

### Plan changes

None

### Plan

#### Plan: "Load more" pagination

##### Context

The catalog loads one page of Pokémon (`GET /pokemon?limit=${VITE_PAGE_SIZE}`) and shows no way to see more.
The user wants a "Load more" button at the bottom of the page.
A click loads the next page and appends its cards to the existing ones.
When there are no more Pokémon, the button is not shown.
User choices:
- Page size: `VITE_PAGE_SIZE` (same as the first page; I cannot read `.env`, the prompt says 20).
- During a search the button is hidden. Loaded pages stay when the search is cleared.
- Load error: cards stay, error text under the grid, the button stays and retries the same page.
- While loading: the button is disabled and its text is "Loading…".
No new dependencies.

##### Steps

0. **NOTES.md first.** Add at the end `## Feature 5` with `### Prompt` (prompt verbatim), `### Plan changes` (Ukrainian list of requested changes, or `None`), `### Plan` (this plan, headings shifted three levels down).

1. **API** — `src/api/pokemon.ts`: change `fetchPokemonList(signal)` to `fetchPokemonList(offset, signal): Promise<{ pokemons: Pokemon[]; hasMore: boolean }>`.
   - `GET ${apiBaseUrl}/pokemon?limit=${pageSize}&offset=${offset}`.
   - Add `next: string | null` to `PokemonListResponse`; `hasMore = list.next !== null`.
   - Error handling and image URL stay the same.

2. **Hook** — `src/hooks/usePokemonList.ts`: return `{ state, loadMore }`.
   - Success state gets `hasMore: boolean`, `loadingMore: boolean`, `loadMoreError: string | null`.
   - New state `request = { offset: 0, attempt: 0 }`. The effect depends on `request`, keeps `AbortController` and ignores abort errors (as now).
   - Offset 0 → result replaces data (first load, StrictMode-safe). Offset > 0 → result is appended; cards with a name already in the list are skipped.
   - Next-page error → keep data, set `loadMoreError`, `loadingMore: false`. First-page error → `error` status (as now).
   - `loadMore()` (event handler): does nothing unless `success && hasMore && !loadingMore`; sets `loadingMore: true`, `loadMoreError: null`; sets `request = { offset: data.length, attempt: attempt + 1 }` (retry uses the same offset).

3. **Button** — new `src/components/LoadMoreButton.tsx`: props `loading`, `onClick`.
   - `<button type="button" disabled={loading}>` with text "Load more" or "Loading…", `aria-busy` when loading.
   - Same style as the Search button (`bg-red-600`, rounded, `cursor-pointer`), centered, `disabled:opacity-60 disabled:cursor-not-allowed`.

4. **App** — `src/App.tsx`:
   - `const { state: listState, loadMore } = usePokemonList()`; the rest of the state logic stays.
   - Below the grid, only when `query === ''` and `listState.status === 'success'`:
     - `loadMoreError` → `ErrorMessage` "Failed to load more Pokémon. Please try again." (reuse existing component).
     - `hasMore` → `<LoadMoreButton loading={listState.loadingMore} onClick={loadMore} />`.
   - Wrapper `mt-8 flex flex-col items-center gap-4`.

UI text stays in English, like the existing UI.

##### Verification

1. `npm run lint` and `npm run build` → no errors.
2. `npm run dev` in background.
3. Browser (Claude in Chrome, new tab), screenshots:
   - Page opens → 20 cards, "Load more" button at the bottom.
   - Click "Load more" → 40 cards, first 20 unchanged, request `offset=20` in Network.
   - Click again → 60 cards.
   - Slow `fetch` in the tab (delay) → button shows "Loading…" and is disabled; restore `fetch`.
   - Failing `fetch` for the next page → 60 cards stay, error text, button visible; restore `fetch`, click → page loads.
   - Search `pikachu` → one card, no button; clear the field → all loaded cards and the button are back, no new list request.
   - End of list: click the button by script until it disappears (about 65 real requests) → card count equals API `count`, button gone, no errors.
   - Open a card from a loaded page (e.g. card 25) → modal works.
   - Dark theme: button visible and readable.
   - Read console; report all errors and warnings.
4. Stop the dev server.
5. Not planned to check: other browsers, mobile layout, slow real network.
6. Report; no commit (only on request).

##### Decisions not specified by user

- End of list is detected by the API `next` field being `null`, not by counting.
- Duplicate names are skipped when appending, so a shifted API list cannot break React keys.
- The loaded list is kept in memory only; a page reload starts again from the first page.

### Code review

1. `src/hooks/usePokemonList.ts:55` — пагінація може застрягти на одній сторінці. Наступний `offset` береться з `data.length`, але покемони з іменами, які вже є у списку, відкидаються. Якщо API зсуне список і вся сторінка буде з дублікатів, `data.length` не зміниться, і кожен клік запитуватиме той самий `offset`. Рішення: виправити. Хук тепер зберігає `nextOffset` сервера (попередній `offset` + кількість отриманих покемонів). Якщо сторінка порожня, кнопка зникає.
2. `src/components/LoadMoreButton.tsx:12` — кнопка «Load more» забирає фокус клавіатури. Під час завантаження вона отримує `disabled`, і фокус переходить на `<body>`. Після останньої сторінки кнопка зникає, і фокус знову губиться. Рішення: виправити. Під час завантаження кнопка має `aria-disabled` замість `disabled` і ігнорує кліки. Після останньої сторінки фокус переходить на першу нову картку, якщо перед кліком кнопка мала фокус з клавіатури.
3. `src/components/ScrollToTopButton.tsx:22` — кнопка «Scroll to top» забирає фокус клавіатури: після прокрутки на верх вона зникає, і фокус переходить на `<body>`. Рішення: виправити. Після прокрутки фокус переходить на поле пошуку, якщо кнопка мала фокус з клавіатури.

### After review

- Виправити всі три знахідки code review.

### Browser check

- Відкрив http://localhost:5173 — 20 карток, внизу кнопка «Load more».
- Клікнув «Load more» — 40 карток, перші 20 без змін, 21-ша картка Spearow, дублікатів немає.
- Клікнув «Load more» скриптом — 60 карток, у Network `GET /pokemon?limit=20&offset=40` 200.
- Змінив `fetch` у вкладці (затримка 4 с), клікнув «Load more» скриптом — кнопка «Loading…», `disabled`, `aria-busy="true"`, курсор `not-allowed`; потім завантажилось 80 карток.
- Змінив `fetch` у вкладці (відповідь 500 для списку), клікнув «Load more» скриптом — 80 карток лишилися, «Failed to load more Pokémon. Please try again.», кнопка є.
- Повернув `fetch`, клікнув «Load more» — запит `offset=80` 200, 100 карток, повідомлення про помилку зникло.
- Клікнув у поле, ввів `pikachu`, натиснув Enter — одна картка Pikachu, кнопки «Load more» немає.
- Очистив поле Ctrl+A і Backspace — 100 карток і кнопка повернулися, нового запиту списку немає.
- Клікнув скриптом 25-ту картку (Pikachu, з другої сторінки) — модальне вікно «Pikachu», 6 рядків деталей; натиснув Esc — вікно закрилося.
- Клікнув перемикач теми — темна тема, кнопка «Load more» видна і читається.
- Клікав «Load more» скриптом, поки кнопка не зникла (63 кліки) — 1351 картка, усі різні, як `count` в API; останній запит `offset=1340`; кнопки немає, помилки немає.
- Прочитав консоль — лише debug-повідомлення Vite і підказка React DevTools, помилок немає.
- Після додавання плаваючого хедера і кнопки «Scroll to top» відкрив сторінку — кнопки «Scroll to top» немає.
- Прокрутив сторінку скриптом вниз — хедер угорі екрана (`position: sticky`, `top: 0`), кнопка «Scroll to top» унизу справа.
- Клікнув «Scroll to top» — сторінка вгорі (`scrollY = 0`), кнопка зникла.
- Увімкнув темну тему скриптом, прокрутив сторінку, відкрив скриптом картку Metapod — модальне вікно над хедером і кнопкою, заголовок видно повністю.
- Закрив вікно × скриптом і повернув світлу тему — вікно закрите, тема світла; у консолі помилок немає.
- Після виправлень з code review змінив `fetch` у вкладці (сторінка `offset=20` один раз повертає перших 20 покемонів), сфокусував «Load more», натиснув Enter — 20 карток, дублікатів немає, фокус на кнопці.
- Знову натиснув Enter — запит з `offset=40`, а не `offset=20`; 40 карток, усі різні, 21-ша картка Zubat.
- Змінив `fetch` у вкладці (затримка 3 с), натиснув Enter — «Loading…», `aria-disabled="true"`, прозорість 0.6, фокус на кнопці.
- Під час завантаження клікнув кнопку скриптом — клік проігноровано: 60 карток, а не 80; фокус на «Load more».
- Змінив `fetch` у вкладці (`next: null`), натиснув Enter — 80 карток, кнопка зникла, фокус на першій новій картці Magnemite з червоною рамкою.
- Сфокусував «Scroll to top» скриптом, натиснув Enter — сторінка вгорі (`scrollY = 0`), фокус у полі пошуку.
- Прокрутив сторінку скриптом, клікнув «Scroll to top» мишею — сторінка вгорі, фокус на `body`, не в полі пошуку.
- Прочитав консоль — лише debug-повідомлення Vite і підказка React DevTools, помилок немає.
