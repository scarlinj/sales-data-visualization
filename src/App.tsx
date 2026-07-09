/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import { useState, useMemo, useEffect } from "react";
import { motion } from "motion/react";
import { ordersData } from "./data";
import { ViewTab, Order } from "./types";
import { MetricCard } from "./components/MetricCard";
import { OverviewTabContent } from "./components/OverviewTabContent";
import { ProductsTabContent } from "./components/ProductsTabContent";
import { TrendsTabContent } from "./components/TrendsTabContent";
import { PaymentsTabContent } from "./components/PaymentsTabContent";
import { TransactionsTabContent } from "./components/TransactionsTabContent";
import { DataUploader } from "./components/DataUploader";
import { filterOrders, formatCurrency } from "./utils";
import {
  DollarSign,
  ShoppingBag,
  TrendingUp,
  SlidersHorizontal,
  RotateCcw,
  Package,
  Calendar,
  Wallet,
  Coins,
  ShieldCheck,
  CreditCard,
  Percent,
  Database,
} from "lucide-react";

export default function App() {
  // Manage uploaded data sources
  const [includeBaseline, setIncludeBaseline] = useState<boolean>(() => {
    try {
      const saved = localStorage.getItem("dashboard_include_baseline");
      return saved !== null ? JSON.parse(saved) : true;
    } catch (e) {
      return true;
    }
  });

  interface CustomSheet {
    name: string;
    size: string;
    count: number;
    date: string;
    data: Order[];
  }

  const [customSheets, setCustomSheets] = useState<CustomSheet[]>(() => {
    try {
      const saved = localStorage.getItem("dashboard_custom_sheets");
      return saved !== null ? JSON.parse(saved) : [];
    } catch (e) {
      return [];
    }
  });

  const [showUploader, setShowUploader] = useState(false);

  // Computed combined orders list
  const orders = useMemo(() => {
    let list: Order[] = includeBaseline ? [...ordersData] : [];
    customSheets.forEach((sh) => {
      list = [...list, ...sh.data];
    });
    return list;
  }, [includeBaseline, customSheets]);

  // Compute bounds of active loaded orders to adapt slider ranges
  const dataBounds = useMemo(() => {
    if (orders.length === 0) {
      return {
        minDate: "2025-08-15",
        maxDate: "2025-10-07",
        maxPrice: 200,
      };
    }
    let minD = orders[0].date;
    let maxD = orders[0].date;
    let maxP = orders[0].price;

    orders.forEach((o) => {
      if (o.date && o.date < minD) minD = o.date;
      if (o.date && o.date > maxD) maxD = o.date;
      if (o.price && o.price > maxP) maxP = o.price;
    });

    return {
      minDate: minD || "2025-08-15",
      maxDate: maxD || "2025-10-07",
      maxPrice: Math.ceil(maxP) || 200,
    };
  }, [orders]);

  // Save custom configurations
  const handleToggleBaseline = (val: boolean) => {
    setIncludeBaseline(val);
    localStorage.setItem("dashboard_include_baseline", JSON.stringify(val));
  };

  const handleAddSheet = (sheet: CustomSheet) => {
    const updated = [...customSheets, sheet];
    setCustomSheets(updated);
    localStorage.setItem("dashboard_custom_sheets", JSON.stringify(updated));
  };

  const handleRemoveSheet = (index: number) => {
    const updated = customSheets.filter((_, i) => i !== index);
    setCustomSheets(updated);
    localStorage.setItem("dashboard_custom_sheets", JSON.stringify(updated));
  };

  const handleOverwriteAll = (sheets: CustomSheet[]) => {
    setCustomSheets(sheets);
    localStorage.setItem("dashboard_custom_sheets", JSON.stringify(sheets));
  };

  // Global Filter States
  const [search, setSearch] = useState("");
  const [paymentMethod, setPaymentMethod] = useState("All");
  const [minPrice, setMinPrice] = useState(0);
  const [maxPrice, setMaxPrice] = useState(200);
  const [startDate, setStartDate] = useState("2025-08-15");
  const [endDate, setEndDate] = useState("2025-10-07");

  // View control
  const [activeTab, setActiveTab] = useState<ViewTab>("overview");
  const [showFilters, setShowFilters] = useState(false);

  // Filter orders dynamically based on filter states
  const filteredOrders = useMemo(() => {
    return filterOrders(orders, search, paymentMethod, minPrice, maxPrice, startDate, endDate);
  }, [orders, search, paymentMethod, minPrice, maxPrice, startDate, endDate]);

  // We reset slider bounds whenever orders dataset changes
  useEffect(() => {
    setMinPrice(0);
    setMaxPrice(dataBounds.maxPrice);
    setStartDate(dataBounds.minDate);
    setEndDate(dataBounds.maxDate);
  }, [orders, dataBounds.minDate, dataBounds.maxDate, dataBounds.maxPrice]);

  // Metric computations based on filtered set
  const metrics = useMemo(() => {
    const totalSales = filteredOrders.reduce((sum, o) => sum + o.price, 0);
    const itemsCount = filteredOrders.length;

    // Unique order number count
    const uniqueOrderIds = new Set(filteredOrders.map((o) => o.id));
    const uniqueOrdersCount = uniqueOrderIds.size;

    // Average order spend (AOV)
    const averageOrderValue = uniqueOrdersCount > 0 ? totalSales / uniqueOrdersCount : 0;

    // Most popular product
    const productCounts: { [key: string]: number } = {};
    filteredOrders.forEach((o) => {
      productCounts[o.product] = (productCounts[o.product] || 0) + 1;
    });

    let topProduct = "None";
    let maxCount = -1;
    Object.entries(productCounts).forEach(([prod, count]) => {
      if (count > maxCount) {
        maxCount = count;
        topProduct = prod;
      }
    });

    return {
      totalSales: Math.round(totalSales * 100) / 100,
      itemsCount,
      uniqueOrdersCount,
      averageOrderValue: Math.round(averageOrderValue * 100) / 100,
      topProduct: topProduct.length > 25 ? topProduct.substring(0, 25) + "..." : topProduct,
    };
  }, [filteredOrders]);

  // Reset filters to defaults
  const handleResetFilters = () => {
    setSearch("");
    setPaymentMethod("All");
    setMinPrice(0);
    setMaxPrice(dataBounds.maxPrice);
    setStartDate(dataBounds.minDate);
    setEndDate(dataBounds.maxDate);
  };

  const isFilterActive = useMemo(() => {
    return (
      search !== "" ||
      paymentMethod !== "All" ||
      minPrice !== 0 ||
      maxPrice !== dataBounds.maxPrice ||
      startDate !== dataBounds.minDate ||
      endDate !== dataBounds.maxDate
    );
  }, [search, paymentMethod, minPrice, maxPrice, startDate, endDate, dataBounds]);

  return (
    <div className="min-h-screen bg-slate-950 text-slate-100 flex flex-col font-sans">
      {/* Visual Navigation Bar */}
      <header className="sticky top-0 z-40 bg-slate-900/95 backdrop-blur-md border-b border-slate-800/80 shadow-xs">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 h-16 flex justify-between items-center">
          <div className="flex items-center gap-3">
            <div className="w-9 h-9 bg-indigo-600 rounded-xl flex items-center justify-center text-white shadow-sm shadow-indigo-900/50">
              <TrendingUp className="w-5 h-5 stroke-[2.5]" />
            </div>
            <div>
              <h1 className="text-base font-extrabold text-slate-50 tracking-tight leading-none">
                Interactive Sales Dashboard
              </h1>
              <p className="text-[10px] text-slate-500 font-semibold uppercase tracking-wider mt-1">
                Unified Ledger Diagnostics
              </p>
            </div>
          </div>

          <div className="flex items-center gap-2">
            <button
              onClick={() => setShowUploader(!showUploader)}
              className={`flex items-center gap-2 px-3.5 py-1.5 rounded-lg text-xs font-semibold border transition-all cursor-pointer ${
                showUploader || customSheets.length > 0
                  ? "bg-emerald-950/60 border-emerald-800/80 text-emerald-300 shadow-xs"
                  : "bg-slate-900 border-slate-800 text-slate-300 hover:bg-slate-800"
              }`}
            >
              <Database className="w-3.5 h-3.5" />
              <span>Manage Data</span>
              {customSheets.length > 0 && (
                <span className="bg-emerald-500 text-white text-[10px] font-extrabold px-1.5 py-0.5 rounded-full leading-none">
                  {customSheets.length}
                </span>
              )}
            </button>

            <button
              onClick={() => setShowFilters(!showFilters)}
              className={`flex items-center gap-2 px-3.5 py-1.5 rounded-lg text-xs font-semibold border transition-all cursor-pointer ${
                showFilters || isFilterActive
                  ? "bg-indigo-950/60 border-indigo-800/80 text-indigo-300 shadow-xs"
                  : "bg-slate-900 border-slate-800 text-slate-300 hover:bg-slate-800"
              }`}
            >
              <SlidersHorizontal className="w-3.5 h-3.5" />
              <span>Filters</span>
              {isFilterActive && (
                <span className="w-1.5 h-1.5 rounded-full bg-indigo-500 animate-ping" />
              )}
            </button>

            {isFilterActive && (
              <button
                onClick={handleResetFilters}
                className="p-2 bg-slate-900 hover:bg-slate-800 border border-slate-800 text-slate-400 hover:text-slate-200 rounded-lg transition-colors cursor-pointer"
                title="Reset all filters"
              >
                <RotateCcw className="w-3.5 h-3.5" />
              </button>
            )}
          </div>
        </div>
      </header>

      {/* Main Container */}
      <main className="flex-1 max-w-7xl w-full mx-auto p-4 sm:p-6 lg:p-8 space-y-6">
        {/* Expanded Sliders & Filters Section */}
        {showFilters && (
          <motion.div
            initial={{ opacity: 0, height: 0 }}
            animate={{ opacity: 1, height: "auto" }}
            className="bg-slate-900 border border-slate-800/80 rounded-xl p-5 shadow-sm space-y-4 overflow-hidden"
          >
            <div className="flex justify-between items-center border-b border-slate-800/60 pb-3">
              <h3 className="font-bold text-slate-200 text-xs uppercase tracking-wider flex items-center gap-1.5">
                <SlidersHorizontal className="w-4 h-4 text-indigo-400" />
                Diagnostic Filter Deck
              </h3>
              <span className="text-[10px] bg-slate-800 font-bold text-slate-400 px-2 py-0.5 rounded">
                Active criteria matches: {filteredOrders.length} / {orders.length} records
              </span>
            </div>

            <div className="grid grid-cols-1 md:grid-cols-4 gap-4 text-xs">
              {/* Product keyword search */}
              <div className="space-y-1.5">
                <label className="font-semibold text-slate-400">Text Search</label>
                <input
                  type="text"
                  placeholder="Keyword or Order Number..."
                  value={search}
                  onChange={(e) => setSearch(e.target.value)}
                  className="w-full px-3 py-1.5 bg-slate-950 border border-slate-800 rounded-lg focus:outline-none focus:ring-2 focus:ring-indigo-500/20 focus:border-indigo-500 transition-colors placeholder:text-slate-600 text-xs font-medium text-slate-200"
                />
              </div>

              {/* Payment Method */}
              <div className="space-y-1.5">
                <label className="font-semibold text-slate-400">Payment Channel</label>
                <select
                  value={paymentMethod}
                  onChange={(e) => setPaymentMethod(e.target.value)}
                  className="w-full px-3 py-1.5 bg-slate-950 border border-slate-800 rounded-lg focus:outline-none focus:ring-2 focus:ring-indigo-500/20 focus:border-indigo-500 transition-colors text-xs font-medium text-slate-200"
                >
                  <option value="All">All Methods</option>
                  <option value="Credit Card">Credit Card</option>
                  <option value="Debit Card">Debit Card</option>
                  <option value="eWallet">eWallet</option>
                  <option value="Cash">Cash</option>
                </select>
              </div>

              {/* Start Date */}
              <div className="space-y-1.5">
                <label className="font-semibold text-slate-400 flex items-center gap-1">
                  <Calendar className="w-3.5 h-3.5 text-slate-500" /> Start Date
                </label>
                <input
                  type="date"
                  min={dataBounds.minDate}
                  max={dataBounds.maxDate}
                  value={startDate}
                  onChange={(e) => setStartDate(e.target.value)}
                  className="w-full px-3 py-1.5 bg-slate-950 border border-slate-800 rounded-lg focus:outline-none focus:ring-2 focus:ring-indigo-500/20 focus:border-indigo-500 transition-colors text-xs font-medium text-slate-200"
                />
              </div>

              {/* End Date */}
              <div className="space-y-1.5">
                <label className="font-semibold text-slate-400 flex items-center gap-1">
                  <Calendar className="w-3.5 h-3.5 text-slate-500" /> End Date
                </label>
                <input
                  type="date"
                  min={dataBounds.minDate}
                  max={dataBounds.maxDate}
                  value={endDate}
                  onChange={(e) => setEndDate(e.target.value)}
                  className="w-full px-3 py-1.5 bg-slate-950 border border-slate-800 rounded-lg focus:outline-none focus:ring-2 focus:ring-indigo-500/20 focus:border-indigo-500 transition-colors text-xs font-medium text-slate-200"
                />
              </div>
            </div>

            {/* Price Slider Filters */}
            <div className="grid grid-cols-1 md:grid-cols-2 gap-4 pt-2">
              <div className="space-y-1.5">
                <div className="flex justify-between items-center text-xs">
                  <label className="font-semibold text-slate-400">Minimum Price</label>
                  <span className="font-bold text-slate-300">{formatCurrency(minPrice)}</span>
                </div>
                <input
                  type="range"
                  min="0"
                  max={dataBounds.maxPrice}
                  step={dataBounds.maxPrice > 1000 ? 50 : dataBounds.maxPrice > 500 ? 10 : 5}
                  value={minPrice}
                  onChange={(e) => setMinPrice(Number(e.target.value))}
                  className="w-full h-1.5 bg-slate-800 rounded-lg appearance-none cursor-pointer accent-indigo-500"
                />
              </div>

              <div className="space-y-1.5">
                <div className="flex justify-between items-center text-xs">
                  <label className="font-semibold text-slate-400">Maximum Price</label>
                  <span className="font-bold text-slate-300">{formatCurrency(maxPrice)}</span>
                </div>
                <input
                  type="range"
                  min="0"
                  max={dataBounds.maxPrice}
                  step={dataBounds.maxPrice > 1000 ? 50 : dataBounds.maxPrice > 500 ? 10 : 5}
                  value={maxPrice}
                  onChange={(e) => setMaxPrice(Number(e.target.value))}
                  className="w-full h-1.5 bg-slate-800 rounded-lg appearance-none cursor-pointer accent-indigo-500"
                />
              </div>
            </div>
          </motion.div>
        )}

        {showUploader && (
          <motion.div
            initial={{ opacity: 0, height: 0 }}
            animate={{ opacity: 1, height: "auto" }}
            className="overflow-hidden"
          >
            <DataUploader
              customSheets={customSheets}
              onAddSheet={handleAddSheet}
              onRemoveSheet={handleRemoveSheet}
              includeBaseline={includeBaseline}
              onToggleBaseline={handleToggleBaseline}
              onOverwriteAll={handleOverwriteAll}
            />
          </motion.div>
        )}

        {/* Global KPIs Panel */}
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
          <MetricCard
            title="Sales Volume"
            value={formatCurrency(metrics.totalSales)}
            icon={<DollarSign className="w-5 h-5 text-indigo-500" />}
            color="bg-indigo-500"
            trend={{ value: 14.8, isPositive: true, label: "vs forecast baseline" }}
          />
          <MetricCard
            title="Unique Orders"
            value={`${metrics.uniqueOrdersCount} receipts`}
            icon={<ShoppingBag className="w-5 h-5 text-emerald-500" />}
            color="bg-emerald-500"
            trend={{ value: 9.3, isPositive: true, label: "vs trailing month" }}
          />
          <MetricCard
            title="Items Checked Out"
            value={`${metrics.itemsCount} products`}
            icon={<Package className="w-5 h-5 text-amber-500" />}
            color="bg-amber-500"
            trend={{ value: 11.2, isPositive: true, label: "volume density" }}
          />
          <MetricCard
            title="Average Order Value"
            value={formatCurrency(metrics.averageOrderValue)}
            icon={<Percent className="w-5 h-5 text-pink-500" />}
            color="bg-pink-500"
            trend={{ value: 2.1, isPositive: false, label: "basket change" }}
          />
        </div>

        {/* Diagnostic Tabs Navigation */}
        <div className="border-b border-slate-800/80">
          <nav className="flex flex-wrap -mb-px gap-6" aria-label="Tabs">
            {[
              { id: "overview", label: "Overview Summary" },
              { id: "products", label: "Product Analytics" },
              { id: "trends", label: "Trends & Days" },
              { id: "payments", label: "Payments Flow" },
              { id: "transactions", label: "Transactions Explorer" },
            ].map((tab) => (
              <button
                key={tab.id}
                onClick={() => setActiveTab(tab.id as ViewTab)}
                className={`py-4 px-1 border-b-2 font-bold text-xs tracking-tight uppercase whitespace-nowrap transition-all relative cursor-pointer ${
                  activeTab === tab.id
                    ? "border-indigo-500 text-indigo-400"
                    : "border-transparent text-slate-500 hover:text-slate-300"
                }`}
              >
                {tab.label}
                {activeTab === tab.id && (
                  <motion.div
                    layoutId="activeTabIndicator"
                    className="absolute bottom-0 left-0 right-0 h-0.5 bg-indigo-500"
                  />
                )}
              </button>
            ))}
          </nav>
        </div>

        {/* Tab Contents Frame */}
        <div className="min-h-[400px]">
          {filteredOrders.length === 0 ? (
            <div className="bg-slate-900 border border-slate-800/80 rounded-xl p-16 text-center shadow-sm">
              <Package className="w-16 h-16 text-slate-700 stroke-1 mx-auto mb-4" />
              <h3 className="text-base font-bold text-slate-200">No active matching ledger data</h3>
              <p className="text-xs text-slate-500 mt-1 max-w-md mx-auto">
                No orders match your chosen filters. Press the reset button in the header or modify parameters to restore datasets.
              </p>
              <button
                onClick={handleResetFilters}
                className="mt-4 px-4 py-2 bg-indigo-600 hover:bg-indigo-700 text-white text-xs font-semibold rounded-lg shadow-xs hover:shadow-sm transition-all cursor-pointer"
              >
                Reset Diagnostic Filters
              </button>
            </div>
          ) : (
            <div className="outline-none">
              {activeTab === "overview" && (
                <OverviewTabContent filteredOrders={filteredOrders} allOrders={orders} />
              )}
              {activeTab === "products" && <ProductsTabContent filteredOrders={filteredOrders} />}
              {activeTab === "trends" && <TrendsTabContent filteredOrders={filteredOrders} />}
              {activeTab === "payments" && <PaymentsTabContent filteredOrders={filteredOrders} />}
              {activeTab === "transactions" && (
                <TransactionsTabContent filteredOrders={filteredOrders} />
              )}
            </div>
          )}
        </div>
      </main>

      {/* Humble Footer */}
      <footer className="bg-slate-900 border-t border-slate-800/80 py-6 mt-12">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 flex flex-col sm:flex-row justify-between items-center text-xs text-slate-500 font-medium">
          <span>Sales & Orders Interactive Visualization Dashboard</span>
          <span className="mt-2 sm:mt-0 flex items-center gap-1.5">
            <ShieldCheck className="w-4 h-4 text-emerald-500" /> Fully Local Client Sandboxed Engine
          </span>
        </div>
      </footer>
    </div>
  );
}