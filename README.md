# FINWING - Finance Management

A simple finance management web app to track **income, expenses and savings** in an organized way.

> **Internship Project 01**
> **Mentor:** Ms. Khushi Solanki
> **Duration:** 151 days (01-Jan-2026 to 31-May-2026)
> **Team size:** 4
> **My role:** Frontend Developer

---

## Features

- **Dashboard**: balance, total income, total expenses and savings rate at a glance, plus recent transactions and top spending categories.
- **Transaction tracking**: add income or expenses with amount, category, date and an optional note.
- **Categories**: separate category lists for income (Salary, Freelance...) and expenses (Food, Rent, Travel...).
- **Transaction history**: search, filter by type or category, and delete entries.
- **Analysis with bar charts**:
  - Income vs expense for the last 6 months
  - Expenses by category
- **Saved automatically** in the browser (localStorage), so data stays after refresh.
- **Responsive design** that works on mobile and desktop.
- **Sample data** button to try the app quickly.

## Tech Stack

| Part      | Technology                     |
| --------- | ------------------------------ |
| Structure | HTML5                          |
| Styling   | CSS3 (Flexbox and Grid)        |
| Logic     | JavaScript (vanilla, no build) |
| Charts    | Chart.js (loaded from CDN)     |

## Project Structure

```
finwing/
├── index.html      # page structure
├── css/
│   └── style.css   # all styles
├── js/
│   └── app.js      # all app logic
└── README.md
```

## How to Run

No installation needed.

1. Download or clone the project.
2. Open `index.html` in any browser.

Internet is needed once to load the font and Chart.js.

Or clone from GitHub:

```bash
git clone https://github.com/BhagyashriChatakwar/Finwing-Finance-Management-.git
cd finwing
```

## How to Use

1. Go to **Transactions** and click **Load sample data** to see the app with demo data, or add your own.
2. Open **Dashboard** for the overview.
3. Open **Analysis** to see the bar charts.

## Upload to GitHub

```bash
git init
git add .
git commit -m "Add FINWING finance management app"
git branch -M main
git remote add origin https://github.com/<your-username>/finwing.git
git push -u origin main
```

## Future Improvements

- Login and cloud database (Firebase or Node.js backend)
- Monthly budget limits with alerts
- Export transactions to CSV
- Dark mode

## My Contribution (Frontend)

- Built the dashboard layout and summary cards
- Created the transaction form with category handling
- Built the transaction history with search and filters
- Added bar charts for income and expense analysis
- Made the interface responsive for mobile screens
