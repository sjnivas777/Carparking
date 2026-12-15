
/* ==========================================
   PARKEASE - SMART PARKING
   Complete JavaScript
========================================== */


/* ==========================================
   1. ELEMENTS
========================================== */

const html = document.documentElement;

const themeToggle = document.getElementById("theme-toggle");

const menuToggle = document.getElementById("menu-toggle");

const navLinks = document.getElementById("nav-links");

const bookingForm = document.getElementById("booking-form");

const contactForm = document.getElementById("contact-form");

const selectedSlotInput = document.getElementById("selected-slot");

const selectedMessage = document.getElementById("selected-message");

const bookingMessage = document.getElementById("booking-message");

const contactStatus = document.getElementById("contact-status");

const availableCount = document.getElementById("available-count");

const occupiedCount = document.getElementById("occupied-count");

const parkingSlots = document.querySelectorAll(".parking-slot");


/* ==========================================
   2. LOCAL STORAGE
========================================== */

function getSavedData(key, fallback) {
    try {
        const value = localStorage.getItem(key);
        return value ? JSON.parse(value) : fallback;
    } catch (error) {
        return fallback;
    }
}


/* ==========================================
   3. DARK / LIGHT THEME
========================================== */

function applyTheme(theme) {

    html.setAttribute("data-theme", theme);

    localStorage.setItem("parkease-theme", theme);

    themeToggle.textContent =
        theme === "dark" ? "☀️" : "🌙";

    themeToggle.setAttribute(
        "aria-label",
        theme === "dark" ? "Switch to light mode" : "Switch to dark mode"
    );
}

const savedTheme = localStorage.getItem("parkease-theme") || "light";

applyTheme(savedTheme);

themeToggle.addEventListener("click", () => {

    const currentTheme = html.getAttribute("data-theme");

    const newTheme =
        currentTheme === "light" ? "dark" : "light";

    applyTheme(newTheme);

});


/* ==========================================
   4. MOBILE NAVBAR
========================================== */

menuToggle.addEventListener("click", () => {

    const isOpen = navLinks.classList.toggle("active");

    menuToggle.textContent = isOpen ? "✕" : "☰";

    menuToggle.setAttribute("aria-expanded", String(isOpen));

});

navLinks.querySelectorAll("a").forEach(link => {

    link.addEventListener("click", () => {

        navLinks.classList.remove("active");

        menuToggle.textContent = "☰";

        menuToggle.setAttribute("aria-expanded", "false");

    });

});


/* ==========================================
   5. PARKING SLOT MANAGEMENT
========================================== */

let selectedSlot = null;

let bookedSlots = getSavedData("parkease-booked-slots", []);

if (!Array.isArray(bookedSlots)) {
    bookedSlots = [];
}


// Restore booked slots

parkingSlots.forEach(slot => {

    const slotName = slot.dataset.slot;

    if (slotName && bookedSlots.includes(slotName)) {

        slot.classList.remove("available", "selected");

        slot.classList.add("occupied", "booked");

        slot.disabled = true;

    }

});


// Update available and occupied count

function updateParkingCount() {

    const available = document.querySelectorAll(
        ".parking-slot.available"
    ).length;

    const occupied = document.querySelectorAll(
        ".parking-slot.occupied"
    ).length;

    availableCount.textContent = available;

    occupiedCount.textContent = occupied;

}

updateParkingCount();


// Select parking slot

parkingSlots.forEach(slot => {

    slot.addEventListener("click", () => {

        if (
            !slot.classList.contains("available") ||
            slot.disabled
        ) {
            return;
        }

        // Remove previous selection

        parkingSlots.forEach(item => {
            item.classList.remove("selected");
        });

        // Select new slot

        slot.classList.add("selected");

        selectedSlot = slot.dataset.slot;

        selectedSlotInput.value = selectedSlot;

        selectedMessage.textContent =
            "Selected Parking Slot: " + selectedSlot;

        bookingMessage.textContent = "";

    });

});


/* ==========================================
   6. BOOKING FORM
========================================== */

// Set minimum booking date to today

const bookingDate = document.getElementById("booking-date");

const today = new Date();

const localToday = [
    today.getFullYear(),
    String(today.getMonth() + 1).padStart(2, "0"),
    String(today.getDate()).padStart(2, "0")
].join("-");

bookingDate.min = localToday;


