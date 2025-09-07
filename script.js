// ------------------ Currency Converter Logic ------------------
const apiUrl = "https://api.frankfurter.app/latest";

const fromCurrency = document.getElementById("fromCurrency");
const toCurrency = document.getElementById("toCurrency");
const amountInput = document.getElementById("amount");
const convertBtn = document.getElementById("convertBtn");
const swapBtn = document.getElementById("swapBtn");

// Popup elements
const resultPopup = document.getElementById("resultPopup");
const popupResult = document.getElementById("popupResult");
const closePopup = document.getElementById("closePopup");

if (fromCurrency && toCurrency) {
    // Load available currencies
    async function loadCurrencies() {
        try {
            const response = await fetch("https://api.frankfurter.app/currencies");
            const data = await response.json();

            Object.keys(data).forEach(currency => {
                let opt1 = new Option(`${currency} - ${data[currency]}`, currency);
                let opt2 = new Option(`${currency} - ${data[currency]}`, currency);

                fromCurrency.add(opt1);
                toCurrency.add(opt2);
            });

            fromCurrency.value = "USD";
            toCurrency.value = "INR";
        } catch (err) {
            console.error("Error loading currencies:", err);
            popupResult.innerText = "⚠️ Could not load currencies.";
            resultPopup.style.display = "flex";
        }
    }

    // Convert function with popup result
    async function convertCurrency() {
        const amount = amountInput.value;
        if (!amount || amount <= 0) {
            popupResult.innerText = "⚠️ Enter a valid amount";
            resultPopup.style.display = "flex";
            return;
        }

        try {
            const response = await fetch(
                `${apiUrl}?amount=${amount}&from=${fromCurrency.value}&to=${toCurrency.value}`
            );
            const data = await response.json();
            const rate = data.rates[toCurrency.value];
            const resultText = `${amount} ${fromCurrency.value} = ${rate} ${toCurrency.value}`;

            popupResult.innerText = resultText;
            resultPopup.style.display = "flex";
        } catch (err) {
            console.error("Error converting:", err);
            popupResult.innerText = "❌ Conversion failed. Try again later.";
            resultPopup.style.display = "flex";
        }
    }

    // Swap currencies
    function swapCurrencies() {
        const temp = fromCurrency.value;
        fromCurrency.value = toCurrency.value;
        toCurrency.value = temp;
    }

    // Event listeners
    loadCurrencies();
    convertBtn.addEventListener("click", convertCurrency);
    if (swapBtn) swapBtn.addEventListener("click", swapCurrencies);
}

// ------------------ Popup Logic ------------------
if (closePopup) {
    closePopup.addEventListener("click", () => {
        resultPopup.style.display = "none";
    });

    window.addEventListener("click", (e) => {
        if (e.target === resultPopup) {
            resultPopup.style.display = "none";
        }
    });
}

// ------------------ Profile Page Logic ------------------
// ------------------ Profile Authentication ------------------

// Elements
const loginPopup = document.getElementById("loginPopup");
const signupPopup = document.getElementById("signupPopup");
const loginBtn = document.getElementById("loginBtn");
const signupBtn = document.getElementById("signupBtn");
const logoutBtn = document.getElementById("logoutBtn");
const profileSection = document.getElementById("profileSection");
const profileName = document.getElementById("profileName");
const profileEmail = document.getElementById("profileEmail");

// Toggle between login/signup
document.getElementById("showSignup")?.addEventListener("click", () => {
    loginPopup.style.display = "none";
    signupPopup.style.display = "flex";
});
document.getElementById("showLogin")?.addEventListener("click", () => {
    signupPopup.style.display = "none";
    loginPopup.style.display = "flex";
});

// Close buttons
document.getElementById("closeLogin")?.addEventListener("click", () => loginPopup.style.display = "none");
document.getElementById("closeSignup")?.addEventListener("click", () => signupPopup.style.display = "none");

