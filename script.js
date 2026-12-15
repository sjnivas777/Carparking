
(function () {
  "use strict";

  // ==========================================
  // SK PARKING - JAVASCRIPT
  // ==========================================

  const root = document.documentElement;

  // ---------- THEME TOGGLE ----------

  const themeBtn = document.getElementById("theme-toggle");

  function setTheme(theme) {
    const selectedTheme = theme === "light" ? "light" : "dark";

    root.dataset.theme = selectedTheme;

    if (themeBtn) {
      themeBtn.textContent = selectedTheme === "dark" ? "☀️" : "🌙";

      themeBtn.setAttribute(
        "aria-label",
        selectedTheme === "dark"
          ? "Switch to light mode"
          : "Switch to dark mode"
      );
    }

    try {
      localStorage.setItem("sk-theme", selectedTheme);
    } catch (error) {
      console.warn("Theme storage unavailable");
    }
  }

  let savedTheme = "dark";

  try {
    const storedTheme = localStorage.getItem("sk-theme");

    if (storedTheme === "light" || storedTheme === "dark") {
      savedTheme = storedTheme;
    }
  } catch (error) {
    console.warn("Unable to load theme");
  }

  setTheme(savedTheme);

  if (themeBtn) {
    themeBtn.addEventListener("click", function () {
      const currentTheme = root.dataset.theme;

      setTheme(currentTheme === "dark" ? "light" : "dark");
    });
  }


  // ---------- MOBILE MENU ----------

  const menuBtn = document.getElementById("menu-toggle");
  const navLinks = document.getElementById("nav-links");

  if (menuBtn && navLinks) {
    menuBtn.addEventListener("click", function () {
      const isOpen = navLinks.classList.toggle("open");

      menuBtn.setAttribute("aria-expanded", String(isOpen));

      menuBtn.setAttribute(
        "aria-label",
        isOpen ? "Close menu" : "Open menu"
      );
    });

    navLinks.addEventListener("click", function (event) {
      if (event.target.closest("a")) {
        navLinks.classList.remove("open");
        menuBtn.setAttribute("aria-expanded", "false");
        menuBtn.setAttribute("aria-label", "Open menu");
      }
    });
  }


  // ---------- PARKING DATA ----------

  const slots = [
    ["A1", "available"],
    ["A2", "occupied"],
    ["A3", "available"],
    ["A4", "available"],

    ["B1", "available"],
    ["B2", "available"],
    ["B3", "occupied"],
    ["B4", "available"],

    ["C1", "available"],
    ["C2", "occupied"],
    ["C3", "available"],
    ["C4", "closed"]
  ];

  let selected = null;

  const lot = document.getElementById("parking-lot");
  const slotInput = document.getElementById("selected-slot");
  const selectedMsg = document.getElementById("selected-message");


  // ---------- 3D GARAGE ----------

  const floor = document.getElementById("floor");

  const colors = [
    "#2EE6C5",
    "#8B6CFF",
    "#FFB547",
    "#FF6B8A",
    "#5AC8FA"
  ];

  function renderGarage() {
    if (!floor) return;

    floor.innerHTML = "";

    slots.forEach(function (slot, index) {
      const bay = document.createElement("div");

      bay.className =
        "bay " +
        (
          slot[1] === "available"
            ? "free"
            : slot[1] === "closed"
              ? "closed"
              : ""
        );

      floor.appendChild(bay);

      if (slot[1] === "occupied") {
        const car = document.createElement("div");

        car.className = "car";

        car.style.animationDelay = (-index * 0.4) + "s";

        const color = colors[index % colors.length];

        const layers = 9;

        for (let k = 0; k < layers; k++) {
          const layer = document.createElement("div");

          layer.className =
            "layer" + (k === layers - 1 ? " top" : "");

          layer.style.transform =
            "translateZ(" + (k * 3) + "px)";

          layer.style.background =
            k === layers - 1
              ? "linear-gradient(145deg," + color + ",#ffffff)"
              : "color-mix(in srgb," + color + " " + (45 + k * 4) + "%,#000)";

          car.appendChild(layer);
        }

        bay.appendChild(car);
      }
    });
  }


  // ---------- PARKING SLOT RENDER ----------

  function renderLot() {
    if (!lot) return;

    lot.innerHTML = "";

    const counts = {
      available: 0,
      occupied: 0,
      closed: 0
    };

    slots.forEach(function (slot) {
      const id = slot[0];
      const status = slot[1];

      counts[status]++;

      const btn = document.createElement("button");

      btn.type = "button";
      btn.className = "parking-slot " + status;
      btn.textContent = id;
      btn.dataset.slot = id;

      btn.setAttribute(
        "aria-label",
        id + ", " + status
      );

      btn.setAttribute(
        "aria-pressed",
        String(selected === id)
      );

      if (status !== "available") {
        btn.disabled = true;
      }

      lot.appendChild(btn);
    });

    const availableCount = document.getElementById("available-count");
    const occupiedCount = document.getElementById("occupied-count");
    const closedCount = document.getElementById("closed-count");

    if (availableCount) {
      availableCount.textContent = counts.available;
    }

    if (occupiedCount) {
      occupiedCount.textContent = counts.occupied;
    }

    if (closedCount) {
      closedCount.textContent = counts.closed;
    }

    renderGarage();
  }


  if (lot) {
    lot.addEventListener("click", function (event) {
      const btn = event.target.closest("button[data-slot]");

      if (!btn || btn.disabled) return;

      selected =
        selected === btn.dataset.slot
          ? null
          : btn.dataset.slot;

      if (slotInput) {
        slotInput.value = selected || "";
      }

      if (selectedMsg) {
        selectedMsg.textContent = selected
          ? "Slot " + selected + " selected. Complete the form to reserve it."
          : "Select an available parking slot.";
      }

      renderLot();
    });
  }

  renderLot();


  // ---------- GARAGE POINTER ANIMATION ----------

  const scene = document.getElementById("scene");

  if (scene && window.matchMedia("(pointer:fine)").matches) {

    scene.addEventListener("pointermove", function (event) {
      const rect = scene.getBoundingClientRect();

      const x = (event.clientX - rect.left) / rect.width - 0.5;
      const y = (event.clientY - rect.top) / rect.height - 0.5;

      scene.style.setProperty(
        "--tilt-x",
        (x * 10).toFixed(2) + "deg"
      );

      scene.style.setProperty(
        "--tilt-y",
        (y * -8).toFixed(2) + "deg"
      );
    });

    scene.addEventListener("pointerleave", function () {
      scene.style.setProperty("--tilt-x", "0deg");
      scene.style.setProperty("--tilt-y", "0deg");
    });
  }


  // ---------- FEATURE CARD TILT ----------

  document.querySelectorAll("[data-tilt]").forEach(function (card) {

    card.addEventListener("pointermove", function (event) {
      const rect = card.getBoundingClientRect();

      const x = (event.clientX - rect.left) / rect.width - 0.5;
      const y = (event.clientY - rect.top) / rect.height - 0.5;

      card.style.setProperty(
        "--ry",
        (x * 10).toFixed(2) + "deg"
      );

      card.style.setProperty(
        "--rx",
        (y * -10).toFixed(2) + "deg"
      );
    });

    card.addEventListener("pointerleave", function () {
      card.style.setProperty("--rx", "0deg");
      card.style.setProperty("--ry", "0deg");
    });
  });


  // ---------- BOOKING FORM ----------

  const bookingForm = document.getElementById("booking-form");
  const bookingMsg = document.getElementById("booking-message");
  const dateInput = document.getElementById("booking-date");

  function localISODate(date) {
    const offset = date.getTimezoneOffset() * 60000;

    return new Date(
      date.getTime() - offset
    ).toISOString().slice(0, 10);
  }

  if (dateInput) {
    dateInput.min = localISODate(new Date());
  }

  if (bookingForm) {
    bookingForm.addEventListener("submit", function (event) {
      event.preventDefault();

      const name = document.getElementById("customer-name").value.trim();
      const email = document.getElementById("customer-email").value.trim();
      const vehicle = document.getElementById("vehicle-number").value.trim();
      const type = document.getElementById("vehicle-type").value;
      const date = dateInput ? dateInput.value : "";
      const hours = document.getElementById("booking-hours").value;

      let problem = "";

      if (name.length < 2) {
        problem = "Please enter your full name.";
      } else if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email)) {
        problem = "Please enter a valid email address.";
      } else if (!vehicle) {
        problem = "Please enter your vehicle number.";
      } else if (!type) {
        problem = "Please choose a vehicle type.";
      } else if (!date) {
        problem = "Please choose a booking date.";
      } else if (date < dateInput.min) {
        problem = "Please choose today or a future date.";
      } else if (!hours) {
        problem = "Please choose a duration.";
      } else if (!selected) {
        problem = "Please select an available parking slot first.";
      }

      if (problem) {
        bookingMsg.className = "booking-message error";
        bookingMsg.textContent = problem;
        return;
      }

      const reference =
        "SK-" + Math.random().toString(36).slice(2, 7).toUpperCase();

      const bookedSlot = selected;

      slots.forEach(function (slot) {
        if (slot[0] === bookedSlot) {
          slot[1] = "occupied";
        }
      });

      selected = null;

      if (slotInput) {
        slotInput.value = "";
      }

      if (selectedMsg) {
        selectedMsg.textContent =
          "Slot " + bookedSlot + " is now reserved for you.";
      }

      bookingMsg.className = "booking-message";

      bookingMsg.textContent =
        "Booked slot " + bookedSlot +
        " for " + hours + " hour(s) on " + date +
        ". Reference " + reference + ".";

      bookingForm.reset();

      if (dateInput) {
        dateInput.min = localISODate(new Date());
      }

      renderLot();
    });
  }


  // ---------- CONTACT FORM ----------

  const contactForm = document.getElementById("contact-form");

  if (contactForm) {
    contactForm.addEventListener("submit", function (event) {
      event.preventDefault();

      const status = document.getElementById("contact-status");

      if (!contactForm.checkValidity()) {
        status.style.color = "var(--danger)";
        status.textContent =
          "Please fill in all fields with valid details.";
        return;
      }

      status.style.color = "";
      status.textContent =
        "Thanks! Our team will get back to you shortly.";

      contactForm.reset();
    });
  }


  // ---------- FOOTER YEAR ----------

  const year = document.getElementById("year");

  if (year) {
    year.textContent = new Date().getFullYear();
  }

})();
