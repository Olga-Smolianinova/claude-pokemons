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

// Read inside the fetch call, so a missing variable shows the error state
// instead of crashing the app on import.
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
  results: { name: string; url: string }[];
}

// The list item URL ends with the Pokémon ID, e.g. ".../pokemon/25/".
function getIdFromUrl(url: string): string {
  const id = url.split('/').filter(Boolean).at(-1);
  if (!id) throw new Error(`Unexpected Pokémon URL: ${url}`);
  return id;
}

export async function fetchPokemonList(
  signal: AbortSignal,
): Promise<Pokemon[]> {
  const { apiBaseUrl, artworkBaseUrl, pageSize } = getConfig();
  const response = await fetch(`${apiBaseUrl}/pokemon?limit=${pageSize}`, {
    signal,
  });
  if (!response.ok) {
    throw new Error(
      `Request failed: ${response.status} ${response.statusText}`,
    );
  }
  const list = (await response.json()) as PokemonListResponse;
  return list.results.map((item) => ({
    name: item.name,
    image: `${artworkBaseUrl}/${getIdFromUrl(item.url)}.png`,
  }));
}
