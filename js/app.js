/* =========================================
   FINWING - App logic
   Sections:
   1. Data & helpers
   2. Navigation
   3. Add / delete transactions
   4. Dashboard
   5. Transaction history table
   6. Charts (analysis)
   7. Sample data
   8. Start the app
   ========================================= */


/* ---------- 1. DATA & HELPERS ---------- */

const STORAGE_KEY = "finwing_transactions";

// Categories for each type of transaction
const CATEGORIES = {
  income: ["Salary", "Freelance", "Gift", "Other"],
  expense: ["Food", "Rent", "Travel", "Shopping", "Bills", "Health", "Education", "Other"]
};

// All transactions live in this array. Each one looks like:
// { id: 1, type: "expense", amount: 500, category: "Food", date: "2026-05-10", note: "Lunch" }
let transactions = loadTransactions();

// Chart objects (we keep them so we can redraw)
let monthChart = null;
let categoryChart = null;

// Short way to get an element by id
const $ = (id) => document.getElementById(id);

// Format a number as Indian rupees, e.g. 12500 -> ₹12,500
function money(n) {
  return "₹" + Number(n).toLocaleString("en-IN", { maximumFractionDigits: 2 });
}

// Make text safe before putting it inside HTML
function safe(text) {
  const div = document.createElement("div");
  div.textContent = text;
  return div.innerHTML;
}

// Format "2026-05-10" as "10 May 2026"
function prettyDate(dateString) {
  const d = new Date(dateString + "T00:00:00");
  return d.toLocaleDateString("en-IN", { day: "numeric", month: "short", year: "numeric" });
}

// Today's date as "YYYY-MM-DD"
function today() {
  return new Date().toLocaleDateString("en-CA");
}

// Add up the amounts of one type (income or expense)
function total(list, type) {
  return list
    .filter((t) => t.type === type)
    .reduce((sum, t) => sum + t.amount, 0);
}

function loadTransactions() {
  try {
    return JSON.parse(localStorage.getItem(STORAGE_KEY)) || [];
  } catch (error) {
    return [];
  }
}

function saveTransactions() {
  localStorage.setItem(STORAGE_KEY, JSON.stringify(transactions));
}


/* ---------- 2. NAVIGATION ---------- */

const titles = {
  dashboard: "Dashboard",
  transactions: "Transactions",
  analysis: "Analysis"
};

function showView(name) {
  // Hide all pages, then show the chosen one
  document.querySelectorAll(".view").forEach((v) => v.classList.remove("active"));
  $("view-" + name).classList.add("active");

  // Highlight the correct menu button
  document.querySelectorAll(".nav-btn").forEach((b) => {
    b.classList.toggle("active", b.dataset.view === name);
  });

  $("pageTitle").textContent = titles[name];

  // Charts need a visible page to draw correctly
  if (name === "analysis") drawCharts();
}

document.querySelectorAll(".nav-btn").forEach((btn) => {
  btn.addEventListener("click", () => showView(btn.dataset.view));
});

// "+ Add transaction" button opens the form page
$("addBtn").addEventListener("click", () => {
  showView("transactions");
  $("amount").focus();
});


/* ---------- 3. ADD / DELETE TRANSACTIONS ---------- */

// Fill the category dropdown based on the selected type
function fillCategoryOptions() {
  const type = $("type").value;
  $("category").innerHTML = CATEGORIES[type]
    .map((c) => `<option value="${c}">${c}</option>`)
    .join("");
}

// Fill the filter dropdown (all categories, no duplicates)
function fillFilterOptions() {
  const all = [...new Set([...CATEGORIES.income, ...CATEGORIES.expense])];
  $("filterCategory").innerHTML =
    `<option value="all">All categories</option>` +
    all.map((c) => `<option value="${c}">${c}</option>`).join("");
}

$("type").addEventListener("change", fillCategoryOptions);

$("txnForm").addEventListener("submit", (event) => {
  event.preventDefault(); // stop the page from reloading

  const amount = parseFloat($("amount").value);
  if (!amount || amount <= 0) {
    alert("Please enter an amount greater than 0.");
    return;
  }

  const newTransaction = {
    id: Date.now(),
    type: $("type").value,
    amount: amount,
    category: $("category").value,
    date: $("date").value,
    note: $("note").value.trim()
  };

  transactions.push(newTransaction);
  saveTransactions();

  // Clear the form (keep the date and type)
  $("amount").value = "";
  $("note").value = "";

  renderAll();
});

