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
