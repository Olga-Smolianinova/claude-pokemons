interface PokemonApiConfig {
  apiBaseUrl: string;
  artworkBaseUrl: string;
  pageSize: number;
}

function requireEnv(name: keyof ImportMetaEnv): string {
  const value = import.meta.env[name];
  if (typeof value !== 'string' || value.trim() === '') {
    throw new Error(`Missing environment variable ${name}. Add it to .env.`);
  }
  return value.trim();
}

function getConfig(): PokemonApiConfig {
  const pageSize = Number(requireEnv('VITE_PAGE_SIZE'));
  if (!Number.isInteger(pageSize) || pageSize <= 0) {
    throw new Error('VITE_PAGE_SIZE must be a positive integer.');
  }
  return {
    apiBaseUrl: requireEnv('VITE_API_BASE_URL'),
    artworkBaseUrl: requireEnv('VITE_ARTWORK_BASE_URL'),
    pageSize,
  };
}

export interface Pokemon {
  name: string;
  image: string;
}

interface PokemonListResponse {
  next: string | null;
  results: { name: string; url: string }[];
}

function getIdFromUrl(url: string): string {
  const id = url.split('/').filter(Boolean).at(-1);
  if (!id) throw new Error(`Unexpected Pokémon URL: ${url}`);
  return id;
}

export interface PokemonPage {
  pokemons: Pokemon[];
  hasMore: boolean;
}

export async function fetchPokemonList(
  offset: number,
  signal: AbortSignal,
): Promise<PokemonPage> {
  const { apiBaseUrl, artworkBaseUrl, pageSize } = getConfig();
  const response = await fetch(
    `${apiBaseUrl}/pokemon?limit=${pageSize}&offset=${offset}`,
    { signal },
  );
  if (!response.ok) {
    throw new Error(
      `Request failed: ${response.status} ${response.statusText}`,
    );
  }
  const list = (await response.json()) as PokemonListResponse;
  return {
    pokemons: list.results.map((item) => ({
      name: item.name,
      image: `${artworkBaseUrl}/${getIdFromUrl(item.url)}.png`,
    })),
    hasMore: list.next !== null,
  };
}

interface PokemonDetailsResponse {
  id?: unknown;
  name?: unknown;
}

export async function fetchPokemonByName(
  name: string,
  signal: AbortSignal,
): Promise<Pokemon | null> {
  const { apiBaseUrl, artworkBaseUrl } = getConfig();
  const response = await fetch(
    `${apiBaseUrl}/pokemon/${encodeURIComponent(name)}`,
    { signal },
  );
  if (response.status === 404) return null;
  if (!response.ok) {
    throw new Error(
      `Request failed: ${response.status} ${response.statusText}`,
    );
  }
  const details = (await response.json()) as PokemonDetailsResponse;
  if (typeof details.name !== 'string' || typeof details.id !== 'number') {
    return null;
  }
  return {
    name: details.name,
    image: `${artworkBaseUrl}/${details.id}.png`,
  };
}

export interface PokemonDetails {
  name: string;
  image: string;
  number: string;
  types: string[];
  heightM?: number;
  weightKg?: number;
  abilities: string[];
  genus?: string;
  description?: string;
  habitat?: string;
  color?: string;
}

interface NamedResource {
  name?: unknown;
  url?: unknown;
}

interface LocalizedEntry {
  language?: NamedResource;
}

interface PokemonFullResponse {
  id?: unknown;
  name?: unknown;
  height?: unknown;
  weight?: unknown;
  types?: { type?: NamedResource }[];
  abilities?: { ability?: NamedResource; is_hidden?: unknown }[];
  species?: NamedResource;
}

interface PokemonSpeciesResponse {
  genera?: (LocalizedEntry & { genus?: unknown })[];
  flavor_text_entries?: (LocalizedEntry & { flavor_text?: unknown })[];
  habitat?: NamedResource | null;
  color?: NamedResource | null;
}

function nonEmptyString(value: unknown): string | undefined {
  if (typeof value !== 'string') return undefined;
  const text = value.replace(/\s+/g, ' ').trim();
  return text === '' ? undefined : text;
}

function positiveNumber(value: unknown): number | undefined {
  return typeof value === 'number' && Number.isFinite(value) && value > 0
    ? value
    : undefined;
}

function isEnglish(entry: LocalizedEntry): boolean {
  return entry.language?.name === 'en';
}

function lastEnglish<T extends LocalizedEntry>(
  entries: T[] | undefined,
  pick: (entry: T) => unknown,
): string | undefined {
  const english = (entries ?? []).filter(isEnglish);
  for (let i = english.length - 1; i >= 0; i--) {
    const text = nonEmptyString(pick(english[i]));
    if (text) return text;
  }
  return undefined;
}

function compact<T>(values: (T | undefined)[]): T[] {
  return values.filter((value): value is T => value !== undefined);
}

async function fetchJson<T>(url: string, signal: AbortSignal): Promise<T> {
  const response = await fetch(url, { signal });
  if (!response.ok) {
    throw new Error(
      `Request failed: ${response.status} ${response.statusText}`,
    );
  }
  return (await response.json()) as T;
}

export async function fetchPokemonDetails(
  name: string,
  signal: AbortSignal,
): Promise<PokemonDetails> {
  const { apiBaseUrl, artworkBaseUrl } = getConfig();
  const pokemon = await fetchJson<PokemonFullResponse>(
    `${apiBaseUrl}/pokemon/${encodeURIComponent(name)}`,
    signal,
  );
  const pokemonName = nonEmptyString(pokemon.name);
  const id = positiveNumber(pokemon.id);
  const speciesUrl = nonEmptyString(pokemon.species?.url);
  if (!pokemonName || !id || !Number.isInteger(id) || !speciesUrl) {
    throw new Error(`Unexpected Pokémon details for "${name}".`);
  }

  const species = await fetchJson<PokemonSpeciesResponse>(
    `${apiBaseUrl}/pokemon-species/${getIdFromUrl(speciesUrl)}`,
    signal,
  );

  const height = positiveNumber(pokemon.height);
  const weight = positiveNumber(pokemon.weight);

  return {
    name: pokemonName,
    image: `${artworkBaseUrl}/${id}.png`,
    number: `#${String(id).padStart(3, '0')}`,
    types: compact((pokemon.types ?? []).map((item) => nonEmptyString(item.type?.name))),
    heightM: height === undefined ? undefined : height / 10,
    weightKg: weight === undefined ? undefined : weight / 10,
    abilities: compact(
      (pokemon.abilities ?? []).map((item) => {
        const ability = nonEmptyString(item.ability?.name)?.replaceAll('-', ' ');
        if (!ability) return undefined;
        return item.is_hidden === true ? `${ability} (hidden)` : ability;
      }),
    ),
    genus: lastEnglish(species.genera, (entry) => entry.genus),
    description: lastEnglish(species.flavor_text_entries, (entry) => entry.flavor_text),
    habitat: nonEmptyString(species.habitat?.name)?.replaceAll('-', ' '),
    color: nonEmptyString(species.color?.name),
  };
}
