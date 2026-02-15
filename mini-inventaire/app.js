const STORAGE_KEY = "mini-inventaire-v1";

const form = document.querySelector("#form");
const input = document.querySelector("#item");
const list = document.querySelector("#list");
const live = document.querySelector("#live");
const countEl = document.querySelector("#count");

const clearDoneBtn = document.querySelector("#clearDone");
const clearAllBtn = document.querySelector("#clearAll");
const filterButtons = Array.from(document.querySelectorAll(".chip"));
const categorySelect = document.querySelector("#category");
const searchInput = document.querySelector("#search");



let items = loadItems();
let filter = "all"; // all, open, done
let searchTerm = "";


render();

form.addEventListener("submit", (e) => {
  e.preventDefault();

  const name = input.value.trim();
  const category = categorySelect.value;

  if (name.length < 2) {
    announce("Le texte est trop court. Écris au moins 2 caractères.");
    input.focus();
    return;
  }

  const newItem = {
  id: crypto.randomUUID(),
  name,
  category,
  done: false,
  createdAt: Date.now(),
};


  items.unshift(newItem);
  saveItems(items);

  input.value = "";
  render();

  announce(`Ajouté : ${name}, catégorie ${category}.`);

  input.focus();
});

filterButtons.forEach((btn) => {
  btn.addEventListener("click", () => {
    filter = btn.dataset.filter;
    filterButtons.forEach((b) => b.setAttribute("aria-pressed", String(b === btn)));
    render();
    announce(`Filtre : ${labelFilter(filter)}.`);
  });
});

searchInput.addEventListener("input", () => {
  searchTerm = searchInput.value.trim().toLowerCase();
  render();
  announce(
    searchTerm
      ? `Recherche : ${searchTerm}.`
      : "Recherche effacée."
  );
});


clearDoneBtn.addEventListener("click", () => {
  const before = items.length;
  items = items.filter((it) => !it.done);
  saveItems(items);
  render();

  const removed = before - items.length;
  announce(removed === 0 ? "Aucun élément “fait” à supprimer." : `${removed} élément(s) supprimé(s).`);
});

clearAllBtn.addEventListener("click", () => {
  if (items.length === 0) {
    announce("La liste est déjà vide.");
    return;
  }

  // petite confirmation sans popup (simple et accessible)
  const ok = confirm("Tout supprimer ? (action irréversible)");
  if (!ok) {
    announce("Suppression annulée.");
    return;
  }

  items = [];
  saveItems(items);
  render();
  announce("Tout a été supprimé.");
  input.focus();
});

function render() {
  list.innerHTML = "";

  const visible = items.filter((it) => {
  // 1) Filtre fait / à faire
  const matchDone =
    filter === "open" ? !it.done :
    filter === "done" ? it.done :
    true;

  // 2) Recherche (dans nom + catégorie)
  const text = `${it.name} ${it.category ?? ""}`.toLowerCase();
  const matchSearch = searchTerm === "" ? true : text.includes(searchTerm);

  return matchDone && matchSearch;
});


  updateCount(visible.length);

  if (visible.length === 0) {
    const li = document.createElement("li");
    li.className = "item";
    li.innerHTML = `<span class="name">Aucun élément à afficher.</span>`;
    list.appendChild(li);
    return;
  }

  for (const item of visible) {
    const li = document.createElement("li");
    li.className = "item" + (item.done ? " done" : "");
    li.dataset.id = item.id;

    const checkbox = document.createElement("input");
    checkbox.type = "checkbox";
    checkbox.className = "checkbox";
    checkbox.checked = item.done;
    checkbox.setAttribute("aria-label", `Marquer "${item.name}" comme fait`);

    checkbox.addEventListener("change", () => {
      toggleDone(item.id);
      announce(item.done ? `Non fait : ${item.name}.` : `Fait : ${item.name}.`);
    });

    const name = document.createElement("span");
    name.className = "name";
    name.textContent = `${item.name} — ${item.category}`;


    const del = document.createElement("button");
    del.type = "button";
    del.className = "icon-btn";
    del.innerHTML = "Supprimer";
    del.setAttribute("aria-label", `Supprimer "${item.name}"`);

    del.addEventListener("click", () => {
      removeItem(item.id);

      // Focus intelligent : rester proche de l’action
      const next = list.querySelector(".icon-btn") || input;
      next.focus();

      announce(`Supprimé : ${item.name}.`);
    });

    li.appendChild(checkbox);
    li.appendChild(name);
    li.appendChild(del);

    list.appendChild(li);
  }
}

function toggleDone(id) {
  items = items.map((it) => (it.id === id ? { ...it, done: !it.done } : it));
  saveItems(items);
  render();
}

function removeItem(id) {
  items = items.filter((it) => it.id !== id);
  saveItems(items);
  render();
}

function updateCount(visibleCount) {
  const total = items.length;
  const done = items.filter((it) => it.done).length;

  // Exemple d’affichage : "Affichés : 2 — Fait : 1 / Total : 5"
  const txt =
    `Affichés : ${visibleCount} — ` +
    `Fait : ${done} / Total : ${total}`;

  countEl.textContent = txt;
}


function announce(message) {
  // petit reset pour forcer la relecture par certains lecteurs d’écran
  live.textContent = "";
  window.setTimeout(() => {
    live.textContent = message;
  }, 10);
}

function saveItems(data) {
  localStorage.setItem(STORAGE_KEY, JSON.stringify(data));
}

function loadItems() {
  try {
    const raw = localStorage.getItem(STORAGE_KEY);
    if (!raw) return [];
    const parsed = JSON.parse(raw);
    if (!Array.isArray(parsed)) return [];
    return parsed;
  } catch {
    return [];
  }
}

function labelFilter(f) {
  if (f === "open") return "À faire";
  if (f === "done") return "Fait";
  return "Tout";
}
