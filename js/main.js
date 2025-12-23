// Global Variables
const API_URL = 'https://www.themealdb.com/api/json/v1/1/';
let currentSection = 'meals';

// DOM Elements
const sideNav = document.getElementById('sideNav');
const navTab = document.getElementById('navTab');
const navLinks = document.querySelectorAll('.nav-links a');
const sections = document.querySelectorAll('.section-content');
const loadingSpinner = document.getElementById('loadingSpinner');

// Initialize
document.addEventListener('DOMContentLoaded', () => {
  loadHomeMeals();
  setupEventListeners();
});

// Setup Event Listeners
function setupEventListeners() {
  // Toggle Side Nav
  navTab.addEventListener('click', toggleSideNav);

  // Nav Links
  navLinks.forEach((link) => {
    link.addEventListener('click', (e) => {
      e.preventDefault();
      const section = e.target.getAttribute('data-section');
      handleNavClick(section);
      closeSideNav();
    });
  });

  // Search Inputs
  document
    .getElementById('searchByName')
    .addEventListener('input', (e) => searchByName(e.target.value));
  document
    .getElementById('searchByLetter')
    .addEventListener('input', (e) => searchByLetter(e.target.value));

  // Contact Form
  setupContactForm();
}

// Toggle Side Nav
function toggleSideNav() {
  sideNav.classList.toggle('open');
}

function closeSideNav() {
  sideNav.classList.remove('open');
}

// Show/Hide Sections
function showSection(sectionId) {
  sections.forEach((section) => {
    section.classList.remove('active');
  });
  document.getElementById(sectionId).classList.add('active');
}

// Show/Hide Loading
function showLoading() {
  loadingSpinner.classList.add('show');
}

function hideLoading() {
  loadingSpinner.classList.remove('show');
}

// Handle Navigation Clicks
function handleNavClick(section) {
  currentSection = section;
  switch (section) {
    case 'search':
      showSection('searchSection');
      document.getElementById('searchResults').innerHTML = '';
      document.getElementById('searchByName').value = '';
      document.getElementById('searchByLetter').value = '';
      break;
    case 'categories':
      showSection('categoriesSection');
      loadCategories();
      break;
    case 'area':
      showSection('areaSection');
      loadAreas();
      break;
    case 'ingredients':
      showSection('ingredientsSection');
      loadIngredients();
      break;
    case 'contact':
      showSection('contactSection');
      break;
  }
}

// API Calls
async function fetchData(endpoint) {
  try {
    showLoading();
    const response = await fetch(API_URL + endpoint);
    const data = await response.json();
    hideLoading();
    return data;
  } catch (error) {
    console.error('Error fetching data:', error);
    hideLoading();
    return null;
  }
}

// Load Home Meals
async function loadHomeMeals() {
  const data = await fetchData('search.php?s=');
  if (data && data.meals) {
    displayMeals(data.meals.slice(0, 20), 'mealsResults');
  }
}

// Search By Name
async function searchByName(name) {
  if (name.trim() === '') {
    document.getElementById('searchResults').innerHTML = '';
    return;
  }
  const data = await fetchData(`search.php?s=${name}`);
  if (data && data.meals) {
    displayMeals(data.meals.slice(0, 20), 'searchResults');
  } else {
    document.getElementById('searchResults').innerHTML =
      '<div class="col-12 text-center"><h3>No meals found</h3></div>';
  }
}

// Search By Letter
async function searchByLetter(letter) {
  if (letter.trim() === '') {
    document.getElementById('searchResults').innerHTML = '';
    return;
  }
  const data = await fetchData(`search.php?f=${letter}`);
  if (data && data.meals) {
    displayMeals(data.meals.slice(0, 20), 'searchResults');
  } else {
    document.getElementById('searchResults').innerHTML =
      '<div class="col-12 text-center"><h3>No meals found</h3></div>';
  }
}

// Load Categories
async function loadCategories() {
  const data = await fetchData('categories.php');
  if (data && data.categories) {
    displayCategories(data.categories);
  }
}

// Load Areas
async function loadAreas() {
  const data = await fetchData('list.php?a=list');
  if (data && data.meals) {
    displayAreas(data.meals);
  }
}

// Load Ingredients
async function loadIngredients() {
  const data = await fetchData('list.php?i=list');
  if (data && data.meals) {
    displayIngredients(data.meals.slice(0, 20));
  }
}

// Load Meals By Category
async function loadMealsByCategory(category) {
  const data = await fetchData(`filter.php?c=${category}`);
  if (data && data.meals) {
    displayMeals(data.meals.slice(0, 20), 'mealsResults');
    showSection('mealsSection');
  }
}

