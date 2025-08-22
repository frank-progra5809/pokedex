// const BASE = 'https://pokeapi.co/api/v2';

// export async function listPokemon(limit =24, offset = 0){
//     const res = await fetch(`${BASE}/pokemon?limit=${limit} &offset= ${offset}`)
//     if(!res.ok) throw new error('error al traer listado');
//     return res.json(); 
// }
// export async function getPokemonByNameUrl(idorNameOrUrl) {
//     const url = idorNameOrUrl.startsWith?.('http')
//     ? idorNameOrUrl
//     : `${BASE}/pokemon/${idorNameOrUrl}`;
//     const res = await fetch(url);
//     if(!res.ok) throw new Error('pokemon no encontrado');
//     return res.json();
// }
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

// (async () => {
//   const res = await fetch('https://pokeapi.co/api/v2/pokemon?limit=5&offset=0');
//   const data = await res.json();
//   console.log('Pokémon de prueba:', data.results);
// })();