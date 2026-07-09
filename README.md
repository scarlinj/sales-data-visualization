# 📊 Sales & Orders Interactive Visualization Dashboard

A highly polished, premium sales and order intelligence center. Built using **React (Vite) + Tailwind CSS**, featuring fluid motion animations via **Framer Motion** and fully responsive data visualizations with **Recharts**.

You can find the app [here](https://interactive-sales-and-orders-dashboard-389764326497.us-east1.run.app).

![Image of the homepage](./Sales%20Dashboard.png)

---

## 🔍 Ways to Uncover Data Insights
This interactive application goes beyond static data display, offering multiple distinct channels to mine raw ledger files and unlock actionable business intelligence:

1. **Dynamic Global Filters**: Filter datasets in real-time across the header navigation. Adjust start/end dates, choose specific product categories, or filter by payment methods to see all tabs and calculations update instantly.
2. **Interactive Chart Drilling**: On the **Products Tab**, click on any bar in the comparison chart to instantly focus the side-panel details, surfacing deep contribution percentages and purchase metrics.
3. **Automated Data Insights Engine**: Located on the **Overview Tab**, this rules-based intelligence system continuously monitors active filtered states to surface top-margin performers, transaction density records, and dominant payment channels.
4. **Time & Weekday Density Analysis**: Navigate to the **Trends Tab** to pinpoint which days of the week experience the highest consumer demand and observe the cumulative revenue trajectory curve.
5. **Granular Receipt Drawer & Anomaly Flagging**: Drill down to single invoices on the **Transactions Tab**. Inspect estimated tax breakdowns, copy secure identifiers, print transaction reports, or flag potential anomalies which visually updates the main ledger.

---

## 🗂️ Detailed Tab Overview

### 1. 📈 Overview Summary
Your centralized operations control screen:
* **Interactive KPI Cards**: Real-time snapshot metrics of **Total Revenue**, **Average Order Value (AOV)**, **Total Transactions**, and **Active Products** with dynamic percentage trend lines.
* **Revenue Timeline Chart**: An elegant, shaded Area Chart detailing day-by-day sales velocity across the selected date range.

* **Payment Share Distribution**: A circular Pie Chart dividing checkout shares.
* **Top Products Leaderboard**: Quick view of best-selling inventory lines, equipped with animated visual progress bars mapping relative volume.
* **Automated Data Insights**: A clean advisory panel that surfaces key patterns in the current slice (such as highest ticket items, dominant payment methods, and transaction density).

### 2. 🏷️ Products Tab
A deep dive into your product catalog:
* **Product Search & Quick Sorting**: Instantly search for any catalog item or sort the leaderboard table by Units Sold, Total Revenue, or Average Price.
* **Product Revenue Comparison Chart**: A custom bar visualization. Click on any product bar to load its focus profile.
* **Product Catalog Leaderboard**: Comprehensive list of units sold, total revenue, and average pricing per item.
* **Product Focus Panel**: Active sidebar that renders individual item metrics, category-wide revenue contribution percentages, basket averages, and the preferred payment method for that specific line.

### 3. 📅 Trends Tab
Time-based diagnostics to evaluate revenue performance:
* **Weekday Revenue Density**: A Bar Chart distributing cumulative spending across weekdays (Monday through Sunday) to evaluate weekday vs. weekend performance.
* **Cumulative Revenue Curve**: A sleek, high-precision Line Chart mapping progressive cash flow over the selected date range.
![Image of the Revenue Timeline Chart](./Activity%20Overview.png)
* **Time Period Diagnostics**: Key indicators highlighting the number of active trading days, average daily intake value, and single-day peak sales records.

### 4. 💳 Payments Tab
Checkout channel analysis and customer transaction behavior:
* **Payment Channel Cards**: Detailed cards for each checkout method (Credit Card, Debit Card, eWallet, Cash) displaying total volume, average spend, and transaction frequencies.
* **Volume Comparison Chart**: Clean bar comparison highlighting leading transaction channels.
* **Transaction Count Share**: Pie chart detailing purchase frequency shares.

### 5. 🧾 Transactions Tab
A secure and interactive ledger console:
* **Comprehensive Search & Pagination**: Quickly filter transactions by ID or product names and navigate records with smooth pagination controls.
* **Multi-Column Table Sorting**: Order transactions by invoice ID, product line, date, amount, or checkout method.
* **Export Ledger to CSV**: Instantly compile and download the active dataset in CSV format.
* **Interactive Receipt Drawer**: Select any transaction to open a digital receipt featuring:
  * **Tax Breakdowns**: Automated estimation of VAT/Sales tax (8.5% est) and projected ledger impacts.
  * **Print Queue Simulation**: Send a transaction to print with real-time UI notification feedback.
  * **Anomaly Flagging**: Use the visual flag toggle to mark unusual transactions, instantly adding visual flag icons to the primary ledger grid.
  * **Secure Copying**: Copy long-form transaction identifiers to your clipboard.

---

## 🛠️ Technology Stack
* **Framework**: React 18+ (Vite)
* **Styling**: Tailwind CSS
* **Animations**: Framer Motion (`motion/react`)
* **Visualization**: Recharts & Lucide Icons

---

## 📂 Dynamic Spreadsheet Upload & Ledger Integration
The dashboard features an enterprise-grade spreadsheet ingestion tool designed to support custom business data with zero server-side exposure:

* **Manage Data Panel**: Toggleable from the header. Allows users to drag & drop or select **CSV** and **JSON** files to feed directly into the visualization engines.
![Image of the Manage Data Panel](./Upload%20Files.png)
* **Auto-Detect Headers**: Automatically finds critical attributes (Order ID, Product Name, Price/Amount, Date, Payment Method) using advanced fuzzy string matcher synonyms.
* **Smart Column Mapper**: If column headers differ, a manual drop-down selector guides users to match fields. Surfaces a live 3-row data preview instantly.
* **Storage Resilience**: Custom spreadsheets are saved directly inside `localStorage` (offline-first). Refreshes and subsequent sessions retain your custom files.
* **Source Management**: Option to toggle the "Static Baseline Set" on/off or delete individual files, automatically adjusting date/price bounds across all tabs dynamically.
