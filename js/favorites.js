const KEY = 'pokedex:favs';

export function getFavs() {
  try { return JSON.parse(localStorage.getItem(KEY)) || []; }
  catch { return []; }
}
export function isFav(name) { return getFavs().includes(name.toLowerCase()); }
export function addFav(name) {
  const set = new Set(getFavs());
  set.add(name.toLowerCase());
  localStorage.setItem(KEY, JSON.stringify([...set]));
}
export function removeFav(name) {
  const set = new Set(getFavs());
  set.delete(name.toLowerCase());
  localStorage.setItem(KEY, JSON.stringify([...set]));
}
