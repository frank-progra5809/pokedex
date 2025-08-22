// app.js
import { listPokemon, getPokemonByNameOrUrl } from './api.js';
import { getFavs, addFav, removeFav, isFav } from './favorites.js';
import { showLoader, switchView, renderCards, renderPageInfo } from './ui.js';

document.addEventListener('DOMContentLoaded', () => {
  // ===== Helpers seguros =====
  const $id = (id) => {
    const el = document.getElementById(id);
    if (!el) throw new Error(`No existe el elemento con id #${id}`);
    return el;
  };

  // ===== Estado de la app =====
  let limit = 24;
  let page = 1;
  let totalPages = 1;
  let offset = 0;
  let currentList = [];   // [{name,img,id}]
  let currentType = '';   // nombre del tipo o ''
  let searchTerm = '';    // búsqueda por nombre
  let currentDetail = null;
  let chart = null;

  // ===== Modal de detalle =====
  const detailModal = new bootstrap.Modal($id('detailModal'));

  // ===== Navegación =====
  $id('enterApp').addEventListener('click', () => {
    switchView('view-pokedex');
    loadTypes();
    loadPage(1);
  });
  $id('goHome').addEventListener('click', () => switchView('view-home'));
  $id('goPokedex').addEventListener('click', () => {
    switchView('view-pokedex');
    loadPage(page);
  });
  $id('goFavs').addEventListener('click', () => {
    switchView('view-favs');
    renderFavs();
  });

  // ===== Paginación =====
  $id('prevPage').addEventListener('click', () => { if (page > 1) loadPage(page - 1); });
  $id('nextPage').addEventListener('click', () => { if (page < totalPages) loadPage(page + 1); });

  // ===== Búsqueda y filtro =====
  $id('searchInput').addEventListener('input', (e) => {
    searchTerm = e.target.value.trim().toLowerCase();
    renderFiltered();
  });

  $id('typeSelect').addEventListener('change', async (e) => {
    currentType = e.target.value; // '' o nombre del tipo (fire, water…)
    page = 1; offset = 0;
    await loadPage(page);
  });

  // ===== Favoritos desde el modal =====
  $id('favToggleBtn').addEventListener('click', () => {
    if (!currentDetail) return;
    const name = currentDetail.name;
    if (isFav(name)) {
      removeFav(name);
      Swal.fire('Eliminado', `${name} se quitó de favoritos.`, 'info');
    } else {
      addFav(name);
      Swal.fire('Agregado', `${name} se agregó a favoritos.`, 'success');
    }
    renderFiltered(); // refresca cartelitos de favorito en la grilla
    updateFavButton();
  });

  // ===== Carga de tipos (directo a la API para no tocar api.js) =====
  async function loadTypes() {
    try {
      const res = await fetch('https://pokeapi.co/api/v2/type');
      if (!res.ok) throw new Error('Error cargando tipos');
      const data = await res.json(); // { results: [{name,url}] }
      const sel = $id('typeSelect');
      sel.innerHTML = '<option value="">Todos</option>';
      data.results.forEach(t => {
        // Filtra tipos especiales si molestan (shadow/unknown), opcional:
        if (t.name === 'shadow' || t.name === 'unknown') return;
        const opt = document.createElement('option');
        opt.value = t.name;
        opt.textContent = t.name;
        sel.appendChild(opt);
      });
    } catch (err) {
      console.error(err);
      Swal.fire('Error', 'No se pudieron cargar los tipos', 'error');
    }
  }

  // ===== Cargar una página =====
  async function loadPage(n) {
    page = n;
    offset = (page - 1) * limit;
    showLoader(true);
    try {
      if (currentType) {
        // Paginación manual por tipo
        const res = await fetch(`https://pokeapi.co/api/v2/type/${currentType}`);
        if (!res.ok) throw new Error('Error cargando el tipo');
        const t = await res.json(); // { pokemon: [{pokemon:{name,url}, slot}, ...] }
        const all = t.pokemon.map(p => p.pokemon); // [{name,url}]
        totalPages = Math.max(1, Math.ceil(all.length / limit));
        const slice = all.slice(offset, offset + limit);
        currentList = await hydrateList(slice);
      } else {
        // Paginación normal
        const data = await listPokemon(limit, offset);
        totalPages = Math.ceil(data.count / limit);
        currentList = await hydrateList(data.results); // results = [{name,url}]
      }

      renderFiltered();
      renderPageInfo(page, totalPages);
      // Deshabilitar botones en extremos
      $id('prevPage').disabled = page <= 1;
      $id('nextPage').disabled = page >= totalPages;
    } catch (err) {
      console.error(err);
      Swal.fire('Error', err.message || 'Ocurrió un error', 'error');
    } finally {
      showLoader(false);
    }
  }

  // ===== Hidratar listado: añade img e id a cada item =====
  async function hydrateList(items) {
    const arr = await Promise.all(items.map(async (it) => {
      const d = await getPokemonByNameOrUrl(it.url || it.name);
      return {
        name: d.name,
        img: d.sprites?.other?.['official-artwork']?.front_default || d.sprites?.front_default || '',
        id: d.id
      };
    }));
    return arr;
  }

  // ===== Aplicar búsqueda por nombre a la lista actual =====
  function renderFiltered() {
    const filtered = currentList.filter(p => p.name.includes(searchTerm));
    renderCards(filtered, openDetail); // delega el click a openDetail(name)
  }

  // ===== Gráfica de estadísticas =====
  function renderChart(stats) {
    const ctx = $id('statsChart');
    const labels = stats.map(s => s.stat.name);
    const values = stats.map(s => s.base_stat);

    if (chart) chart.destroy();
    chart = new Chart(ctx, {
      type: 'bar',
      data: {
        labels,
        datasets: [{ label: 'Base Stats', data: values }]
      },
      options: {
        responsive: true,
        scales: { y: { beginAtZero: true } }
      }
    });
  }

  // ===== Botón de favoritos en el modal =====
  function updateFavButton() {
    const btn = $id('favToggleBtn');
    if (!currentDetail) return;
    btn.textContent = isFav(currentDetail.name)
      ? '⭐ Quitar de favoritos'
      : '⭐ Agregar a favoritos';
  }

  // ===== Renderizar favoritos =====
  async function renderFavs() {
    const wrap = $id('favsWrap');
    wrap.innerHTML = '';
    const favs = getFavs();
    if (!favs.length) {
      wrap.innerHTML = `<p class="text-muted">Aún no tienes favoritos.</p>`;
      return;
    }
    for (const name of favs) {
      const d = await getPokemonByNameOrUrl(name);
      const col = document.createElement('div');
      col.className = 'col-6 col-sm-4 col-md-3 col-lg-2';
      col.innerHTML = `
        <div class="card card-poke text-center p-2 h-100">
          <img class="img-fluid pixelated mx-auto" src="${d.sprites?.front_default || ''}" alt="${d.name}">
          <div class="mt-1">
            <strong class="text-capitalize">${d.name}</strong>
            <div class="mt-2">
              <button class="btn btn-sm btn-outline-danger" data-remove="${d.name}">Quitar</button>
            </div>
          </div>
        </div>`;
      col.querySelector('[data-remove]').addEventListener('click', () => {
        removeFav(d.name);
        Swal.fire('Listo', `${d.name} se removió de favoritos`, 'info');
        renderFavs();
      });
      col.querySelector('.card').addEventListener('click', () => openDetail(d.name));
      wrap.appendChild(col);
    }
  }

  // ===== Abrir detalle en modal =====
  async function openDetail(name) {
    try {
      showLoader(true);
      const d = await getPokemonByNameOrUrl(name);
      currentDetail = d;

      // Verificación: si algún id falta, esto lo detecta inmediatamente
      ['detailTitle','detailImg','detailWeight','detailHeight','detailAbilities','statsChart','favToggleBtn']
        .forEach(id => { if (!document.getElementById(id)) throw new Error(`Falta #${id} en el DOM`); });

      // Rellenar datos
      $id('detailTitle').textContent = d.name;
      $id('detailImg').src =
        d.sprites?.other?.['official-artwork']?.front_default ||
        d.sprites?.front_default || '';
      $id('detailWeight').textContent = d.weight;
      $id('detailHeight').textContent = d.height;

      // Habilidades
      const ul = $id('detailAbilities');
      ul.innerHTML = '';
      d.abilities.forEach(a => {
        const li = document.createElement('li');
        li.textContent = a.ability.name;
        ul.appendChild(li);
      });

      // Gráfico
      renderChart(d.stats);

      // Favoritos
      updateFavButton();

      // Mostrar modal
      detailModal.show();
    } catch (err) {
      console.error('❌ Error en openDetail:', err);
      Swal.fire('Error', err.message || 'No se pudo cargar el detalle', 'error');
    } finally {
      showLoader(false);
    }
  }

  // (Opcional) Exponer para probar desde consola: openDetail('pikachu')
  window.openDetail = openDetail;

  // Vista inicial
  switchView('view-home');
})