// =====================================
// LIFEDROP - JAVASCRIPT
// =====================================

// Storage keys
const DONOR_KEY = "lifedrop_donors";
const USER_KEY = "lifedrop_users";
const REQUEST_KEY = "lifedrop_requests";

// Get saved data from localStorage
function getData(key) {
    return JSON.parse(localStorage.getItem(key)) || [];
}

// Save data to localStorage
function saveData(key, data) {
    localStorage.setItem(key, JSON.stringify(data));
}

// Display messages
function showMessage(element, message, type) {
    if (!element) return;

    element.textContent = message;
    element.className = "message " + type;
}

// Escape user-provided text before inserting it into HTML
function escapeHTML(value) {
    return String(value).replace(/[&<>"']/g, function(character) {
        return {
            "&": "&amp;",
            "<": "&lt;",
            ">": "&gt;",
            '"': "&quot;",
            "'": "&#039;"
        }[character];
    });
}

// Pure JavaScript SHA-256 (used when crypto.subtle is unavailable,
// e.g. when the page is opened as file:// or over plain http on a network IP)
function sha256Fallback(str) {
    const bytes = Array.from(new TextEncoder().encode(str));
    const rotr = (x, n) => (x >>> n) | (x << (32 - n));

    const primes = [];
    for (let n = 2; primes.length < 64; n++) {
        if (primes.every(p => n % p !== 0)) primes.push(n);
    }
    const frac = x => Math.floor((x - Math.floor(x)) * 4294967296);
    const K = primes.map(p => frac(Math.cbrt(p)));
    let H = primes.slice(0, 8).map(p => frac(Math.sqrt(p)));

    const bitLen = bytes.length * 8;
    bytes.push(0x80);
    while (bytes.length % 64 !== 56) bytes.push(0);
    const hi = Math.floor(bitLen / 4294967296), lo = bitLen >>> 0;
    [hi, lo].forEach(v => {
        bytes.push((v >>> 24) & 255, (v >>> 16) & 255, (v >>> 8) & 255, v & 255);
    });

    for (let i = 0; i < bytes.length; i += 64) {
        const w = new Array(64);
        for (let t = 0; t < 16; t++) {
            w[t] = (bytes[i + t * 4] << 24) | (bytes[i + t * 4 + 1] << 16) |
                   (bytes[i + t * 4 + 2] << 8) | bytes[i + t * 4 + 3];
        }
        for (let t = 16; t < 64; t++) {
            const s0 = rotr(w[t - 15], 7) ^ rotr(w[t - 15], 18) ^ (w[t - 15] >>> 3);
            const s1 = rotr(w[t - 2], 17) ^ rotr(w[t - 2], 19) ^ (w[t - 2] >>> 10);
            w[t] = (w[t - 16] + s0 + w[t - 7] + s1) | 0;
        }
        let [a, b, c, d, e, f, g, h] = H;
        for (let t = 0; t < 64; t++) {
            const S1 = rotr(e, 6) ^ rotr(e, 11) ^ rotr(e, 25);
            const ch = (e & f) ^ (~e & g);
            const t1 = (h + S1 + ch + K[t] + w[t]) | 0;
            const S0 = rotr(a, 2) ^ rotr(a, 13) ^ rotr(a, 22);
            const maj = (a & b) ^ (a & c) ^ (b & c);
            const t2 = (S0 + maj) | 0;
            h = g; g = f; f = e; e = (d + t1) | 0;
            d = c; c = b; b = a; a = (t1 + t2) | 0;
        }
        H = H.map((v, idx) => (v + [a, b, c, d, e, f, g, h][idx]) | 0);
    }
    return H.map(v => (v >>> 0).toString(16).padStart(8, "0")).join("");
}

// Hash passwords: Web Crypto when available, otherwise the fallback.
// Both produce the same SHA-256 result, so accounts work either way.
async function hashPassword(password) {
    if (window.crypto && crypto.subtle) {
        const data = new TextEncoder().encode(password);
        const hash = await crypto.subtle.digest("SHA-256", data);
        return Array.from(new Uint8Array(hash))
            .map(byte => byte.toString(16).padStart(2, "0"))
            .join("");
    }
    return sha256Fallback(password);
}


