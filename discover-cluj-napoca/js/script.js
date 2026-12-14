"use strict";
const attractions = [
  {id: "michael", image: "media/images/michael.jpg", name: "St. Michael's Church", category: "Landmark", area: "Union Square", icon: "⛪", description: "A beautiful Gothic church in the historic centre of Cluj-Napoca.", details: "Admire the Gothic architecture and explore Piața Unirii, the lively square surrounding the church."},
  {id: "park", image: "media/images/park.jpg", name: "Central Park Simion Bărnuțiu", category: "Park", area: "City Centre", icon: "🌳", description: "A peaceful park with paths, trees and a lake near the city centre.", details: "Enjoy a relaxing walk, admire the lake and take a break from the busy streets."},
  {id: "cetatuia", image: "media/images/cetatuia.jpg", name: "Cetățuia Hill", category: "Viewpoint", area: "Gruia", icon: "🌇", description: "A hilltop viewpoint overlooking the city and its rooftops.", details: "Walk uphill for sweeping views of Cluj-Napoca, especially around sunset. Wear comfortable shoes."},
  {id: "botanical", image: "media/images/botanical.jpg", name: "Alexandru Borza Botanical Garden", category: "Park", area: "Republicii Street", icon: "🌺", description: "A botanical garden featuring diverse plants and landscaped areas.", details: "Discover themed gardens and plant collections. Check current opening times before your visit."},
  {id: "history", image: "media/images/history.jpg", name: "National Museum of Transylvanian History", category: "Museum", area: "City Centre", icon: "🏛️", description: "Explore the region's past through historical and archaeological collections.", details: "Learn about Transylvania's history and cultural heritage. Exhibitions and access may change."},
  {id: "banffy", image: "media/images/banffy.jpg", name: "Bánffy Palace", category: "Culture", area: "Union Square", icon: "🎨", description: "An elegant Baroque palace housing the city's art museum.", details: "Discover an important historic building in Union Square and its collections of Romanian and European art."}
];
const menuButton = document.querySelector(".menu-toggle");
const navigation = document.querySelector("#main-navigation");
if (menuButton && navigation) {
  menuButton.addEventListener("click", () => {
    const open = navigation.classList.toggle("open");
    menuButton.setAttribute("aria-expanded", String(open));
  });
}
const yearElement = document.querySelector("#year");
if (yearElement) yearElement.textContent = new Date().getFullYear();
const storageKey = "cluj-favourites";
function getFavourites() {
  try {
    const saved = JSON.parse(localStorage.getItem(storageKey) || "[]");
    return Array.isArray(saved) ? saved.filter(id => attractions.some(place => place.id === id)) : [];
  } catch (error) { return []; }
}
function saveFavourites(ids) {
  try { localStorage.setItem(storageKey, JSON.stringify(ids)); }
  catch (error) { console.warn("Favourites could not be saved in this browser."); }
  updateCounter();
}
function updateCounter() {
  const total = getFavourites().length;
  document.querySelectorAll(".favourites-count").forEach(element => element.textContent = total);
  const savedTotal = document.querySelector("#saved-total");
  if (savedTotal) savedTotal.textContent = total;
}
function toggleFavourite(id) {
  const saved = getFavourites();
  const next = saved.includes(id) ? saved.filter(item => item !== id) : [...saved, id];
  saveFavourites(next);
  renderAttractions();
  renderFavourites();
}
function makeCard(place) {
  const saved = getFavourites().includes(place.id);
  const card = document.createElement("article");
  card.className = "card";
  const visual = document.createElement("img");
  visual.className = "card-image";
  visual.src = place.image;
  visual.onerror = function () { this.onerror = null; this.src = "media/images/" + place.id + ".svg"; };
  visual.alt = "Illustration of " + place.name + " in Cluj-Napoca";
  visual.loading = "lazy";
  visual.width = 900;
  visual.height = 600;
  visual.addEventListener("error", () => {
    visual.replaceWith(Object.assign(document.createElement("div"), {
      className: "card-placeholder", textContent: place.icon
    }));
  }, {once: true});
  const body = document.createElement("div");
  body.className = "card-body";
  const category = document.createElement("span");
  category.className = "category";
  category.textContent = place.category;
  const heading = document.createElement("h2");
  heading.className = "card-title";
  heading.textContent = place.name;
  const area = document.createElement("p");
  area.className = "area";
  area.textContent = "📍 " + place.area;
  const description = document.createElement("p");
  description.textContent = place.description;
  const actions = document.createElement("div");
  actions.className = "card-actions";
  const detailsButton = document.createElement("button");
  detailsButton.type = "button";
  detailsButton.className = "button button-outline";
  detailsButton.textContent = "View details";
  const details = document.createElement("p");
  details.className = "details";
  details.hidden = true;
  const detailsId = "details-" + place.id;
  details.id = detailsId;
  details.textContent = place.details;
  const gallery = document.createElement("div");
  gallery.className = "attraction-gallery";
  gallery.setAttribute("role", "group");
  gallery.setAttribute("aria-label", "Photo slideshow for " + place.name);
  const galleryImage = document.createElement("img");
  galleryImage.className = "gallery-image";
  galleryImage.loading = "lazy";
  galleryImage.width = 900;
  galleryImage.height = 600;
  const candidates = [
    "media/images/" + place.id + ".jpg",
    "media/images/" + place.id + "-2.jpg",
    "media/images/" + place.id + "-3.jpg"
  ];
  const fallback = "media/images/" + place.id + ".svg";
  let availablePhotos = [fallback];
  let photoIndex = 0;
  const galleryStatus = document.createElement("span");
  galleryStatus.className = "gallery-status";
  galleryStatus.setAttribute("aria-live", "polite");
  function showPhoto() {
    const path = availablePhotos[photoIndex];
    galleryImage.src = path;
    galleryImage.alt = (path.endsWith(".svg") ? "Illustration of " : "Photograph of ") + place.name;
    galleryStatus.textContent = "Image " + (photoIndex + 1) + " of " + availablePhotos.length;
    previousButton.disabled = availablePhotos.length < 2;
    nextButton.disabled = availablePhotos.length < 2;
  }
  const previousButton = document.createElement("button");
  previousButton.type = "button";
  previousButton.className = "gallery-arrow";
  previousButton.textContent = "← Previous";
  previousButton.setAttribute("aria-label", "Previous photo of " + place.name);
  const nextButton = document.createElement("button");
  nextButton.type = "button";
  nextButton.className = "gallery-arrow";
  nextButton.textContent = "Next →";
  nextButton.setAttribute("aria-label", "Next photo of " + place.name);
  previousButton.addEventListener("click", () => {
    photoIndex = (photoIndex - 1 + availablePhotos.length) % availablePhotos.length;
    showPhoto();
  });
  nextButton.addEventListener("click", () => {
    photoIndex = (photoIndex + 1) % availablePhotos.length;
    showPhoto();
  });
  const galleryControls = document.createElement("div");
  galleryControls.className = "gallery-controls";
  galleryControls.append(previousButton, galleryStatus, nextButton);
  gallery.append(galleryImage, galleryControls);
  showPhoto();


  const reduceMotion = window.matchMedia("(prefers-reduced-motion: reduce)");
  let hoverTimer = null;
  let hoverIndex = 0;
  function stopHover() {
    if (hoverTimer !== null) window.clearInterval(hoverTimer);
    hoverTimer = null;
    hoverIndex = 0;
    visual.src = availablePhotos[0];
    visual.alt = (availablePhotos[0].endsWith(".svg") ? "Illustration of " : "Photograph of ") + place.name;
  }
  function startHover() {
    if (reduceMotion.matches || availablePhotos.length < 2 || hoverTimer !== null) return;
    hoverIndex = 1;
    visual.src = availablePhotos[hoverIndex];
    hoverTimer = window.setInterval(() => {
      hoverIndex = (hoverIndex + 1) % availablePhotos.length;
      visual.src = availablePhotos[hoverIndex];
    }, 2000);
  }
  visual.addEventListener("mouseenter", startHover);
  visual.addEventListener("mouseleave", stopHover);
  // Clean up intervals if cards are removed by search/filter/favourite updates.
  const observer = new MutationObserver(() => {
    if (!card.isConnected) { stopHover(); observer.disconnect(); }
  });
  observer.observe(document.querySelector("#attractions-list") || document.querySelector("#favourites-list") || document.body, {childList: true});

  Promise.all(candidates.map(path => new Promise(resolve => {
    const probe = new Image();
    probe.onload = () => resolve(path);
    probe.onerror = () => resolve(null);
    probe.src = path;
  }))).then(results => {
    const valid = results.filter(Boolean);
    availablePhotos = valid.length ? valid : [fallback];
    photoIndex = 0;
    showPhoto();
    stopHover();
  });
  details.append(gallery);
  detailsButton.setAttribute("aria-controls", detailsId);
  detailsButton.setAttribute("aria-expanded", "false");
  detailsButton.addEventListener("click", () => {
    details.hidden = !details.hidden;
    detailsButton.textContent = details.hidden ? "View details" : "Hide details";
    detailsButton.setAttribute("aria-expanded", String(!details.hidden));
  });
  const favouriteButton = document.createElement("button");
  favouriteButton.type = "button";
  favouriteButton.className = "button button-primary";
  favouriteButton.textContent = saved ? "Remove favourite" : "Add to favourites";
  favouriteButton.setAttribute("aria-label", (saved ? "Remove " : "Add ") + place.name + (saved ? " from favourites" : " to favourites"));
  favouriteButton.addEventListener("click", () => toggleFavourite(place.id));
  actions.append(detailsButton, favouriteButton);
  body.append(category, heading, area, description, actions, details);
  card.append(visual, body);
  return card;
}
function renderAttractions() {
  const list = document.querySelector("#attractions-list");
  if (!list) return;
  const query = (document.querySelector("#search")?.value || "").trim().toLowerCase();
  const category = document.querySelector("#category-filter")?.value || "all";
  const matches = attractions.filter(place =>
    (category === "all" || place.category === category) &&
    [place.name, place.description, place.area, place.category, place.details].join(" ").toLowerCase().includes(query)
  );
  list.replaceChildren(...matches.map(makeCard));
  const count = document.querySelector("#results-count");
  if (count) count.textContent = matches.length + (matches.length === 1 ? " attraction found" : " attractions found");
}
function renderFavourites() {
  const list = document.querySelector("#favourites-list");
  if (!list) return;
  const saved = getFavourites();
  list.replaceChildren(...attractions.filter(place => saved.includes(place.id)).map(makeCard));
  const empty = document.querySelector("#empty-favourites");
  if (empty) empty.hidden = saved.length !== 0;
}
document.querySelector("#search")?.addEventListener("input", renderAttractions);
document.querySelector("#category-filter")?.addEventListener("change", renderAttractions);
updateCounter();
renderAttractions();
renderFavourites();

