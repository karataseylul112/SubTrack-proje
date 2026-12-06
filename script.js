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

renderAll();
