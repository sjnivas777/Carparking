
/* ==========================================
   PARKEASE - COMPLETE JAVASCRIPT
========================================== */


/* =============== THEME TOGGLE =============== */

const themeToggle = document.getElementById("theme-toggle");

function applyTheme(theme) {
    document.documentElement.setAttribute("data-theme", theme);

    localStorage.setItem("parkease-theme", theme);

    themeToggle.textContent = theme === "dark" ? "☀️" : "🌙";
}

const savedTheme = localStorage.getItem("parkease-theme") || "light";
applyTheme(savedTheme);

themeToggle.addEventListener("click", function () {
    const currentTheme =
        document.documentElement.getAttribute("data-theme");

    applyTheme(currentTheme === "dark" ? "light" : "dark");
});


/* =============== MOBILE MENU =============== */

const menuToggle = document.getElementById("menu-toggle");
const navLinks = document.getElementById("nav-links");

menuToggle.addEventListener("click", function () {
    navLinks.classList.toggle("active");

    menuToggle.textContent =
        navLinks.classList.contains("active") ? "✕" : "☰";
});

navLinks.querySelectorAll("a").forEach(link => {
    link.addEventListener("click", function () {
        navLinks.classList.remove("active");
        menuToggle.textContent = "☰";
    });
});


/* =============== PARKING SLOT SELECTION =============== */

const parkingSlots = document.querySelectorAll(".parking-slot.available");
const selectedSlotInput = document.getElementById("selected-slot");
const selectedMessage = document.getElementById("selected-message");

let selectedSlot = "";

parkingSlots.forEach(slot => {
    slot.addEventListener("click", function () {

        parkingSlots.forEach(item => {
            item.classList.remove("selected");
        });

        slot.classList.add("selected");

        selectedSlot = slot.dataset.slot;
        selectedSlotInput.value = selectedSlot;

        selectedMessage.textContent =
            "You selected parking slot: " + selectedSlot;
    });
});


/* =============== PARKING COUNTS =============== */

function updateParkingCounts() {
    const available = document.querySelectorAll(
        ".parking-slot.available"
    ).length;

    const occupied = document.querySelectorAll(
        ".parking-slot.occupied"
    ).length;

    document.getElementById("available-count").textContent = available;
    document.getElementById("occupied-count").textContent = occupied;
}


/* =============== BOOKING DATE =============== */

const bookingDate = document.getElementById("booking-date");

const today = new Date();

const localToday = new Date(
    today.getTime() - today.getTimezoneOffset() * 60000
).toISOString().split("T")[0];

bookingDate.min = localToday;


/* =============== BOOKING FORM =============== */

const bookingForm = document.getElementById("booking-form");
const bookingMessage = document.getElementById("booking-message");

bookingForm.addEventListener("submit", function (event) {
    event.preventDefault();

    const name = document.getElementById("customer-name").value.trim();
    const email = document.getElementById("customer-email").value.trim();
    const vehicleNumber = document.getElementById("vehicle-number").value.trim();
    const vehicleType = document.getElementById("vehicle-type").value;
    const date = bookingDate.value;
    const hours = document.getElementById("booking-hours").value;

    if (!selectedSlot) {
        bookingMessage.textContent = "Please select a parking slot.";
        bookingMessage.style.color = "var(--occupied)";
        return;
    }

    if (!name || !email || !vehicleNumber || !vehicleType || !date || !hours) {
        bookingMessage.textContent = "Please fill in all fields.";
        bookingMessage.style.color = "var(--occupied)";
        return;
    }

    const booking = {
        name,
        email,
        vehicleNumber,
        vehicleType,
        date,
        hours,
        slot: selectedSlot,
        bookingTime: new Date().toISOString()
    };

    const bookings = JSON.parse(
        localStorage.getItem("parkease-bookings") || "[]"
    );

    bookings.push(booking);

    localStorage.setItem("parkease-bookings", JSON.stringify(bookings));

    const selectedButton = document.querySelector(
        `.parking-slot[data-slot="${selectedSlot}"]`
    );

    if (selectedButton) {
        selectedButton.classList.remove("available", "selected");
        selectedButton.classList.add("occupied");
        selectedButton.disabled = true;
        selectedButton.removeAttribute("data-slot");
    }

    bookingMessage.textContent =
        "Booking successful! Your parking slot is " + selectedSlot + ".";

    bookingMessage.style.color = "var(--available)";

    bookingForm.reset();

    selectedSlot = "";
    selectedSlotInput.value = "";

    selectedMessage.textContent =
        "Select an available parking slot.";

    updateParkingCounts();
});


/* =============== CONTACT FORM =============== */

const contactForm = document.getElementById("contact-form");
const contactStatus = document.getElementById("contact-status");

contactForm.addEventListener("submit", function (event) {
    event.preventDefault();

    const name = document.getElementById("contact-name").value.trim();
    const email = document.getElementById("contact-email").value.trim();
    const message = document.getElementById("contact-message").value.trim();

    if (!name || !email || !message) {
        contactStatus.textContent = "Please fill in all fields.";
        return;
    }

    contactStatus.textContent =
        "Thank you, " + name + "! Your demo message has been submitted.";

    contactForm.reset();
});


/* =============== FOOTER YEAR =============== */

document.getElementById("year").textContent = new Date().getFullYear();


/* =============== INITIAL PARKING COUNTS =============== */

updateParkingCounts();