const contactForm = document.querySelector("#contact-form");
if (contactForm) {
  const fields = [
    {id: "contact-name", error: "name-error", check: value => value.length >= 2, message: "Please enter at least 2 characters for your name."},
    {id: "contact-email", error: "email-error", check: value => /^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(value), message: "Please enter a valid email address."},
    {id: "contact-topic", error: "topic-error", check: value => value !== "", message: "Please choose an enquiry topic."},
    {id: "contact-message", error: "message-error", check: value => value.length >= 10, message: "Please enter a message of at least 10 characters."}
  ];
  function validateField(field) {
    const input = document.getElementById(field.id);
    const error = document.getElementById(field.error);
    const valid = field.check(input.value.trim());
    input.setAttribute("aria-invalid", String(!valid));
    error.textContent = valid ? "" : field.message;
    return valid;
  }
  fields.forEach(field => {
    const input = document.getElementById(field.id);
    input.addEventListener("blur", () => validateField(field));
    input.addEventListener("input", () => {
      if (input.getAttribute("aria-invalid") === "true") validateField(field);
    });
  });
  contactForm.addEventListener("submit", event => {
    event.preventDefault();
    const results = fields.map(validateField);
    const status = document.getElementById("form-status");
    if (results.every(Boolean)) {
      status.className = "success";
      status.textContent = "Your form is valid! This is a demonstration, so your enquiry has not been sent.";
      contactForm.reset();
      fields.forEach(field => document.getElementById(field.id).removeAttribute("aria-invalid"));
    } else {
      status.className = "error";
      status.textContent = "Please correct the highlighted fields and try again.";
      document.getElementById(fields[results.indexOf(false)].id).focus();
    }
  });
}
