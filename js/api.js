
const BASE = 'https://pokeapi.co/api/v2';

export async function listPokemon(limit = 24, offset = 0) {
  const res = await fetch(`${BASE}/pokemon?limit=${limit}&offset=${offset}`);
  if (!res.ok) throw new Error('Error cargando listado');
  return res.json();
}

export async function getPokemonByNameOrUrl(idOrNameOrUrl) {
  const url = idOrNameOrUrl?.startsWith?.('http')
    ? idOrNameOrUrl
    : `${BASE}/pokemon/${idOrNameOrUrl}`;
  const res = await fetch(url);
  if (!res.ok) throw new Error('Pokémon no encontrado');
  return res.json();
}


export async function listTypes() {
  const res = await fetch(`${BASE}/type`);
  if (!res.ok) throw new Error('Error cargando tipos');
  return res.json(); // { results: [{name,url}], ... }
}

export async function getType(nameOrUrl) {
  const url = nameOrUrl?.startsWith?.('http') ? nameOrUrl : `${BASE}/type/${nameOrUrl}`;
  const res = await fetch(url);
  if (!res.ok) throw new Error('Error cargando tipo');
  return res.json(); // { pokemon: [{pokemon:{name,url}, ...}], ... }
}