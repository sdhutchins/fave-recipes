const printButton = document.querySelector('#print-recipe');
if (printButton) {
  printButton.hidden = false;
  printButton.addEventListener('click', () => window.print());
}

const searchInput = document.querySelector('#recipe-search');
const categoryFilter = document.querySelector('#category-filter');
const tagFilter = document.querySelector('#tag-filter');
const recipeCount = document.querySelector('#recipe-count');
const filterSummary = document.querySelector('#filter-summary');
const visibleRecipeCount = document.querySelector('#visible-recipe-count');
const clearFiltersButton = document.querySelector('#clear-filters');
const emptyState = document.querySelector('#empty-state');
const recipeCards = [...document.querySelectorAll('.recipe-card')];

if (searchInput && categoryFilter && tagFilter && recipeCount && filterSummary && visibleRecipeCount && clearFiltersButton && emptyState) {
  // Keep accents from affecting ingredient searches, such as jalapeño and jalapeno.
  const normalize = text => text.normalize('NFD').replace(/\p{Diacritic}/gu, '').toLowerCase();
  const indexedRecipes = recipeCards.map(card => ({
    card,
    category: card.dataset.category,
    tags: JSON.parse(card.dataset.tags) || [],
    text: normalize(card.dataset.search),
  }));

  const filterRecipes = () => {
    const searchTerms = normalize(searchInput.value).trim().split(/\s+/).filter(Boolean);
    const selectedCategory = categoryFilter.value;
    const selectedTag = tagFilter.value;
    let visibleCount = 0;

    indexedRecipes.forEach(({ card, category, tags, text }) => {
      const matches = (!selectedCategory || selectedCategory === category)
        && (!selectedTag || tags.includes(selectedTag))
        && searchTerms.every(term => text.includes(term));
      card.hidden = !matches;
      if (matches) visibleCount += 1;
    });

    const countLabel = `${visibleCount} ${visibleCount === 1 ? 'recipe' : 'recipes'}`;
    const filtersActive = searchTerms.length > 0 || Boolean(selectedCategory) || Boolean(selectedTag);
    recipeCount.textContent = countLabel;
    visibleRecipeCount.textContent = countLabel;
    filterSummary.hidden = !filtersActive;
    emptyState.hidden = visibleCount !== 0;
  };

  // Recipe tag links open the catalog with that exact tag already selected.
  const linkedTag = new URLSearchParams(window.location.search).get('tag');
  if ([...tagFilter.options].some(option => option.value === linkedTag)) {
    tagFilter.value = linkedTag;
  }

  // The full catalog remains usable when JavaScript is disabled.
  document.querySelector('.recipe-controls').hidden = false;
  searchInput.addEventListener('input', filterRecipes);
  categoryFilter.addEventListener('change', filterRecipes);
  // Preserve linkable tag collections when selecting or clearing filters.
  const updateTagUrl = () => {
    const url = new URL(window.location.href);
    if (tagFilter.value) {
      url.searchParams.set('tag', tagFilter.value);
    } else {
      url.searchParams.delete('tag');
    }
    window.history.replaceState(null, '', url);
  };
  tagFilter.addEventListener('change', () => {
    updateTagUrl();
    filterRecipes();
  });
  clearFiltersButton.addEventListener('click', () => {
    searchInput.value = '';
    categoryFilter.value = '';
    tagFilter.value = '';
    updateTagUrl();
    filterRecipes();
    searchInput.focus();
  });
  filterRecipes();
}