function deleteTransaction(id) {
  if (!confirm("Delete this transaction?")) return;
  transactions = transactions.filter((t) => t.id !== id);
  saveTransactions();
  renderAll();
}

$("clearBtn").addEventListener("click", () => {
  if (transactions.length === 0) return;
  if (!confirm("Delete ALL transactions? This cannot be undone.")) return;
  transactions = [];
  saveTransactions();
  renderAll();
});


/* ---------- 4. DASHBOARD ---------- */

function renderDashboard() {
  const income = total(transactions, "income");
  const expense = total(transactions, "expense");
  const balance = income - expense;
  const rate = income > 0 ? Math.round((balance / income) * 100) : 0;

  $("totalIncome").textContent = money(income);
  $("totalExpense").textContent = money(expense);
  $("balance").textContent = money(balance);
  $("savingsRate").textContent = rate + "%";

  renderRecent();
  renderTopCategories(expense);
}

// Last 5 transactions
function renderRecent() {
  const latest = [...transactions]
    .sort((a, b) => b.date.localeCompare(a.date) || b.id - a.id)
    .slice(0, 5);

  if (latest.length === 0) {
    $("recentList").innerHTML = `<li><span class="recent-sub">Nothing here yet. Add a transaction to get started.</span></li>`;
    return;
  }

  $("recentList").innerHTML = latest
    .map((t) => {
      const sign = t.type === "income" ? "+" : "-";
      return `
        <li>
          <div>
            <div class="recent-title">${safe(t.note || t.category)}</div>
            <div class="recent-sub">${safe(t.category)} · ${prettyDate(t.date)}</div>
          </div>
          <span class="amount-${t.type}">${sign}${money(t.amount)}</span>
        </li>`;
    })
    .join("");
}

// Top 5 spending categories shown as simple bars
function renderTopCategories(totalExpense) {
  const byCategory = {};
  transactions
    .filter((t) => t.type === "expense")
    .forEach((t) => {
      byCategory[t.category] = (byCategory[t.category] || 0) + t.amount;
    });

  const top = Object.entries(byCategory)
    .sort((a, b) => b[1] - a[1])
    .slice(0, 5);

  if (top.length === 0) {
    $("topCategories").innerHTML = `<p class="recent-sub">Your spending breakdown will show up here.</p>`;
    return;
  }

  $("topCategories").innerHTML = top
    .map(([name, amount]) => {
      const percent = Math.round((amount / totalExpense) * 100);
      return `
        <div class="cat-row">
          <div class="cat-top"><span>${safe(name)}</span><span>${money(amount)} (${percent}%)</span></div>
          <div class="bar-track"><div class="bar-fill" style="width:${percent}%"></div></div>
        </div>`;
    })
    .join("");
}


/* ---------- 5. TRANSACTION HISTORY TABLE ---------- */

function renderTable() {
  const search = $("searchBox").value.toLowerCase();
  const typeFilter = $("filterType").value;
  const categoryFilter = $("filterCategory").value;

  // Apply filters, newest first
  const list = transactions
    .filter((t) => typeFilter === "all" || t.type === typeFilter)
    .filter((t) => categoryFilter === "all" || t.category === categoryFilter)
    .filter((t) => (t.note + " " + t.category).toLowerCase().includes(search))
    .sort((a, b) => b.date.localeCompare(a.date) || b.id - a.id);

  $("txnBody").innerHTML = list
    .map((t) => {
      const sign = t.type === "income" ? "+" : "-";
      return `
        <tr>
          <td>${prettyDate(t.date)}</td>
          <td>${safe(t.note || "-")}</td>
          <td><span class="pill">${safe(t.category)}</span></td>
          <td class="right amount-${t.type}">${sign}${money(t.amount)}</td>
          <td class="right">
            <button class="delete-btn" data-id="${t.id}" aria-label="Delete transaction">✕</button>
          </td>
        </tr>`;
    })
    .join("");

  // Show a message if nothing to display
  $("emptyMsg").style.display = list.length === 0 ? "block" : "none";
  $("emptyMsg").textContent =
    transactions.length === 0
      ? "No transactions yet. Add your first one above."
      : "No transactions match your filters.";
}

// One listener for all delete buttons
$("txnBody").addEventListener("click", (event) => {
  const btn = event.target.closest(".delete-btn");
  if (btn) deleteTransaction(Number(btn.dataset.id));
});

