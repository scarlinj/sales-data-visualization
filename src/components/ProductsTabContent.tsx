import React, { useState, useMemo } from "react";
import { motion, AnimatePresence } from "motion/react";
import {
  BarChart,
  Bar,
  XAxis,
  YAxis,
  CartesianGrid,
  Tooltip,
  ResponsiveContainer,
  Cell,
} from "recharts";
import { Order } from "../types";
import { getProductStats, ProductStat, formatCurrency } from "../utils";
import { Search, ArrowUpDown, Tag, Percent, ShoppingBag, DollarSign } from "lucide-react";

interface ProductsTabContentProps {
  filteredOrders: Order[];
}

export const ProductsTabContent: React.FC<ProductsTabContentProps> = ({ filteredOrders }) => {
  const [searchQuery, setSearchQuery] = useState("");
  const [sortBy, setSortBy] = useState<"revenue" | "units" | "avgPrice">("revenue");
  const [sortOrder, setSortOrder] = useState<"asc" | "desc">("desc");
  const [selectedProduct, setSelectedProduct] = useState<string | null>(null);

  const productStats = useMemo(() => {
    return getProductStats(filteredOrders);
  }, [filteredOrders]);

  // Filter and sort the products stats
  const processedProducts = useMemo(() => {
    return productStats
      .filter((p) => p.name.toLowerCase().includes(searchQuery.toLowerCase()))
      .sort((a, b) => {
        let valA = a[sortBy];
        let valB = b[sortBy];
        if (sortOrder === "asc") {
          return valA > valB ? 1 : -1;
        } else {
          return valA < valB ? 1 : -1;
        }
      });
  }, [productStats, searchQuery, sortBy, sortOrder]);

  // Automatically select the first product if none is selected
  const activeProduct = useMemo(() => {
    if (selectedProduct) {
      const match = processedProducts.find((p) => p.name === selectedProduct);
      if (match) return match;
    }
    return processedProducts[0] || null;
  }, [processedProducts, selectedProduct]);

  const toggleSort = (field: "revenue" | "units" | "avgPrice") => {
    if (sortBy === field) {
      setSortOrder(sortOrder === "desc" ? "asc" : "desc");
    } else {
      setSortBy(field);
      setSortOrder("desc");
    }
  };

  const handleBarClick = (data: any) => {
    if (data && data.activePayload && data.activePayload.length) {
      setSelectedProduct(data.activePayload[0].payload.name);
    }
  };

  const CustomBarTooltip = ({ active, payload }: any) => {
    if (active && payload && payload.length) {
      const data = payload[0].payload;
      return (
        <div className="bg-slate-900/95 text-white p-3 rounded-lg border border-slate-800 shadow-xl text-xs backdrop-blur-sm">
          <p className="font-bold text-slate-200">{data.name}</p>
          <div className="flex flex-col gap-1 mt-1 text-slate-300">
            <span>Total Revenue: <strong className="text-emerald-300">{formatCurrency(data.revenue)}</strong></span>
            <span>Quantity Sold: <strong className="text-indigo-300">{data.units} units</strong></span>
            <span>Avg Unit Price: <strong className="text-amber-300">{formatCurrency(data.avgPrice)}</strong></span>
          </div>
        </div>
      );
    }
    return null;
  };

  return (
    <div className="space-y-6">
      {/* Search and Quick Filters */}
      <div className="flex flex-col md:flex-row gap-4 justify-between items-center bg-slate-900 p-4 rounded-xl border border-slate-800 shadow-sm">
        <div className="relative w-full md:w-80">
          <span className="absolute inset-y-0 left-0 flex items-center pl-3 text-slate-500">
            <Search className="w-4 h-4" />
          </span>
          <input
            type="text"
            placeholder="Search products..."
            value={searchQuery}
            onChange={(e) => setSearchQuery(e.target.value)}
            className="w-full pl-9 pr-4 py-2 text-sm bg-slate-950 border border-slate-800 rounded-lg focus:outline-none focus:ring-2 focus:ring-indigo-500/20 focus:border-indigo-500 transition-colors placeholder:text-slate-600 text-slate-200"
          />
        </div>
        <div className="flex items-center gap-2 text-xs text-slate-500">
          <span>Sorting by:</span>
          <span className="font-semibold text-slate-300 capitalize">
            {sortBy === "avgPrice" ? "Average Price" : sortBy} ({sortOrder})
          </span>
        </div>
      </div>

      {/* Main product visualization chart */}
      <motion.div
        initial={{ opacity: 0, y: 15 }}
        animate={{ opacity: 1, y: 0 }}
        className="bg-slate-900 rounded-xl border border-slate-800 p-6 shadow-sm flex flex-col h-[320px]"
      >
        <div className="mb-4">
          <h3 className="font-bold text-slate-100 flex items-center gap-1.5">
            <Tag className="w-5 h-5 text-indigo-400" />
            Product Revenue Comparison
          </h3>
          <p className="text-xs text-slate-500 mt-0.5">
            Compare total revenue across each catalog item (click bars to view deep insights)
          </p>
        </div>

        <div className="flex-1 w-full min-h-[200px]">
          {processedProducts.length === 0 ? (
            <div className="h-full flex items-center justify-center text-slate-500 text-sm">
              No matching products.
            </div>
          ) : (
            <ResponsiveContainer width="100%" height="100%">
              <BarChart
                data={processedProducts.slice(0, 8)}
                onClick={handleBarClick}
                margin={{ top: 10, right: 10, left: -20, bottom: 0 }}
              >
                <CartesianGrid strokeDasharray="3 3" vertical={false} stroke="#1e293b" />
                <XAxis
                  dataKey="name"
                  tickLine={false}
                  axisLine={false}
                  tickFormatter={(val) => (val.length > 15 ? val.substring(0, 15) + "..." : val)}
                  tick={{ fill: "#94a3b8", fontSize: 9, fontWeight: 500 }}
                />
                <YAxis
                  tickLine={false}
                  axisLine={false}
                  tick={{ fill: "#94a3b8", fontSize: 10, fontWeight: 500 }}
                />
                <Tooltip content={<CustomBarTooltip />} cursor={{ fill: "rgba(255, 255, 255, 0.05)" }} />
                <Bar dataKey="revenue" radius={[4, 4, 0, 0]} barSize={40}>
                  {processedProducts.slice(0, 8).map((entry, index) => (
                    <Cell
                      key={`cell-${index}`}
                      fill={entry.name === activeProduct?.name ? "#4f46e5" : "#818cf8"}
                      className="cursor-pointer hover:opacity-90 transition-opacity"
                    />
                  ))}
                </Bar>
              </BarChart>
            </ResponsiveContainer>
          )}
        </div>
      </motion.div>

      {/* Grid of Product list & Detail View */}
      <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
        {/* Products Table */}
        <div className="bg-slate-900 rounded-xl border border-slate-800 shadow-sm lg:col-span-2 overflow-hidden flex flex-col">
          <div className="p-5 border-b border-slate-800/60 flex justify-between items-center bg-slate-950/40">
            <h3 className="font-bold text-slate-100 text-sm">Product catalog leaderboard</h3>
            <span className="text-xs text-slate-500 font-medium">
              Showing {processedProducts.length} items
            </span>
          </div>

          <div className="overflow-x-auto">
            <table className="w-full text-left border-collapse">
              <thead>
                <tr className="border-b border-slate-800 text-slate-500 text-[10px] font-bold uppercase tracking-wider bg-slate-950/20">
                  <th className="p-4 pl-6">Product</th>
                  <th className="p-4 text-right cursor-pointer hover:bg-slate-800 select-none transition-colors" onClick={() => toggleSort("units")}>
                    <span className="flex items-center justify-end gap-1">
                      Units sold <ArrowUpDown className="w-3 h-3 text-slate-500" />
                    </span>
                  </th>
                  <th className="p-4 text-right cursor-pointer hover:bg-slate-800 select-none transition-colors" onClick={() => toggleSort("revenue")}>
                    <span className="flex items-center justify-end gap-1">
                      Total Revenue <ArrowUpDown className="w-3 h-3 text-slate-500" />
                    </span>
                  </th>
                  <th className="p-4 text-right cursor-pointer hover:bg-slate-800 select-none transition-colors" onClick={() => toggleSort("avgPrice")}>
                    <span className="flex items-center justify-end gap-1">
                      Avg Price <ArrowUpDown className="w-3 h-3 text-slate-500" />
                    </span>
                  </th>
                </tr>
              </thead>
              <tbody className="divide-y divide-slate-800/40">
                {processedProducts.length === 0 ? (
                  <tr>
                    <td colSpan={4} className="p-8 text-center text-slate-500 text-sm">
                      No matching items.
                    </td>
                  </tr>
                ) : (
                  processedProducts.map((p) => (
                    <motion.tr
                      key={p.name}
                      layoutId={`row-${p.name}`}
                      onClick={() => setSelectedProduct(p.name)}
                      className={`group cursor-pointer text-xs transition-colors hover:bg-slate-800/40 ${
                        p.name === activeProduct?.name ? "bg-indigo-950/30" : ""
                      }`}
                    >
                      <td className="p-4 pl-6 font-semibold text-slate-300 group-hover:text-indigo-400 transition-colors">
                        {p.name}
                      </td>
                      <td className="p-4 text-right font-medium text-slate-400">
                        {p.units}
                      </td>
                      <td className="p-4 text-right font-bold text-slate-100">
                        {formatCurrency(p.revenue)}
                      </td>
                      <td className="p-4 text-right font-medium text-slate-400">
                        {formatCurrency(p.avgPrice)}
                      </td>
                    </motion.tr>
                  ))
                )}
              </tbody>
            </table>
          </div>
        </div>

        {/* Product Focus Card */}
        <div className="bg-slate-900 rounded-xl border border-slate-800 p-6 flex flex-col justify-between h-full min-h-[350px]">
          <AnimatePresence mode="wait">
            {activeProduct ? (
              <motion.div
                key={activeProduct.name}
                initial={{ opacity: 0, scale: 0.96 }}
                animate={{ opacity: 1, scale: 1 }}
                exit={{ opacity: 0, scale: 0.96 }}
                className="space-y-6"
              >
                <div>
                  <span className="text-[10px] uppercase font-bold tracking-wider text-indigo-400 bg-indigo-950/60 px-2.5 py-1 rounded-full border border-indigo-900/50">
                    Product Focus Panel
                  </span>
                  <h4 className="text-base font-bold text-slate-100 mt-2.5 leading-tight">
                    {activeProduct.name}
                  </h4>
                  <p className="text-xs text-slate-500 mt-1">
                    Granular performance data for this product line
                  </p>
                </div>

                {/* KPI Sub Grid */}
                <div className="grid grid-cols-2 gap-4">
                  <div className="bg-slate-950 p-4 rounded-lg border border-slate-800 shadow-sm">
                    <span className="text-[10px] text-slate-500 font-semibold uppercase block">
                      Revenue Generated
                    </span>
                    <span className="text-base font-extrabold text-slate-100 mt-1 block">
                      {formatCurrency(activeProduct.revenue)}
                    </span>
                  </div>
                  <div className="bg-slate-950 p-4 rounded-lg border border-slate-800 shadow-sm">
                    <span className="text-[10px] text-slate-500 font-semibold uppercase block">
                      Total Units Sold
                    </span>
                    <span className="text-base font-extrabold text-slate-100 mt-1 block">
                      {activeProduct.units} units
                    </span>
                  </div>
                </div>

                {/* Additional Insight Items */}
                <div className="space-y-3 pt-2">
                  <div className="flex justify-between items-center text-xs border-b border-slate-800 pb-2.5">
                    <span className="text-slate-400 flex items-center gap-1.5 font-medium">
                      <Percent className="w-3.5 h-3.5 text-indigo-400" />
                      Revenue Contribution
                    </span>
                    <span className="font-bold text-slate-200">
                      {(
                        (activeProduct.revenue /
                          filteredOrders.reduce((sum, o) => sum + o.price, 0)) *
                        100
                      ).toFixed(1)}
                      %
                    </span>
                  </div>

                  <div className="flex justify-between items-center text-xs border-b border-slate-800 pb-2.5">
                    <span className="text-slate-400 flex items-center gap-1.5 font-medium">
                      <ShoppingBag className="w-3.5 h-3.5 text-emerald-400" />
                      Avg. Transaction Basket
                    </span>
                    <span className="font-bold text-slate-200">
                      {formatCurrency(activeProduct.avgPrice)}
                    </span>
                  </div>

                  <div className="flex justify-between items-center text-xs">
                    <span className="text-slate-400 flex items-center gap-1.5 font-medium">
                      <DollarSign className="w-3.5 h-3.5 text-amber-400" />
                      Preferred Checkout
                    </span>
                    <span className="font-bold text-emerald-400 bg-emerald-950/60 px-2 py-0.5 rounded text-[10px] border border-emerald-900/50">
                      {activeProduct.topPaymentMethod}
                    </span>
                  </div>
                </div>
              </motion.div>
            ) : (
              <div className="h-full flex flex-col items-center justify-center text-slate-500 text-xs py-12">
                Select a product from the list or comparison chart to view detailed intelligence.
              </div>
            )}
          </AnimatePresence>
        </div>
      </div>
    </div>
  );
};
