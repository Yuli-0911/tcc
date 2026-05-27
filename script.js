const btnSearch = document.getElementById('btnSearch');
const btnRandom = document.getElementById('btnRandom');
const filterAlcohol = document.getElementById('filterAlcohol');
const searchInput = document.getElementById('searchInput');
const resultsDiv = document.getElementById('results');
const loader = document.getElementById('loader');

// traduccion para datos de la api
const translateMap = {
    "Alcoholic": "Con Alcohol",
    "Non_Alcoholic": "Sin Alcohol",
    "Non Alcoholic": "Sin Alcohol",
    "Optional alcohol": "Alcohol Opcional",
    "Ordinary Drink": "Bebida Clásica",
    "Cocktail": "Cóctel",
    "Shot": "Chupito / Shot",
    "Coffee / Tea": "Café o Té",
    "Punch / Party Drink": "Ponche / Fiesta",
    "Beer": "Cerveza",
    "Soft Drink": "Refresco / Soda",
    "Other / Unknown": "Otros"
};

// función auxiliar para traducir términos
const translate = (term) => translateMap[term] || term;

// eventos de la interfaz
btnSearch.addEventListener('click', () => fetchCocktails('search', searchInput.value));
btnRandom.addEventListener('click', () => fetchCocktails('random'));
filterAlcohol.addEventListener('change', (e) => {
    if (e.target.value) fetchCocktails('filter', e.target.value);
});
searchInput.addEventListener('keypress', (e) => {
    if (e.key === 'Enter') fetchCocktails('search', searchInput.value);
});

// funcion principal para obtener los datos de la api
async function fetchCocktails(type, query = '') {
    let url = '';
    
    // DETERMINACIÓN DE LA RUTA DE LA API SEGÚN LA ACCIÓN
    if (type === 'random') {
        // consultar uno aleatorio
        url = 'https://www.thecocktaildb.com/api/json/v1/1/random.php';
    } 
    else if (type === 'search') {
        // buscar por nombre
        url = `https://www.thecocktaildb.com/api/json/v1/1/search.php?s=${query}`;
    } 
    else if (type === 'filter') {
        // filtrar por tipo de alcohol
        url = `https://www.thecocktaildb.com/api/json/v1/1/filter.php?a=${query}`;
    }

    if (type === 'search' && !query) return;

    resultsDiv.innerHTML = '';
    loader.style.display = 'block';

    try {
        const response = await fetch(url);
        const data = await response.json();

        // logica para el filtrado
        if (type === 'filter' && data.drinks) {
            const limitedDrinks = data.drinks.slice(0, 10); 
            const detailedDrinks = await Promise.all(
                limitedDrinks.map(d => 
                    // API: BUSCAR DETALLES POR ID PARA CADA CÓCTEL FILTRADO
                    fetch(`https://www.thecocktaildb.com/api/json/v1/1/lookup.php?i=${d.idDrink}`)
                    .then(res => res.json())
                    .then(data => data.drinks[0])
                )
            );
            loader.style.display = 'none';
            renderCocktails(detailedDrinks);
        } else {
            loader.style.display = 'none';
            renderCocktails(data.drinks);
        }
    } catch (error) {
        loader.style.display = 'none';
        resultsDiv.innerHTML = '<p style="text-align:center">Error al conectar con la API.</p>';
    }
}

// funcion para renderizar los cócteles en la interfaz
function renderCocktails(drinks) {
    if (!drinks || drinks[0] === null) {
        resultsDiv.innerHTML = '<p style="text-align:center">No se encontraron resultados.</p>';
        return;
    }

    drinks.forEach(drink => {
        // se procesa ingredientes
        let ingredientsHTML = '';
        for (let i = 1; i <= 15; i++) {
            const ingredient = drink[`strIngredient${i}`];
            const measure = drink[`strMeasure${i}`];
            if (ingredient) {
                ingredientsHTML += `<li><strong>${measure ? measure : ''}</strong> ${ingredient}</li>`;
            }
        }

        // se aplica la traducción a los campos dinámicos
        const categoriaTraducida = translate(drink.strCategory);
        const alcoholTraducido = translate(drink.strAlcoholic);
        const instrucciones = drink.strInstructionsES || drink.strInstructions || "Instrucciones no disponibles.";

        const cocktailCard = `
            <article class="cocktail-card">
                <div class="image-container">
                    <img src="${drink.strDrinkThumb}" alt="${drink.strDrink}" loading="lazy">
                </div>
                <div class="info-container">
                    <span class="category-tag">${categoriaTraducida} | ${alcoholTraducido}</span>
                    <h2 class="title">${drink.strDrink}</h2>
                    
                    <p class="section-label">Ingredientes</p>
                    <ul class="ingredients-list">
                        ${ingredientsHTML}
                    </ul>

                    <p class="section-label">Preparación</p>
                    <p class="instructions">${instrucciones}</p>
                </div>
            </article>
        `;
        resultsDiv.insertAdjacentHTML('beforeend', cocktailCard);
    });
}