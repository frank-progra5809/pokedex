import { isFav } from './favorites.js';

export function showLoader(on = true) {
  document.getElementById('loader').classList.toggle('d-none', !on);
}

export function switchView(id) {
  ['view-home','view-pokedex','view-favs'].forEach(v =>
    document.getElementById(v).classList.add('d-none'));
  document.getElementById(id).classList.remove('d-none');
}

export function renderCards(pokemonArray, onClick) {
  const wrap = document.getElementById('cardsWrap');
  wrap.innerHTML = '';
  pokemonArray.forEach(p => {
    const col = document.createElement('div');
    col.className = 'col-6 col-sm-4 col-md-3 col-lg-2';
    col.innerHTML = `
      <div class="card card-poke text-center p-2 h-100" data-name="${p.name}">
        <img class="img-fluid pixelated mx-auto" src="${p.img}" alt="${p.name}">
        <div class="mt-1">
          <strong class="text-capitalize">${p.name}</strong>
          <div class="small ${isFav(p.name)?'text-warning':''}">
            ${isFav(p.name) ? '⭐ Favorito' : '&nbsp;'}
          </div>
        </div>
      </div>`;
    col.querySelector('.card').addEventListener('click', () => onClick(p.name));
    wrap.appendChild(col);
  });
}

export function renderPageInfo(page, totalPages) {
  document.getElementById('pageInfo').textContent = `Página ${page} de ${totalPages}`;
}