// Check if user exists
const savedUser = JSON.parse(localStorage.getItem("user"));
if (savedUser) {
    showProfile(savedUser);
} else {
    loginPopup.style.display = "flex"; // force login/signup popup
}

// Signup
signupBtn?.addEventListener("click", () => {
    const username = document.getElementById("signupUsername").value;
    const email = document.getElementById("signupEmail").value;
    const password = document.getElementById("signupPassword").value;

    if (username && email && password) {
        const newUser = { username, email, password };
        localStorage.setItem("user", JSON.stringify(newUser));
        alert("✅ Signup successful! Please login.");
        signupPopup.style.display = "none";
        loginPopup.style.display = "flex";
    } else {
        alert("⚠️ Please fill all fields.");
    }
});

// Login
loginBtn?.addEventListener("click", () => {
    const username = document.getElementById("loginUsername").value;
    const password = document.getElementById("loginPassword").value;

    const storedUser = JSON.parse(localStorage.getItem("user"));
    if (storedUser && storedUser.username === username && storedUser.password === password) {
        showProfile(storedUser);
        loginPopup.style.display = "none";
    } else {
        alert("❌ Invalid credentials or user not registered.");
    }
});

// Logout
logoutBtn?.addEventListener("click", () => {
    localStorage.removeItem("user");
    profileSection.classList.add("hidden");
    loginPopup.style.display = "flex";
});

// Show profile
function showProfile(user) {
    profileSection.classList.remove("hidden");
    profileName.innerText = user.username;
    profileEmail.innerText = user.email;
}

/* =========================================
   💾 Profile: Preferences + Conversions
   ========================================= */

// Default currency popup
const changeCurrencyBtn = document.getElementById("changeCurrencyBtn");
const currencyPopup = document.getElementById("currencyPopup");
const closeCurrency = document.getElementById("closeCurrency");
const saveCurrency = document.getElementById("saveCurrency");
const currencySelect = document.getElementById("currencySelect");

// Predefined currencies (can be replaced with API)
const currencies = ["USD", "INR", "EUR", "GBP", "JPY", "AUD"];

if (currencySelect) {
    currencies.forEach(c => {
        let opt = document.createElement("option");
        opt.value = c;
        opt.textContent = c;
        currencySelect.appendChild(opt);
    });
}

// Open/close popup
changeCurrencyBtn?.addEventListener("click", () => currencyPopup.style.display = "flex");
closeCurrency?.addEventListener("click", () => currencyPopup.style.display = "none");

// Save currency preference
saveCurrency?.addEventListener("click", () => {
    let selected = currencySelect.value;
    localStorage.setItem("defaultCurrency", selected);
    document.getElementById("defaultCurrency").textContent = selected;
    currencyPopup.style.display = "none";
});

// Save conversion history
function saveConversion(from, to, amount, result) {
    let history = JSON.parse(localStorage.getItem("conversions")) || [];
    history.unshift(`${amount} ${from} → ${result} ${to}`);
    if (history.length > 5) history.pop();
    localStorage.setItem("conversions", JSON.stringify(history));
}

// Load conversion history
function loadConversions() {
    let history = JSON.parse(localStorage.getItem("conversions")) || [];
    const list = document.getElementById("recentConversions");
    if (list) {
        list.innerHTML = history.length
            ? history.map(h => `<li>${h}</li>`).join("")
            : "<li>No conversions yet</li>";
    }
}

/* =========================================
   🔄 On Page Load
   ========================================= */
window.addEventListener("load", () => {
    // Auto-login if user exists
    const activeUser = JSON.parse(localStorage.getItem("loggedInUser"));
    if (activeUser && profileSection) {
        showProfile(activeUser);
    } else if (profileSection && !activeUser) {
        loginPopup.style.display = "flex";
    }

    // Load saved default currency
    let savedCurrency = localStorage.getItem("defaultCurrency");
    if (savedCurrency && document.getElementById("defaultCurrency")) {
        document.getElementById("defaultCurrency").textContent = savedCurrency;
    }

    // Load conversion history
    loadConversions();
});

