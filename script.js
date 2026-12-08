const budgetLimit = 100;
let subscriptions = [
    { name: "Netflix", price: 15.99, category: "Eğlence", date: "", payment: "Kredi Kartı" },
    { name: "Spotify", price: 9.99, category: "Müzik", date: "", payment: "Banka Kartı" },
    { name: "YouTube Premium", price: 12.99, category: "Eğlence", date: "", payment: "PayPal" }
];

const form = document.querySelector("form");
const subscriptionSection = document.querySelectorAll("main section")[0];
const budgetSection = document.querySelectorAll("main section")[1];
const summaryCards = document.querySelectorAll(".summary-card p");

let subscriptionList = subscriptionSection.querySelector(".subscription-list");
if (!subscriptionList) {
    subscriptionList = document.createElement("div");
    subscriptionList.className = "subscription-list";
    const heading = subscriptionSection.querySelector("h2");
    heading.insertAdjacentElement("afterend", subscriptionList);
}

function renderSubscriptions() {
    subscriptionSection.querySelectorAll(":scope > div:not(.subscription-list)").forEach(el => el.remove());
    subscriptionList.innerHTML = "";

    subscriptions.forEach((sub, index) => {
        const card = document.createElement("div");
        card.className = "subscription-card";

        const title = document.createElement("h3");
        title.textContent = sub.name || `Abonelik ${index + 1}`;

        const price = document.createElement("p");
        price.textContent = `$${Number(sub.price).toFixed(2)}`;

        const meta = document.createElement("p");
        meta.textContent = `${sub.category} • ${sub.payment}${sub.date ? ` • ${sub.date}` : ""}`;

        const deleteBtn = document.createElement("button");
        deleteBtn.type = "button";
        deleteBtn.textContent = "Sil";
        deleteBtn.addEventListener("click", () => {
            subscriptions.splice(index, 1);
            renderAll();
        });

        card.append(title, price, meta, deleteBtn);
        subscriptionList.appendChild(card);
    });
}

function renderSummaryAndBudget() {
    const totalSpent = subscriptions.reduce((sum, sub) => sum + Number(sub.price || 0), 0);
    const remainingBudget = budgetLimit - totalSpent;
    const activeCount = subscriptions.length;

    if (summaryCards[0]) summaryCards[0].textContent = `$${totalSpent.toFixed(2)}`;
    if (summaryCards[1]) summaryCards[1].textContent = `${activeCount}`;
    if (summaryCards[2]) summaryCards[2].textContent = `$${remainingBudget.toFixed(2)}`;

    const budgetBoxes = budgetSection.querySelectorAll("div");
    if (budgetBoxes[0]?.querySelector("p")) {
        budgetBoxes[0].querySelector("p").textContent = `$${budgetLimit.toFixed(2)}`;
    }
    if (budgetBoxes[1]?.querySelector("p")) {
        budgetBoxes[1].querySelector("p").textContent = `$${totalSpent.toFixed(2)}`;
    }
    if (budgetBoxes[2]?.querySelector("p")) {
        budgetBoxes[2].querySelector("p").textContent = `$${remainingBudget.toFixed(2)}`;
    }
}

function renderAll() {
    renderSubscriptions();
    renderSummaryAndBudget();
}

if (form) {
    form.addEventListener("submit", (e) => {
        e.preventDefault();

        const inputs = form.querySelectorAll("input");
        const selects = form.querySelectorAll("select");

        const priceInput = form.querySelector('input[type="number"]') || inputs[0];
        const dateInput = form.querySelector('input[type="date"]') || inputs[1];
        const nameInput = form.querySelector('input[type="text"]');

        const priceValue = parseFloat(priceInput?.value);
        if (isNaN(priceValue) || priceValue < 0) return;

        const newSubscription = {
            name: nameInput && nameInput.value.trim() ? nameInput.value.trim() : (selects[0]?.value || "Abonelik"),
            price: priceValue,
            category: selects[0]?.value || "Diğer",
            date: dateInput?.value || "",
            payment: selects[1]?.value || "Diğer"
        };

        subscriptions.push(newSubscription);
        renderAll();
        form.reset();
    });
}