// =====================================
// DONOR REGISTRATION
// =====================================

const registerForm = document.getElementById("registerForm");

if (registerForm) {

    registerForm.addEventListener("submit", async function(event) {

        event.preventDefault();

        const name = document.getElementById("donorName").value.trim();
        const email = document.getElementById("donorEmail").value.trim().toLowerCase();
        const phone = document.getElementById("donorPhone").value.trim();
        const age = Number(document.getElementById("donorAge").value);
        const blood = document.getElementById("donorBlood").value;
        const location = document.getElementById("donorLocation").value.trim();
        const password = document.getElementById("donorPassword").value;

        const message = document.getElementById("registerMessage");

        if (age < 18 || age > 65) {
            showMessage(message, "Please enter an age between 18 and 65.", "error");
            return;
        }

        if (password.length < 8) {
            showMessage(message, "Password must contain at least 8 characters.", "error");
            return;
        }

        const users = getData(USER_KEY);
        const donors = getData(DONOR_KEY);

        const existingUser = users.some(user => user.email === email);

        if (existingUser) {
            showMessage(message, "This email is already registered. Please login.", "error");
            return;
        }

        try {
            const passwordHash = await hashPassword(password);

            // Create user account
            users.push({
                name,
                email,
                passwordHash
            });

            // Create donor profile
            donors.push({
                id: Date.now(),
                name,
                email,
                phone,
                age,
                blood,
                location
            });

            saveData(USER_KEY, users);
            saveData(DONOR_KEY, donors);

            showMessage(
                message,
                "Registration successful! You can now login.",
                "success"
            );

            registerForm.reset();

            setTimeout(function() {
                window.location.href = "login.html";
            }, 1200);

        } catch (error) {
            showMessage(
                message,
                "Account creation failed. Please use a local development server.",
                "error"
            );
        }
    });
}


// =====================================
// DISPLAY AND SEARCH DONORS
// =====================================

const donorList = document.getElementById("donorList");

if (donorList) {

    // Example profiles for testing the search feature
    const sampleDonors = [
        {
            id: "sample1",
            name: "Sample Donor One",
            blood: "A+",
            location: "Kathmandu",
            phone: "",
            sample: true
        },
        {
            id: "sample2",
            name: "Sample Donor Two",
            blood: "O+",
            location: "Lalitpur",
            phone: "",
            sample: true
        },
        {
            id: "sample3",
            name: "Sample Donor Three",
            blood: "B+",
            location: "Bhaktapur",
            phone: "",
            sample: true
        },
        {
            id: "sample4",
            name: "Sample Donor Four",
            blood: "AB+",
            location: "Kathmandu",
            phone: "",
            sample: true
        },
        {
            id: "sample5",
            name: "Sample Donor Five",
            blood: "O-",
            location: "Pokhara",
            phone: "",
            sample: true
        },
        {
            id: "sample6",
            name: "Sample Donor Six",
            blood: "B-",
            location: "Chitwan",
            phone: "",
            sample: true
        }
    ];

    function displayDonors(donors) {

        const count = document.getElementById("donorCount");

        count.textContent = donors.length + " donor profile(s) found.";

        if (donors.length === 0) {
            donorList.innerHTML = `
                <p>No donors found. Try another blood group or location.</p>
            `;
            return;
        }

        donorList.innerHTML = donors.map(donor => {

            const contact = donor.phone
                ? `<a class="btn btn-primary" href="tel:${encodeURIComponent(donor.phone)}">Contact Donor</a>`
                : `<span class="sample-note">Contact details unavailable</span>`;

            return `
                <div class="donor-card">
                    <div class="blood-badge">
                        ${escapeHTML(donor.blood)}
                    </div>

                    <h3>${escapeHTML(donor.name)}</h3>

                    <p>📍 ${escapeHTML(donor.location)}</p>

                    <p>
                        ${donor.sample
                            ? "Demo profile"
                            : "Registered donor"}
                    </p>

                    ${contact}
                </div>
            `;
        }).join("");
    }

    function searchDonors() {

        const blood = document.getElementById("bloodFilter").value;

        const location = document.getElementById("locationFilter")
            .value.trim().toLowerCase();

        const registeredDonors = getData(DONOR_KEY);

        const allDonors = [...sampleDonors, ...registeredDonors];

        const filteredDonors = allDonors.filter(donor => {

            const matchBlood = !blood || donor.blood === blood;

            const matchLocation = !location ||
                donor.location.toLowerCase().includes(location);

            return matchBlood && matchLocation;
        });

        displayDonors(filteredDonors);
    }

    document.getElementById("searchDonors")
        .addEventListener("click", searchDonors);

    displayDonors([...sampleDonors, ...getData(DONOR_KEY)]);
}