// Load Meals By Area
async function loadMealsByArea(area) {
  const data = await fetchData(`filter.php?a=${area}`);
  if (data && data.meals) {
    displayMeals(data.meals.slice(0, 20), 'mealsResults');
    showSection('mealsSection');
  }
}

// Load Meals By Ingredient
async function loadMealsByIngredient(ingredient) {
  const data = await fetchData(`filter.php?i=${ingredient}`);
  if (data && data.meals) {
    displayMeals(data.meals.slice(0, 20), 'mealsResults');
    showSection('mealsSection');
  }
}

// Load Meal Details
async function loadMealDetails(mealId) {
  const data = await fetchData(`lookup.php?i=${mealId}`);
  if (data && data.meals) {
    displayMealDetails(data.meals[0]);
    showSection('mealDetailsSection');
  }
}

// Display Functions
function displayMeals(meals, containerId) {
  const container = document.getElementById(containerId);
  let html = '';

  meals.forEach((meal) => {
    html += `
      <div class="col-md-3">
        <div class="meal-card" onclick="loadMealDetails('${meal.idMeal}')">
          <img src="${meal.strMealThumb}" alt="${meal.strMeal}">
          <div class="meal-overlay">
            <h3>${meal.strMeal}</h3>
          </div>
        </div>
      </div>
    `;
  });

  container.innerHTML = html;
}

function displayCategories(categories) {
  const container = document.getElementById('categoriesResults');
  let html = '';

  categories.forEach((category) => {
    const description = category.strCategoryDescription
      ? category.strCategoryDescription.substring(0, 100) + '...'
      : '';
    html += `
      <div class="col-md-3">
        <div class="category-card" onclick="loadMealsByCategory('${category.strCategory}')">
          <img src="${category.strCategoryThumb}" alt="${category.strCategory}">
          <h3>${category.strCategory}</h3>
          <p>${description}</p>
        </div>
      </div>
    `;
  });

  container.innerHTML = html;
}

function displayAreas(areas) {
  const container = document.getElementById('areaResults');
  let html = '';

  areas.forEach((area) => {
    html += `
      <div class="col-md-3">
        <div class="area-card" onclick="loadMealsByArea('${area.strArea}')">
          <i class="fas fa-globe"></i>
          <h3>${area.strArea}</h3>
        </div>
      </div>
    `;
  });

  container.innerHTML = html;
}

function displayIngredients(ingredients) {
  const container = document.getElementById('ingredientsResults');
  let html = '';

  ingredients.forEach((ingredient) => {
    const description = ingredient.strDescription
      ? ingredient.strDescription.substring(0, 100) + '...'
      : '';
    html += `
      <div class="col-md-3">
        <div class="ingredient-card" onclick="loadMealsByIngredient('${ingredient.strIngredient}')">
          <img src="https://www.themealdb.com/images/ingredients/${ingredient.strIngredient}-Small.png" alt="${ingredient.strIngredient}">
          <h3>${ingredient.strIngredient}</h3>
          <p>${description}</p>
        </div>
      </div>
    `;
  });

  container.innerHTML = html;
}

function displayMealDetails(meal) {
  const container = document.getElementById('mealDetails');

  // Get Recipes
  let recipes = '';
  for (let i = 1; i <= 20; i++) {
    if (meal[`strIngredient${i}`]) {
      recipes += `<span class="recipe-item">${meal[`strMeasure${i}`]} ${
        meal[`strIngredient${i}`]
      }</span>`;
    }
  }

  // Get Tags
  let tags = '';
  if (meal.strTags) {
    const tagArray = meal.strTags.split(',');
    tagArray.forEach((tag) => {
      tags += `<span class="tag-item">${tag}</span>`;
    });
  }

  const html = `
    <div class="row g-4">
      <div class="col-md-4">
        <div class="meal-details-image">
          <img src="${meal.strMealThumb}" alt="${meal.strMeal}" class="w-100">
        </div>
        <h2 class="mt-3">${meal.strMeal}</h2>
      </div>
      <div class="col-md-8">
        <h3>Instructions</h3>
        <p>${meal.strInstructions}</p>
        
        <h3>Area : <span>${meal.strArea}</span></h3>
        <h3>Category : <span>${meal.strCategory}</span></h3>

        <h3>Recipes :</h3>
        <div class="recipes-list">
          ${recipes}
        </div>

        ${tags ? `<h3>Tags :</h3><div class="tags-list">${tags}</div>` : ''}

        <div class="meal-links">
          ${
            meal.strSource
              ? `<a href="${meal.strSource}" target="_blank" class="btn-source">Source</a>`
              : ''
          }
          ${
            meal.strYoutube
              ? `<a href="${meal.strYoutube}" target="_blank" class="btn-youtube">Youtube</a>`
              : ''
          }
        </div>
      </div>
    </div>
  `;

  container.innerHTML = html;
}

