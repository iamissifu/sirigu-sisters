const WA = "233597250075";
const EMAIL = "sirugu.sisters@gmail.com";

const navToggle = document.querySelector(".nav-toggle");
const nav = document.querySelector(".site-nav");
if (navToggle && nav) {
  navToggle.addEventListener("click", () => {
    const open = nav.classList.toggle("open");
    navToggle.setAttribute("aria-expanded", open ? "true" : "false");
    navToggle.textContent = open ? "Close" : "Menu";
  });
}

const year = document.querySelector("[data-year]");
if (year) year.textContent = String(new Date().getFullYear());

const filters = document.querySelectorAll("[data-filter]");
filters.forEach((button) => {
  button.addEventListener("click", () => {
    const group = button.parentElement;
    group.querySelectorAll("[data-filter]").forEach((item) => {
      item.setAttribute("aria-pressed", item === button ? "true" : "false");
    });
    const value = button.dataset.filter;
    document.querySelectorAll("[data-cat]").forEach((card) => {
      const show = value === "all" || card.dataset.cat === value;
      card.hidden = !show;
    });
  });
});

const lightbox = document.querySelector(".lightbox");
if (lightbox) {
  const shot = lightbox.querySelector("img");
  const caption = lightbox.querySelector("figcaption");
  const close = () => lightbox.setAttribute("hidden", "");
  lightbox.querySelector(".close").addEventListener("click", close);
  lightbox.addEventListener("click", (event) => {
    if (event.target === lightbox) close();
  });
  document.addEventListener("keydown", (event) => {
    if (event.key === "Escape") close();
  });
  document.querySelectorAll(".shot, .product .zoom").forEach((figure) => {
    figure.addEventListener("click", () => {
      const image = figure.querySelector("img");
      shot.src = image.src;
      shot.alt = image.alt;
      const card = figure.closest("[data-name], .shot");
      const text = card ? card.querySelector("figcaption, [data-caption]") : null;
      caption.textContent = text ? text.textContent : image.alt;
      lightbox.removeAttribute("hidden");
    });
  });
}

const trayKey = "sirigu-request";
const readTray = () => {
  try {
    return JSON.parse(localStorage.getItem(trayKey)) || [];
  } catch {
    return [];
  }
};
const writeTray = (items) => localStorage.setItem(trayKey, JSON.stringify(items));

function waLink(text) {
  return `https://wa.me/${WA}?text=${encodeURIComponent(text)}`;
}
function mailLink(subject, body) {
  return `mailto:${EMAIL}?subject=${encodeURIComponent(subject)}&body=${encodeURIComponent(body)}`;
}

function paintTray() {
  const tray = document.querySelector("#tray");
  if (!tray) return;
  const items = readTray();
  tray.hidden = items.length === 0;
  const list = tray.querySelector("ul");
  list.innerHTML = "";
  items.forEach((name, index) => {
    const li = document.createElement("li");
    li.textContent = name + " ";
    const remove = document.createElement("button");
    remove.className = "linkish";
    remove.type = "button";
    remove.textContent = "remove";
    remove.addEventListener("click", () => {
      const next = readTray();
      next.splice(index, 1);
      writeTray(next);
      paintTray();
    });
    li.append(remove);
    list.append(li);
  });
  const count = tray.querySelector("[data-count]");
  count.textContent = items.length === 1 ? "1 piece in your request" : `${items.length} pieces in your request`;
  const message = requestMessage(items, {});
  tray.querySelector("[data-send]").href = waLink(message);
}

function requestMessage(items, fields) {
  const lines = ["Hello Sirigu Sisters,", "", "I would like to order or request:"];
  if (items.length) items.forEach((item) => lines.push(`• ${item}`));
  else lines.push("• A piece from your shop (please advise what is ready)");
  if (fields.service) lines.push(`Service: ${fields.service}`);
  if (fields.name) lines.push(`Name: ${fields.name}`);
  if (fields.phone) lines.push(`Phone: ${fields.phone}`);
  if (fields.note) lines.push("", fields.note);
  lines.push("", "Please tell me the price, colours available, and how to pay and collect or ship.");
  return lines.join("\n");
}

document.querySelectorAll("[data-add]").forEach((button) => {
  button.addEventListener("click", () => {
    const card = button.closest("[data-name]");
    const name = card.dataset.name;
    const items = readTray();
    items.push(name);
    writeTray(items);
    paintTray();
    button.textContent = "Added";
    setTimeout(() => { button.textContent = "Add to request"; }, 1200);
  });
});

document.querySelectorAll("[data-wa]").forEach((link) => {
  const card = link.closest("[data-name]");
  const text = `Hello Sirigu Sisters, I would like to order: ${card.dataset.name}. Please share the price and how to pay.`;
  link.href = waLink(text);
  link.target = "_blank";
  link.rel = "noopener";
});

const form = document.querySelector("#request-form");
if (form) {
  const refreshFormLinks = () => {
    const data = Object.fromEntries(new FormData(form).entries());
    const items = readTray();
    const body = requestMessage(items, data);
    form.querySelector("[data-form-wa]").href = waLink(body);
    form.querySelector("[data-form-mail]").href = mailLink("Order request for Sirigu Sisters", body);
  };
  form.addEventListener("input", refreshFormLinks);
  form.addEventListener("submit", (event) => {
    event.preventDefault();
    refreshFormLinks();
    window.open(form.querySelector("[data-form-wa]").href, "_blank", "noopener");
  });
  refreshFormLinks();
}

document.querySelector("[data-clear]")?.addEventListener("click", () => {
  writeTray([]);
  paintTray();
});

paintTray();
