const drinksContainer = document.getElementById("drinks-container");
const searchForm = document.getElementById("search-form");
const searchInput = document.getElementById("search-input");
const loader = document.getElementById("loader");
const notFound = document.getElementById("not-found");
const groupList = document.getElementById("group-list");
const groupText = document.getElementById("group-text");
const groupMessage = document.getElementById("group-message");
const modalBody = document.getElementById("modal-body-content");
const detailsModal = new bootstrap.Modal(
  document.getElementById("detailsModal")
);

let drinkGroup = []; // To store drinks
let messageTimer; // Timer for messages

const API_BASE_URL = "https://www.thecocktaildb.com/api/json/v1/1/";

//API Fetch
const fetchDrinkDetailsById = (drinkId) => {
  return fetch(`${API_BASE_URL}lookup.php?i=${drinkId}`)
    .then((response) => response.json())
    .then((data) => data.drinks)
    .catch((error) => {
      console.error("Error fetching drink details:", error);
      return null;
    });
};

const fetchDrinks = (url) => {
  loader.classList.remove("d-none");
  drinksContainer.innerHTML = "";
  notFound.classList.add("d-none");
  return fetch(`${API_BASE_URL}${url}`)
    .then((response) => response.json())
    .then((data) => {
      loader.classList.add("d-none");
      return data.drinks;
    })
    .catch((error) => {
      console.error("Error fetching data:", error);
      loader.classList.add("d-none");
      return null;
    });
};

// display Functions
const displayDrinks = (drinks) => {
  drinksContainer.innerHTML = "";
  if (!drinks) {
    notFound.classList.remove("d-none");
    return;
  }

  drinks.forEach((drink) => {
    const card = document.createElement("div");
    card.className = "col";
    card.innerHTML = `
                    <div class="card drink-card shadow-sm">
                        <img src="${
                          drink.strDrinkThumb
                        }" class="card-img-top" alt="${drink.strDrink}">
                        <div class="card-body d-flex flex-column">
                            <h5 class="card-title">${drink.strDrink}</h5>
                            <p class="card-text"><small class="text-muted">${
                              drink.strCategory
                            }</small></p>
                            <p class="card-text">${
                              drink.strInstructions
                                ? drink.strInstructions.substring(0, 15)
                                : "No instructions"
                            }...</p>
                            <div class="mt-auto">
                                <button class="btn btn-primary btn-sm w-100 mb-2 add-to-group-btn" data-id="${
                                  drink.idDrink
                                }" data-name="${
      drink.strDrink
    }">Add to Group</button>
                                <button class="btn btn-secondary btn-sm w-100 details-btn" data-id="${
                                  drink.idDrink
                                }">Details</button>
                            </div>
                        </div>
                    </div>
                `;
    drinksContainer.appendChild(card);
  });
};

// Update Group Card
const updateGroupCard = () => {
  const count = drinkGroup.length;

  if (count >= 7) {
    groupText.innerHTML = `You have <span class="badge bg-danger rounded-pill">7</span> drinks in your group. (Max: 7)`;
  } else {
    groupText.innerHTML = `You have <span class="badge bg-primary rounded-pill">${count}</span> drinks in your group. (Max: 7)`;
  }

  groupList.innerHTML = "";
  if (drinkGroup.length === 0) {
    groupList.innerHTML =
      '<li class="list-group-item">Your group is empty.</li>';
  } else {
    drinkGroup.forEach((drinkName) => {
      const li = document.createElement("li");
      li.className = "list-group-item";
      li.textContent = drinkName;
      groupList.appendChild(li);
    });
  }
};

const displayDrinkDetails = (drink) => {
  let ingredients = "";
  for (let i = 1; i <= 15; i++) {
    const ingredient = drink[`strIngredient${i}`];
    const measure = drink[`strMeasure${i}`];
    if (ingredient) {
      ingredients += `<li class="list-group-item">${
        measure || ""
      } ${ingredient}</li>`;
    } else {
      break;
    }
  }

  modalBody.innerHTML = `
                <div class="row">
                    <div class="col-md-4">
                        <img src="${drink.strDrinkThumb}" class="img-fluid rounded" alt="${drink.strDrink}">
                    </div>
                    <div class="col-md-8">
                        <h3>${drink.strDrink}</h3>
                        <p><strong>Category:</strong> ${drink.strCategory}</p>
                        <p><strong>Glass:</strong> ${drink.strGlass}</p>
                        <p><strong>Type:</strong> ${drink.strAlcoholic}</p>
                        <h5>Instructions:</h5>
                        <p>${drink.strInstructions}</p>
                    </div>
                </div>
                <div class="row mt-3">
                    <div class="col">
                        <h5>Ingredients:</h5>
                        <ul class="list-group">
                            ${ingredients}
                        </ul>
                    </div>
                </div>
            `;
  detailsModal.show();
};

// Event
const handleSearch = (e) => {
  e.preventDefault();
  const searchTerm = searchInput.value.trim();
  if (searchTerm) {
    fetchDrinks(`search.php?s=${searchTerm}`).then((drinks) => {
      displayDrinks(drinks);
    });
  }
};

const handleCardClick = (e) => {
  const target = e.target;

  const showGroupMessage = (text, type = "danger") => {
    clearTimeout(messageTimer);
    groupMessage.textContent = text;
    groupMessage.className = `mt-2 text-${type}`;
    messageTimer = setTimeout(() => {
      groupMessage.textContent = "";
    }, 3000);
  };

  if (target.classList.contains("add-to-group-btn")) {
    const drinkName = target.dataset.name;
    if (drinkGroup.length >= 7) {
      showGroupMessage(
        "You cannot add more than 7 drinks to a group!",
        "warning"
      );
      return;
    }
    if (drinkGroup.includes(drinkName)) {
      showGroupMessage(`${drinkName} is already in your group.`, "info");
      return;
    }
    drinkGroup.push(drinkName);
    updateGroupCard();
    showGroupMessage(`${drinkName} added to your group!`, "success");
  }

  if (target.classList.contains("details-btn")) {
    const drinkId = target.dataset.id;
    fetchDrinkDetailsById(drinkId).then((drinks) => {
      if (drinks && drinks.length > 0) {
        displayDrinkDetails(drinks[0]);
      }
    });
  }
};

const loadInitialDrinks = () => {
  fetchDrinks("search.php?s=s").then((drinks) => {
    if (drinks) {
      displayDrinks(drinks.slice(0, 8));
    }
  });
};

searchForm.addEventListener("submit", handleSearch);
drinksContainer.addEventListener("click", handleCardClick);

loadInitialDrinks();
updateGroupCard();