// Re-draw the table when a filter changes
["searchBox", "filterType", "filterCategory"].forEach((id) => {
  $(id).addEventListener("input", renderTable);
});


/* ---------- 6. CHARTS (ANALYSIS) ---------- */

// Returns the last 6 months like [{key: "2026-01", label: "Jan"}, ...]
function lastSixMonths() {
  const months = [];
  const now = new Date();
  for (let i = 5; i >= 0; i--) {
    const d = new Date(now.getFullYear(), now.getMonth() - i, 1);
    const key = d.getFullYear() + "-" + String(d.getMonth() + 1).padStart(2, "0");
    const label = d.toLocaleDateString("en-IN", { month: "short" });
    months.push({ key, label });
  }
  return months;
}

function drawCharts() {
  // Stop if the Chart.js library did not load (e.g. no internet)
  if (typeof Chart === "undefined") return;

  /* --- Chart 1: income vs expense per month --- */
  const months = lastSixMonths();
  const incomeData = months.map((m) =>
    total(transactions.filter((t) => t.date.startsWith(m.key)), "income")
  );
  const expenseData = months.map((m) =>
    total(transactions.filter((t) => t.date.startsWith(m.key)), "expense")
  );

  if (monthChart) monthChart.destroy();
  monthChart = new Chart($("monthChart"), {
    type: "bar",
    data: {
      labels: months.map((m) => m.label),
      datasets: [
        { label: "Income", data: incomeData, backgroundColor: "#1f9d6b", borderRadius: 6 },
        { label: "Expense", data: expenseData, backgroundColor: "#e2574c", borderRadius: 6 }
      ]
    },
    options: { responsive: true, maintainAspectRatio: false, scales: { y: { beginAtZero: true } } }
  });

  /* --- Chart 2: expenses by category --- */
  const byCategory = {};
  transactions
    .filter((t) => t.type === "expense")
    .forEach((t) => {
      byCategory[t.category] = (byCategory[t.category] || 0) + t.amount;
    });

  const sorted = Object.entries(byCategory).sort((a, b) => b[1] - a[1]);

  if (categoryChart) categoryChart.destroy();
  categoryChart = new Chart($("categoryChart"), {
    type: "bar",
    data: {
      labels: sorted.map((item) => item[0]),
      datasets: [
        { label: "Spent", data: sorted.map((item) => item[1]), backgroundColor: "#0b7a75", borderRadius: 6 }
      ]
    },
    options: {
      responsive: true,
      maintainAspectRatio: false,
      plugins: { legend: { display: false } },
      scales: { y: { beginAtZero: true } }
    }
  });
}


/* ---------- 7. SAMPLE DATA ---------- */

// Creates demo data for the last 6 months so you can see the charts
function loadSampleData() {
  if (transactions.length > 0 && !confirm("This will add sample data to your existing transactions. Continue?")) {
    return;
  }

  const now = new Date();
  let id = Date.now();

  for (let i = 5; i >= 0; i--) {
    const year = now.getFullYear();
    const month = now.getMonth() - i;
    const date = (day) => new Date(year, month, day).toLocaleDateString("en-CA");

    const sample = [
      ["income", 45000, "Salary", 1, "Monthly salary"],
      ["income", 3000 + (i % 3) * 1500, "Freelance", 12, "Website project"],
      ["expense", 12000, "Rent", 3, "House rent"],
      ["expense", 3500 + (i % 4) * 400, "Food", 8, "Groceries"],
      ["expense", 1800 + (i % 3) * 300, "Bills", 10, "Electricity and internet"],
      ["expense", 1200 + (i % 5) * 500, "Travel", 15, "Fuel and metro"],
      ["expense", 2500 + (i % 2) * 2000, "Shopping", 20, "Clothes"],
      ["expense", 800 + (i % 3) * 400, "Health", 24, "Medicines"]
    ];

    sample.forEach(([type, amount, category, day, note]) => {
      transactions.push({ id: id++, type, amount, category, date: date(day), note });
    });
  }

  saveTransactions();
  renderAll();
}

$("sampleBtn").addEventListener("click", loadSampleData);


/* ---------- 8. START THE APP ---------- */

function renderAll() {
  renderDashboard();
  renderTable();
  // Redraw charts only if the Analysis page is open
  if ($("view-analysis").classList.contains("active")) drawCharts();
}

$("date").value = today();
fillCategoryOptions();
fillFilterOptions();
renderAll();
