# Notes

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

1. `.gitignore:28` — `.env.example` ігнорується git, тому в новій копії репозиторію немає переліку потрібних змінних. Рішення: прибрати блок `# Local notes` із кінця `.gitignore` і додати `.env.example` поруч із `.env`. Потім файл `.env.example` видалено, а рядок `.env.example` прибрано з `.gitignore`. У проєкті залишився тільки `.env`, і git його ігнорує.
2. `src/api/pokemon.ts:17` — без `.env` сторінка показує помилку замість 20 карток, бо в коді немає значень за замовчуванням. Рішення: значення за замовчуванням не додавати; `.env` створено локально командою `cp .env.example .env` (спочатку з помилкою в назві `.env.`, потім перейменовано командою `mv .env. .env`).
3. `src/components/PokemonCard.tsx:22` — у картках немає короткого опису (типи, зріст, вага), який був у плані. Окремого рішення після рев'ю не було. Опис раніше прибрано на прохання видалити 20 запитів деталей і залишити тільки ім'я, а потім повернути картинку.

### After review

- Видалити мої зміни в `.gitignore` (блок `# Local notes` з `.env.example`) і додати `.env.example` у `.gitignore`.
- Видалити файл `.env.example`.
- Видалити `.env.example` з `.gitignore`.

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
