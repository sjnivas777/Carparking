(function () {
  // ---------- Theme ----------
  const root = document.documentElement;
  const themeBtn = document.getElementById("theme-toggle");

  function setTheme(theme) {
    root.setAttribute("data-theme", theme);
    themeBtn.textContent = theme === "light" ? "🌙" : "☀️";
    themeBtn.setAttribute(
      "aria-label",
      theme === "light" ? "Switch to dark mode" : "Switch to light mode"
    );
    try {
      localStorage.setItem("sk-theme", theme);
    } catch (error) {
      console.log("Theme storage unavailable");
    }
  }

  let savedTheme = "dark";
  try {
    savedTheme = localStorage.getItem("sk-theme") || "dark";
  } catch (error) {}
  setTheme(savedTheme);

  themeBtn.addEventListener("click", function () {
    const current = root.getAttribute("data-theme");
    setTheme(current === "dark" ? "light" : "dark");
  });

  // ---------- Mobile menu ----------
  const menuBtn = document.getElementById("menu-toggle");
  const navLinks = document.getElementById("nav-links");
  menuBtn.addEventListener("click", function () {
    const open = navLinks.classList.toggle("open");
    menuBtn.setAttribute("aria-expanded", String(open));
    menuBtn.setAttribute("aria-label", open ? "Close menu" : "Open menu");
  });
  navLinks.addEventListener("click", function (e) {
    if (e.target.tagName === "A") {
      navLinks.classList.remove("open");
      menuBtn.setAttribute("aria-expanded", "false");
    }
  });

  // ---------- Parking state ----------
  const slots = [
    ["A1", "available"], ["A2", "occupied"], ["A3", "available"], ["A4", "available"],
    ["B1", "available"], ["B2", "available"], ["B3", "occupied"], ["B4", "available"],
    ["C1", "available"], ["C2", "occupied"], ["C3", "available"], ["C4", "closed"]
  ];
  let selected = null;
  const lot = document.getElementById("parking-lot");
  const slotInput = document.getElementById("selected-slot");
  const selectedMsg = document.getElementById("selected-message");

  function renderLot() {
    lot.innerHTML = "";
    const counts = { available: 0, occupied: 0, closed: 0 };
    slots.forEach(function (s) {
      const id = s[0], status = s[1];
      counts[status]++;
      const btn = document.createElement("button");
      btn.type = "button";
      btn.className = "parking-slot " + status;
      btn.textContent = id;
      btn.dataset.slot = id;
      btn.setAttribute("aria-label", id + ", " + status);
      if (status !== "available") btn.disabled = true;
      btn.setAttribute("aria-pressed", String(selected === id));
      lot.appendChild(btn);
    });
    document.getElementById("available-count").textContent = counts.available;
    document.getElementById("occupied-count").textContent = counts.occupied;
    document.getElementById("closed-count").textContent = counts.closed;
    renderGarage();
  }

  lot.addEventListener("click", function (e) {
    const btn = e.target.closest("button[data-slot]");
    if (!btn || btn.disabled) return;
    selected = selected === btn.dataset.slot ? null : btn.dataset.slot;
    slotInput.value = selected || "";
    selectedMsg.textContent = selected
      ? "Slot " + selected + " selected. Complete the form to reserve it."
      : "Select an available parking slot.";
    renderLot();
  });

  // ---------- 3D garage ----------
  const floor = document.getElementById("floor");
  const colors = ["#2EE6C5", "#8B6CFF", "#FFB547", "#FF6B8A", "#5AC8FA"];

  function renderGarage() {
    floor.innerHTML = "";
    slots.forEach(function (s, i) {
      const bay = document.createElement("div");
      bay.className = "bay " + (s[1] === "available" ? "free" : s[1] === "closed" ? "closed" : "");
      floor.appendChild(bay);
      if (s[1] === "occupied") {
        const car = document.createElement("div");
        car.className = "car";
        car.style.animationDelay = (-i * 0.4) + "s";
        const color = colors[i % colors.length];
        const LAYERS = 9;
        for (let k = 0; k < LAYERS; k++) {
          const layer = document.createElement("div");
          layer.className = "layer" + (k === LAYERS - 1 ? " top" : "");
          layer.style.transform = "translateZ(" + (k * 3) + "px)";
          layer.style.background = k === LAYERS - 1
            ? "linear-gradient(145deg," + color + ",color-mix(in srgb," + color + " 70%,#fff))"
            : "color-mix(in srgb," + color + " " + (45 + k * 4) + "%,#000)";
          car.appendChild(layer);
        }
        bay.appendChild(car);
      }
    });
  }
  renderLot();

  // Pointer parallax for the garage
  const scene = document.getElementById("scene");
  if (scene && window.matchMedia("(pointer:fine)").matches) {
    scene.addEventListener("pointermove", function (e) {
      const r = scene.getBoundingClientRect();
      const x = (e.clientX - r.left) / r.width - 0.5;
      const y = (e.clientY - r.top) / r.height - 0.5;
      scene.style.setProperty("--mx", x.toFixed(3));
      scene.style.setProperty("--my", y.toFixed(3));
    });
    scene.addEventListener("pointerleave", function () {
      scene.style.setProperty("--mx", 0);
      scene.style.setProperty("--my", 0);
    });
  }

  // Feature card tilt
  document.querySelectorAll("[data-tilt]").forEach(function (card) {
    card.addEventListener("pointermove", function (e) {
      const r = card.getBoundingClientRect();
      const x = (e.clientX - r.left) / r.width - 0.5;
      const y = (e.clientY - r.top) / r.height - 0.5;
      card.style.setProperty("--ry", (x * 10).toFixed(2) + "deg");
      card.style.setProperty("--rx", (-y * 10).toFixed(2) + "deg");
    });
    card.addEventListener("pointerleave", function () {
      card.style.setProperty("--rx", "0deg");
      card.style.setProperty("--ry", "0deg");
    });
  });

  // ---------- Booking ----------
  const form = document.getElementById("booking-form");
  const bookingMsg = document.getElementById("booking-message");
  const dateInput = document.getElementById("booking-date");

  // Local-date "YYYY-MM-DD" (toISOString() uses UTC and can show the wrong day)
  function localISODate(d) {
    const offset = d.getTimezoneOffset() * 60000;
    return new Date(d.getTime() - offset).toISOString().slice(0, 10);
  }
  dateInput.min = localISODate(new Date());

  form.addEventListener("submit", function (e) {
    e.preventDefault();
    const name = document.getElementById("customer-name").value.trim();
    const email = document.getElementById("customer-email").value.trim();
    const vehicle = document.getElementById("vehicle-number").value.trim();
    const type = document.getElementById("vehicle-type").value;
    const date = dateInput.value;
    const hours = document.getElementById("booking-hours").value;

    let problem = "";
    if (name.length < 2) problem = "Please enter your full name.";
    else if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email)) problem = "Please enter a valid email address.";
    else if (!vehicle) problem = "Please enter your vehicle number.";
    else if (!type) problem = "Please choose a vehicle type.";
    else if (!date) problem = "Please choose a booking date.";
    else if (date < dateInput.min) problem = "Please choose today or a future date.";
    else if (!hours) problem = "Please choose a duration.";
    else if (!selected) problem = "Please select an available parking slot first.";

    if (problem) {
      bookingMsg.className = "booking-message error";
      bookingMsg.textContent = problem;
      return;
    }

    const ref = "SK-" + Math.random().toString(36).slice(2, 7).toUpperCase();
    const bookedSlot = selected;
    slots.forEach(function (s) { if (s[0] === bookedSlot) s[1] = "occupied"; });
    selected = null;
    slotInput.value = "";
    selectedMsg.textContent = "Slot " + bookedSlot + " is now reserved for you.";
    bookingMsg.className = "booking-message";
    bookingMsg.textContent = "Booked slot " + bookedSlot + " for " + hours + " hour(s) on " + date + ". Reference " + ref + ".";
    form.reset();
    dateInput.min = localISODate(new Date());
    renderLot();
  });

  // ---------- Contact ----------
  const contactForm = document.getElementById("contact-form");
  contactForm.addEventListener("submit", function (e) {
    e.preventDefault();
    const status = document.getElementById("contact-status");
    if (!contactForm.checkValidity()) {
      status.style.color = "var(--danger)";
      status.textContent = "Please fill in all fields with valid details.";
      return;
    }
    status.style.color = "";
    status.textContent = "Thanks! Our team will get back to you shortly.";
    contactForm.reset();
  });

  document.getElementById("year").textContent = new Date().getFullYear();
})();