bookingForm.addEventListener("submit", function (event) {

    event.preventDefault();

    const name = document.getElementById("customer-name").value.trim();

    const email = document.getElementById("customer-email").value.trim();

    const vehicleNumber = document.getElementById("vehicle-number").value.trim();

    const vehicleType = document.getElementById("vehicle-type").value;

    const date = bookingDate.value;

    const hours = document.getElementById("booking-hours").value;


    // Validation

    if (!name || !email || !vehicleNumber || !vehicleType || !date || !hours) {

        bookingMessage.style.color = "var(--occupied)";

        bookingMessage.textContent =
            "Please fill in all the required fields.";

        return;
    }

    if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email)) {

        bookingMessage.style.color = "var(--occupied)";

        bookingMessage.textContent =
            "Please enter a valid email address.";

        return;
    }

    if (!selectedSlot) {

        bookingMessage.style.color = "var(--occupied)";

        bookingMessage.textContent =
            "Please select an available parking slot.";

        return;
    }

    if (bookedSlots.includes(selectedSlot)) {

        bookingMessage.style.color = "var(--occupied)";

        bookingMessage.textContent =
            "This parking slot is already booked.";

        return;
    }

    if (date < localToday) {

        bookingMessage.style.color = "var(--occupied)";

        bookingMessage.textContent =
            "Please select a valid booking date.";

        return;
    }


    // Create booking object

    const booking = {

        id: Date.now(),

        name: name,

        email: email,

        vehicleNumber: vehicleNumber,

        vehicleType: vehicleType,

        date: date,

        hours: hours,

        slot: selectedSlot,

        createdAt: new Date().toISOString()

    };


    // Save booking

    const bookings = getSavedData("parkease-bookings", []);

    bookings.push(booking);

    localStorage.setItem(
        "parkease-bookings",
        JSON.stringify(bookings)
    );


    // Update slot status

    bookedSlots.push(selectedSlot);

    localStorage.setItem(
        "parkease-booked-slots",
        JSON.stringify(bookedSlots)
    );


    // Change selected slot to occupied

    const bookedButton = document.querySelector(
        `[data-slot="${selectedSlot}"]`
    );

    if (bookedButton) {

        bookedButton.classList.remove("available", "selected");

        bookedButton.classList.add("occupied", "booked");

        bookedButton.disabled = true;

    }


    // Success message

    bookingMessage.style.color = "var(--available)";

    bookingMessage.textContent =
        "Booking successful! Your slot " +
        selectedSlot + " has been reserved.";


    // Update parking count

    updateParkingCount();


    // Reset form

    bookingForm.reset();

    selectedSlotInput.value = "";

    selectedSlot = null;

    selectedMessage.textContent =
        "Select an available parking slot.";

});


/* ==========================================
   7. CONTACT FORM
========================================== */

contactForm.addEventListener("submit", function (event) {

    event.preventDefault();

    const name = document.getElementById("contact-name").value.trim();

    const email = document.getElementById("contact-email").value.trim();

    const message = document.getElementById("contact-message").value.trim();


    if (name.length < 2) {

        contactStatus.style.color = "var(--occupied)";

        contactStatus.textContent =
            "Please enter a valid name.";

        return;
    }

    if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email)) {

        contactStatus.style.color = "var(--occupied)";

        contactStatus.textContent =
            "Please enter a valid email.";

        return;
    }

    if (message.length < 10) {

        contactStatus.style.color = "var(--occupied)";

        contactStatus.textContent =
            "Message must contain at least 10 characters.";

        return;
    }


    // Demo success message

    contactStatus.style.color = "var(--available)";

    contactStatus.textContent =
        "Thank you, " + name + "! Your message has been received.";


    contactForm.reset();

});


/* ==========================================
   8. AUTOMATIC FOOTER YEAR
========================================== */

document.getElementById("year").textContent =
    new Date().getFullYear();


/* ==========================================
   9. CLOSE MENU ON OUTSIDE CLICK
========================================== */

document.addEventListener("click", function (event) {

    const clickedInsideMenu = navLinks.contains(event.target);

    const clickedMenuButton = menuToggle.contains(event.target);

    if (!clickedInsideMenu && !clickedMenuButton) {

        navLinks.classList.remove("active");

        menuToggle.textContent = "☰";

        menuToggle.setAttribute("aria-expanded", "false");

    }

});


/* ==========================================
   10. INITIAL MESSAGE
========================================== */

console.log("ParkEase Smart Parking Loaded Successfully!");