// =====================================
// BLOOD REQUEST FORM
// =====================================

const requestForm = document.getElementById("requestForm");

if (requestForm) {

    const dateInput = document.getElementById("requestDate");

    // Prevent selecting a past date
    const today = new Date();
    const localToday = new Date(
        today.getTime() - today.getTimezoneOffset() * 60000
    ).toISOString().split("T")[0];

    dateInput.min = localToday;

    requestForm.addEventListener("submit", function(event) {

        event.preventDefault();

        const patient = document.getElementById("patientName").value.trim();
        const blood = document.getElementById("requestBlood").value;
        const units = Number(document.getElementById("bloodUnits").value);
        const hospital = document.getElementById("hospitalName").value.trim();
        const location = document.getElementById("requestLocation").value.trim();
        const contact = document.getElementById("contactNumber").value.trim();
        const date = document.getElementById("requestDate").value;

        const message = document.getElementById("requestMessage");

        if (units < 1 || units > 20) {
            showMessage(message, "Please enter between 1 and 20 units.", "error");
            return;
        }

        if (date < localToday) {
            showMessage(message, "Please select today or a future date.", "error");
            return;
        }

        const requests = getData(REQUEST_KEY);

        const newRequest = {
            id: Date.now(),
            patient,
            blood,
            units,
            hospital,
            location,
            contact,
            date,
            status: "Pending"
        };

        requests.push(newRequest);

        saveData(REQUEST_KEY, requests);

        showMessage(
            message,
            "Your blood request has been saved successfully!",
            "success"
        );

        requestForm.reset();
        dateInput.min = localToday;
    });
}


// =====================================
// USER LOGIN
// =====================================

const loginForm = document.getElementById("loginForm");

if (loginForm) {

    loginForm.addEventListener("submit", async function(event) {

        event.preventDefault();

        const email = document.getElementById("loginEmail")
            .value.trim().toLowerCase();

        const password = document.getElementById("loginPassword").value;

        const message = document.getElementById("loginMessage");

        try {

            const users = getData(USER_KEY);

            const user = users.find(user => user.email === email);

            if (!user) {
                showMessage(
                    message,
                    "Account not found. Please register first.",
                    "error"
                );
                return;
            }

            const passwordHash = await hashPassword(password);

            if (passwordHash === user.passwordHash) {

                sessionStorage.setItem(
                    "lifedrop_logged_in",
                    JSON.stringify({
                        name: user.name,
                        email: user.email
                    })
                );

                showMessage(
                    message,
                    "Login successful! Welcome, " + user.name + ".",
                    "success"
                );

                loginForm.reset();

                setTimeout(function() {
                    window.location.href = "donors.html";
                }, 1000);

            } else {

                showMessage(
                    message,
                    "Incorrect password. Please try again.",
                    "error"
                );
            }

        } catch (error) {

            showMessage(
                message,
                "Login failed. Please try again using a local development server.",
                "error"
            );
        }
    });
}

// =====================================
// NAVBAR: SHOW LOGOUT WHEN LOGGED IN
// =====================================

const navLogin = document.querySelector(".nav-login");
const loggedIn = JSON.parse(sessionStorage.getItem("lifedrop_logged_in") || "null");

if (navLogin && loggedIn) {
    navLogin.textContent = "Logout (" + loggedIn.name.split(" ")[0] + ")";
    navLogin.href = "#";
    navLogin.addEventListener("click", function(event) {
        event.preventDefault();
        sessionStorage.removeItem("lifedrop_logged_in");
        window.location.href = "index.html";
    });
}

console.log("LifeDrop JavaScript loaded successfully!");