const navbar = document.querySelector("nav");
if (navbar && !document.querySelector(".theme-toggle-btn")) {
    const themeBtn = document.createElement("button");
    themeBtn.type = "button";
    themeBtn.className = "theme-toggle-btn";

    const isDarkSaved = localStorage.getItem("subtrack_theme") === "dark";
    if (isDarkSaved) document.body.classList.add("dark-mode");
    themeBtn.textContent = isDarkSaved ? "Aydınlık" : "Karanlık";

    themeBtn.addEventListener("click", () => {
        document.body.classList.toggle("dark-mode");
        const darkActive = document.body.classList.contains("dark-mode");
        themeBtn.textContent = darkActive ? "Aydınlık" : "Karanlık";
        localStorage.setItem("subtrack_theme", darkActive ? "dark" : "light");
    });

    navbar.appendChild(themeBtn);
}

const categoryColors = {
    "Eğlence": "#A78BFA",
    "Müzik": "#10B981",
    "Eğitim": "#3B82F6",
    "Diğer": "#F59E0B"
};

const originalRenderAll = renderAll;
renderAll = function () {
    originalRenderAll();

    if (subscriptions.length === 0) {
        subscriptionList.innerHTML = `
            <div class="empty-state">
                <h3>Henüz aktif aboneliğin yok</h3>
                <p>Aşağıdaki "Yeni Abonelik Ekle" formunu kullanarak ilk aboneliğini ekleyebilirsin.</p>
            </div>
        `;
    }

    let progressWrapper = budgetSection.querySelector(".budget-progress-wrapper");
    if (!progressWrapper) {
        progressWrapper = document.createElement("div");
        progressWrapper.className = "budget-progress-wrapper";
        progressWrapper.innerHTML = `
            <div class="budget-progress-header">
                <span>Bütçe Kullanımı</span>
                <span class="budget-progress-text">0%</span>
            </div>
            <div class="budget-progress-track">
                <div class="budget-progress-fill"></div>
            </div>
        `;
        budgetSection.appendChild(progressWrapper);
    }

    const totalSpent = subscriptions.reduce((sum, sub) => sum + Number(sub.price || 0), 0);
    const rawPercent = budgetLimit > 0 ? (totalSpent / budgetLimit) * 100 : 0;
    const clampedPercent = Math.min(Math.max(rawPercent, 0), 100);

    const progressText = progressWrapper.querySelector(".budget-progress-text");
    const progressFill = progressWrapper.querySelector(".budget-progress-fill");

    if (progressText) progressText.textContent = `%${rawPercent.toFixed(1)}`;
    if (progressFill) {
        progressFill.style.width = `${clampedPercent}%`;
        progressFill.classList.remove("warning", "danger");
        if (rawPercent >= 100) {
            progressFill.classList.add("danger");
        } else if (rawPercent >= 70) {
            progressFill.classList.add("warning");
        }
    }

    let chartWrapper = budgetSection.querySelector(".category-chart-wrapper");
    if (!chartWrapper) {
        chartWrapper = document.createElement("div");
        chartWrapper.className = "category-chart-wrapper";
        chartWrapper.innerHTML = `
            <h3>Kategori Dağılımı</h3>
            <div class="category-chart-content">
                <div class="donut-chart"></div>
                <ul class="category-legend"></ul>
            </div>
        `;
        budgetSection.appendChild(chartWrapper);
    }

    const donutEl = chartWrapper.querySelector(".donut-chart");
    const legendEl = chartWrapper.querySelector(".category-legend");

    const totalsByCategory = {};
    let grandTotal = 0;

    subscriptions.forEach((sub) => {
        const cat = sub.category || "Diğer";
        const price = Number(sub.price || 0);
        totalsByCategory[cat] = (totalsByCategory[cat] || 0) + price;
        grandTotal += price;
    });

    if (grandTotal <= 0) {
        donutEl.style.background = "#E2E8F0";
        legendEl.innerHTML = `<li>Henüz harcama verisi yok.</li>`;
        return;
    }

    let currentDeg = 0;
    const gradientParts = [];
    const legendItems = [];

    Object.entries(totalsByCategory).forEach(([cat, amount]) => {
        const share = (amount / grandTotal) * 100;
        const deg = (share / 100) * 360;
        const color = categoryColors[cat] || "#64748B";

        gradientParts.push(`${color} ${currentDeg}deg ${currentDeg + deg}deg`);
        currentDeg += deg;

        legendItems.push(`
            <li>
                <span class="legend-dot" style="background-color: ${color};"></span>
                <span>${cat}: <strong>$${amount.toFixed(2)}</strong> (%${share.toFixed(1)})</span>
            </li>
        `);
    });

    donutEl.style.background = `conic-gradient(${gradientParts.join(", ")})`;
    legendEl.innerHTML = legendItems.join("");
};

renderAll();