// Contact Form Validation
function setupContactForm() {
  const nameInput = document.getElementById('nameInput');
  const emailInput = document.getElementById('emailInput');
  const phoneInput = document.getElementById('phoneInput');
  const ageInput = document.getElementById('ageInput');
  const passwordInput = document.getElementById('passwordInput');
  const repasswordInput = document.getElementById('repasswordInput');
  const submitBtn = document.getElementById('submitBtn');

  // Regex Patterns
  const nameRegex = /^[a-zA-Z\s]+$/;
  const emailRegex = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
  const phoneRegex = /^[\d\s\-\+\(\)]+$/;
  const ageRegex = /^[1-9][0-9]?$|^100$/;
  const passwordRegex = /^(?=.*[A-Za-z])(?=.*\d)[A-Za-z\d]{8,}$/;

  let validations = {
    name: false,
    email: false,
    phone: false,
    age: false,
    password: false,
    repassword: false,
  };

  // Name Validation
  nameInput.addEventListener('input', () => {
    if (nameRegex.test(nameInput.value)) {
      nameInput.classList.remove('is-invalid');
      nameInput.classList.add('is-valid');
      document.getElementById('nameAlert').classList.add('d-none');
      validations.name = true;
    } else {
      nameInput.classList.remove('is-valid');
      nameInput.classList.add('is-invalid');
      document.getElementById('nameAlert').classList.remove('d-none');
      validations.name = false;
    }
    checkFormValidity();
  });

  // Email Validation
  emailInput.addEventListener('input', () => {
    if (emailRegex.test(emailInput.value)) {
      emailInput.classList.remove('is-invalid');
      emailInput.classList.add('is-valid');
      document.getElementById('emailAlert').classList.add('d-none');
      validations.email = true;
    } else {
      emailInput.classList.remove('is-valid');
      emailInput.classList.add('is-invalid');
      document.getElementById('emailAlert').classList.remove('d-none');
      validations.email = false;
    }
    checkFormValidity();
  });

  // Phone Validation
  phoneInput.addEventListener('input', () => {
    if (phoneRegex.test(phoneInput.value) && phoneInput.value.length >= 10) {
      phoneInput.classList.remove('is-invalid');
      phoneInput.classList.add('is-valid');
      document.getElementById('phoneAlert').classList.add('d-none');
      validations.phone = true;
    } else {
      phoneInput.classList.remove('is-valid');
      phoneInput.classList.add('is-invalid');
      document.getElementById('phoneAlert').classList.remove('d-none');
      validations.phone = false;
    }
    checkFormValidity();
  });

  // Age Validation
  ageInput.addEventListener('input', () => {
    if (ageRegex.test(ageInput.value)) {
      ageInput.classList.remove('is-invalid');
      ageInput.classList.add('is-valid');
      document.getElementById('ageAlert').classList.add('d-none');
      validations.age = true;
    } else {
      ageInput.classList.remove('is-valid');
      ageInput.classList.add('is-invalid');
      document.getElementById('ageAlert').classList.remove('d-none');
      validations.age = false;
    }
    checkFormValidity();
  });

  // Password Validation
  passwordInput.addEventListener('input', () => {
    if (passwordRegex.test(passwordInput.value)) {
      passwordInput.classList.remove('is-invalid');
      passwordInput.classList.add('is-valid');
      document.getElementById('passwordAlert').classList.add('d-none');
      validations.password = true;
    } else {
      passwordInput.classList.remove('is-valid');
      passwordInput.classList.add('is-invalid');
      document.getElementById('passwordAlert').classList.remove('d-none');
      validations.password = false;
    }
    checkRepassword();
    checkFormValidity();
  });

  // Repassword Validation
  repasswordInput.addEventListener('input', () => {
    checkRepassword();
    checkFormValidity();
  });

  function checkRepassword() {
    if (
      repasswordInput.value === passwordInput.value &&
      repasswordInput.value !== ''
    ) {
      repasswordInput.classList.remove('is-invalid');
      repasswordInput.classList.add('is-valid');
      document.getElementById('repasswordAlert').classList.add('d-none');
      validations.repassword = true;
    } else {
      repasswordInput.classList.remove('is-valid');
      repasswordInput.classList.add('is-invalid');
      document.getElementById('repasswordAlert').classList.remove('d-none');
      validations.repassword = false;
    }
  }

  function checkFormValidity() {
    const allValid = Object.values(validations).every((v) => v === true);
    submitBtn.disabled = !allValid;
  }

  // Form Submit
  document.getElementById('contactForm').addEventListener('submit', (e) => {
    e.preventDefault();
    alert('Form submitted successfully!');
  });
}