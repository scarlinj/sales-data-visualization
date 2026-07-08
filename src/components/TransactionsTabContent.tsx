import React, { useState, useMemo } from "react";
import { motion, AnimatePresence } from "motion/react";
import { Order } from "../types";
import { formatCurrency, formatDate } from "../utils";
import {
  Search,
  ArrowUpDown,
  Download,
  ChevronLeft,
  ChevronRight,
  Clipboard,
  X,
  CreditCard,
  CheckCircle,
  FileText,
  Printer,
  Flag,
} from "lucide-react";

interface TransactionsTabContentProps {
  filteredOrders: Order[];
}

export const TransactionsTabContent: React.FC<TransactionsTabContentProps> = ({
  filteredOrders,
}) => {
  const [searchQuery, setSearchQuery] = useState("");
  const [sortField, setSortField] = useState<keyof Order>("date");
  const [sortOrder, setSortOrder] = useState<"asc" | "desc">("desc");
  const [currentPage, setCurrentPage] = useState(1);
  const [selectedTx, setSelectedTx] = useState<Order | null>(null);
  const [copiedId, setCopiedId] = useState(false);
  const [flaggedIds, setFlaggedIds] = useState<Set<string>>(new Set());
  const [actionFeedback, setActionFeedback] = useState<string | null>(null);

  const itemsPerPage = 12;

  // Filter based on sub-search within this tab
  const localFiltered = useMemo(() => {
    return filteredOrders.filter((o) => {
      return (
        o.product.toLowerCase().includes(searchQuery.toLowerCase()) ||
        o.id.toLowerCase().includes(searchQuery.toLowerCase()) ||
        o.paymentMethod.toLowerCase().includes(searchQuery.toLowerCase()) ||
        o.date.includes(searchQuery)
      );
    });
  }, [filteredOrders, searchQuery]);

  // Sort
  const sortedTransactions = useMemo(() => {
    return [...localFiltered].sort((a, b) => {
      let valA = a[sortField];
      let valB = b[sortField];

      if (typeof valA === "number" && typeof valB === "number") {
        return sortOrder === "asc" ? valA - valB : valB - valA;
      }

      valA = String(valA).toLowerCase();
      valB = String(valB).toLowerCase();

      if (sortOrder === "asc") {
        return valA > valB ? 1 : -1;
      } else {
        return valA < valB ? 1 : -1;
      }
    });
  }, [localFiltered, sortField, sortOrder]);

  // Paginate
  const paginatedTransactions = useMemo(() => {
    const startIdx = (currentPage - 1) * itemsPerPage;
    return sortedTransactions.slice(startIdx, startIdx + itemsPerPage);
  }, [sortedTransactions, currentPage]);

  const totalPages = Math.ceil(sortedTransactions.length / itemsPerPage) || 1;

  // Adjust page number if filters shrink content
  React.useEffect(() => {
    if (currentPage > totalPages) {
      setCurrentPage(totalPages);
    }
  }, [totalPages, currentPage]);

  const handleSort = (field: keyof Order) => {
    if (sortField === field) {
      setSortOrder(sortOrder === "desc" ? "asc" : "desc");
    } else {
      setSortField(field);
      setSortOrder("desc");
    }
    setCurrentPage(1);
  };

  // Export filtered transactions as CSV file
  const exportToCSV = () => {
    if (sortedTransactions.length === 0) return;

    const headers = ["Order Number", "Product", "Price", "Date", "Payment Method"];
    const rows = sortedTransactions.map((t) => [
      t.id,
      t.product,
      `$${t.price.toFixed(2)}`,
      t.date,
      t.paymentMethod,
    ]);

    const csvContent =
      "data:text/csv;charset=utf-8," +
      [headers.join(","), ...rows.map((r) => r.map((cell) => `"${cell}"`).join(","))].join("\n");

    const encodedUri = encodeURI(csvContent);
    const link = document.createElement("a");
    link.setAttribute("href", encodedUri);
    link.setAttribute("download", `sales_orders_export_${new Date().toISOString().slice(0, 10)}.csv`);
    document.body.appendChild(link);
    link.click();
    document.body.removeChild(link);
  };

  const copyToClipboard = (text: string) => {
    navigator.clipboard.writeText(text);
    setCopiedId(true);
    setTimeout(() => setCopiedId(false), 2000);
  };

  const toggleFlag = (id: string) => {
    const updated = new Set(flaggedIds);
    if (updated.has(id)) {
      updated.delete(id);
    } else {
      updated.add(id);
    }
    setFlaggedIds(updated);
  };

  return (
    <div className="space-y-6">
      {/* Search and Action Header */}
      <div className="flex flex-col sm:flex-row gap-4 justify-between items-center bg-slate-900 p-4 rounded-xl border border-slate-800 shadow-sm">
        <div className="relative w-full sm:w-80">
          <span className="absolute inset-y-0 left-0 flex items-center pl-3 text-slate-500">
            <Search className="w-4 h-4" />
          </span>
          <input
            type="text"
            placeholder="Search matching transactions..."
            value={searchQuery}
            onChange={(e) => {
              setSearchQuery(e.target.value);
              setCurrentPage(1);
            }}
            className="w-full pl-9 pr-4 py-2 text-sm bg-slate-950 border border-slate-800 rounded-lg focus:outline-none focus:ring-2 focus:ring-indigo-500/20 focus:border-indigo-500 transition-colors placeholder:text-slate-600 text-slate-200"
          />
        </div>

        <button
          onClick={exportToCSV}
          disabled={sortedTransactions.length === 0}
          className="flex items-center gap-2 px-4 py-2 bg-indigo-600 hover:bg-indigo-700 disabled:bg-slate-850 disabled:text-slate-600 disabled:cursor-not-allowed text-white text-xs font-semibold rounded-lg shadow-sm hover:shadow-md transition-all w-full sm:w-auto justify-center cursor-pointer border border-indigo-500/30"
        >
          <Download className="w-4 h-4" />
          Export {sortedTransactions.length} Row{sortedTransactions.length !== 1 ? "s" : ""}
        </button>
      </div>

      {/* Grid: Table / Drawer details */}
      <div className="grid grid-cols-1 xl:grid-cols-3 gap-6 items-start">
        {/* Main interactive table */}
        <div className="bg-slate-900 rounded-xl border border-slate-800 shadow-sm xl:col-span-2 overflow-hidden flex flex-col">
          <div className="overflow-x-auto">
            <table className="w-full text-left border-collapse">
              <thead>
                <tr className="border-b border-slate-800 text-slate-500 text-[10px] font-bold uppercase tracking-wider bg-slate-950/20">
                  <th
                    className="p-4 pl-6 cursor-pointer hover:bg-slate-800/60 select-none transition-colors"
                    onClick={() => handleSort("id")}
                  >
                    <div className="flex items-center gap-1">
                      ID <ArrowUpDown className="w-3 h-3 text-slate-500" />
                    </div>
                  </th>
                  <th
                    className="p-4 cursor-pointer hover:bg-slate-800/60 select-none transition-colors"
                    onClick={() => handleSort("product")}
                  >
                    <div className="flex items-center gap-1">
                      Product <ArrowUpDown className="w-3 h-3 text-slate-500" />
                    </div>
                  </th>
                  <th
                    className="p-4 cursor-pointer hover:bg-slate-800/60 select-none transition-colors"
                    onClick={() => handleSort("date")}
                  >
                    <div className="flex items-center gap-1">
                      Date <ArrowUpDown className="w-3 h-3 text-slate-500" />
                    </div>
                  </th>
                  <th
                    className="p-4 text-right cursor-pointer hover:bg-slate-800/60 select-none transition-colors"
                    onClick={() => handleSort("price")}
                  >
                    <div className="flex items-center justify-end gap-1">
                      Amount <ArrowUpDown className="w-3 h-3 text-slate-500" />
                    </div>
                  </th>
                  <th
                    className="p-4 cursor-pointer hover:bg-slate-800/60 select-none transition-colors"
                    onClick={() => handleSort("paymentMethod")}
                  >
                    <div className="flex items-center gap-1 pl-4">
                      Method <ArrowUpDown className="w-3 h-3 text-slate-500" />
                    </div>
                  </th>
                </tr>
              </thead>
              <tbody className="divide-y divide-slate-800/40">
                {paginatedTransactions.length === 0 ? (
                  <tr>
                    <td colSpan={5} className="p-12 text-center text-slate-500 text-sm">
                      No matching records found. Try adjusting searches or dates.
                    </td>
                  </tr>
                ) : (
                  paginatedTransactions.map((tx) => {
                    const isFlagged = flaggedIds.has(`${tx.id}-${tx.product}`);
                    return (
                      <motion.tr
                        key={`${tx.id}-${tx.product}`}
                        layoutId={`tx-${tx.id}-${tx.product}`}
                        onClick={() => setSelectedTx(tx)}
                        className={`text-xs cursor-pointer transition-colors hover:bg-slate-800/40 ${
                          selectedTx?.id === tx.id && selectedTx?.product === tx.product
                            ? "bg-indigo-950/30"
                            : ""
                        }`}
                      >
                        <td className="p-4 pl-6 font-semibold text-slate-300">
                          <span className="flex items-center gap-1.5">
                            {isFlagged && <Flag className="w-3 h-3 text-rose-500 fill-rose-500 shrink-0" />}
                            {tx.id}
                          </span>
                        </td>
                        <td className="p-4 text-slate-400 max-w-[180px] truncate">
                          {tx.product}
                        </td>
                        <td className="p-4 text-slate-500 font-medium whitespace-nowrap">
                          {formatDate(tx.date)}
                        </td>
                        <td className="p-4 text-right font-bold text-slate-100">
                          {formatCurrency(tx.price)}
                        </td>
                        <td className="p-4 pl-8">
                          <span className="text-[10px] font-bold text-slate-400 bg-slate-950 border border-slate-800 px-2.5 py-0.5 rounded-full uppercase">
                            {tx.paymentMethod}
                          </span>
                        </td>
                      </motion.tr>
                    );
                  })
                )}
              </tbody>
            </table>
          </div>

          {/* Pagination Controls */}
          {totalPages > 1 && (
            <div className="p-4 border-t border-slate-800 flex items-center justify-between bg-slate-950/40">
              <span className="text-xs text-slate-500 font-medium">
                Page <strong className="text-slate-300">{currentPage}</strong> of{" "}
                <strong className="text-slate-300">{totalPages}</strong>
              </span>
              <div className="flex items-center gap-2">
                <button
                  onClick={() => setCurrentPage((p) => Math.max(1, p - 1))}
                  disabled={currentPage === 1}
                  className="p-1.5 bg-slate-950 border border-slate-800 rounded-lg hover:bg-slate-900 disabled:opacity-30 disabled:cursor-not-allowed text-slate-400 transition-colors"
                >
                  <ChevronLeft className="w-4 h-4" />
                </button>
                <button
                  onClick={() => setCurrentPage((p) => Math.min(totalPages, p + 1))}
                  disabled={currentPage === totalPages}
                  className="p-1.5 bg-slate-950 border border-slate-800 rounded-lg hover:bg-slate-900 disabled:opacity-30 disabled:cursor-not-allowed text-slate-400 transition-colors"
                >
                  <ChevronRight className="w-4 h-4" />
                </button>
              </div>
            </div>
          )}
        </div>

        {/* Transaction Detail Panel */}
        <div className="xl:col-span-1">
          <AnimatePresence mode="wait">
            {selectedTx ? (
              <motion.div
                key={`${selectedTx.id}-${selectedTx.product}`}
                initial={{ opacity: 0, x: 20 }}
                animate={{ opacity: 1, x: 0 }}
                exit={{ opacity: 0, x: 20 }}
                className="bg-slate-900 rounded-xl border border-slate-800 shadow-sm overflow-hidden"
              >
                {/* Panel Header */}
                <div className="p-5 border-b border-slate-800/80 flex justify-between items-center bg-slate-950/60">
                  <span className="text-xs font-bold text-slate-200 flex items-center gap-1.5">
                    <FileText className="w-4 h-4 text-indigo-400" />
                    Transaction Receipt
                  </span>
                  <button
                    onClick={() => setSelectedTx(null)}
                    className="p-1 text-slate-500 hover:text-slate-300 rounded-lg hover:bg-slate-800 transition-colors cursor-pointer"
                  >
                    <X className="w-4 h-4" />
                  </button>
                </div>

                {/* Panel Body (Receipt Style) */}
                <div className="p-6 space-y-6">
                  {/* Status Indicator */}
                  <div className="flex flex-col items-center text-center pb-4 border-b border-dashed border-slate-800">
                    <CheckCircle className="w-10 h-10 text-emerald-400 mb-2" />
                    <span className="text-xs font-semibold text-emerald-400 bg-emerald-950/60 px-2.5 py-0.5 rounded-full uppercase tracking-wider border border-emerald-900/50">
                      Successful Purchase
                    </span>
                    <span className="text-2xl font-black text-slate-100 mt-3">
                      {formatCurrency(selectedTx.price)}
                    </span>
                  </div>

                  {/* Core Properties */}
                  <div className="space-y-3.5 text-xs">
                    <div className="flex justify-between items-center">
                      <span className="text-slate-400 font-medium">Receipt ID</span>
                      <button
                        onClick={() => copyToClipboard(selectedTx.id)}
                        className="font-mono font-bold text-indigo-400 hover:text-indigo-300 flex items-center gap-1 text-[11px] hover:underline bg-slate-950 border border-slate-800 px-1.5 py-0.5 rounded"
                      >
                        {selectedTx.id}
                        <Clipboard className="w-3.5 h-3.5" />
                      </button>
                    </div>

                    <div className="flex justify-between items-center">
                      <span className="text-slate-400 font-medium">Checkout Date</span>
                      <span className="font-semibold text-slate-300">
                        {formatDate(selectedTx.date)}
                      </span>
                    </div>

                    <div className="flex justify-between items-start">
                      <span className="text-slate-400 font-medium shrink-0">Product Line</span>
                      <span className="font-semibold text-slate-300 text-right max-w-[160px] truncate">
                        {selectedTx.product}
                      </span>
                    </div>

                    <div className="flex justify-between items-center">
                      <span className="text-slate-400 font-medium">Method</span>
                      <span className="font-bold text-slate-300 flex items-center gap-1.5">
                        <CreditCard className="w-3.5 h-3.5 text-slate-500" />
                        {selectedTx.paymentMethod}
                      </span>
                    </div>
                  </div>

                  {/* Quick Tax & Total Estimates */}
                  <div className="bg-slate-950 p-4 rounded-lg space-y-2.5 text-[11px] text-slate-400 border border-slate-800">
                    <div className="flex justify-between">
                      <span>Subtotal</span>
                      <span>{formatCurrency(selectedTx.price)}</span>
                    </div>
                    <div className="flex justify-between">
                      <span>VAT / Sales Tax (8.5% est)</span>
                      <span>{formatCurrency(selectedTx.price * 0.085)}</span>
                    </div>
                    <div className="flex justify-between font-bold text-slate-200 border-t border-slate-800 pt-2 text-xs">
                      <span>Estimated Ledger Impact</span>
                      <span>{formatCurrency(selectedTx.price * 1.085)}</span>
                    </div>
                  </div>

                  {/* Actions Panel */}
                  <div className="grid grid-cols-3 gap-2 pt-2">
                    <button
                      onClick={() => {
                        setActionFeedback("Receipt print queue triggered successfully!");
                        setTimeout(() => setActionFeedback(null), 2500);
                      }}
                      className="p-2.5 bg-slate-950 hover:bg-slate-850 rounded-lg border border-slate-800 text-slate-400 hover:text-slate-200 text-xs font-semibold flex flex-col items-center gap-1 transition-colors cursor-pointer"
                    >
                      <Printer className="w-4 h-4" />
                      Print
                    </button>

                    <button
                      onClick={() => toggleFlag(`${selectedTx.id}-${selectedTx.product}`)}
                      className={`p-2.5 rounded-lg border text-xs font-semibold flex flex-col items-center gap-1 transition-all cursor-pointer ${
                        flaggedIds.has(`${selectedTx.id}-${selectedTx.product}`)
                          ? "bg-rose-950/60 border-rose-800 text-rose-400 hover:bg-rose-900/50"
                          : "bg-slate-950 hover:bg-slate-850 border-slate-800 text-slate-400 hover:text-slate-200"
                      }`}
                    >
                      <Flag className="w-4 h-4" />
                      {flaggedIds.has(`${selectedTx.id}-${selectedTx.product}`) ? "Flagged" : "Flag"}
                    </button>

                    <button
                      onClick={() => setSelectedTx(null)}
                      className="p-2.5 bg-slate-950 hover:bg-slate-850 rounded-lg border border-slate-800 text-slate-400 hover:text-slate-200 text-xs font-semibold flex flex-col items-center gap-1 transition-colors cursor-pointer"
                    >
                      <X className="w-4 h-4" />
                      Dismiss
                    </button>
                  </div>

                  {actionFeedback && (
                    <motion.div
                      initial={{ opacity: 0, y: 10 }}
                      animate={{ opacity: 1, y: 0 }}
                      className="text-center text-xs font-semibold text-indigo-400 bg-indigo-950/40 border border-indigo-900/40 py-1.5 rounded"
                    >
                      {actionFeedback}
                    </motion.div>
                  )}

                  {copiedId && (
                    <motion.div
                      initial={{ opacity: 0, y: 10 }}
                      animate={{ opacity: 1, y: 0 }}
                      className="text-center text-xs font-semibold text-emerald-400 bg-emerald-950/40 border border-emerald-900/40 py-1.5 rounded"
                    >
                      Transaction ID copied to clipboard!
                    </motion.div>
                  )}
                </div>
              </motion.div>
            ) : (
              <div className="bg-slate-900/50 rounded-xl border border-slate-800 p-8 text-center text-slate-500 text-xs border-dashed min-h-[300px] flex flex-col items-center justify-center">
                <FileText className="w-10 h-10 text-slate-700 stroke-1 mb-2" />
                Select a table transaction row to inspect receipt details, copy identifiers, trigger printable models, or flag anomalies.
              </div>
            )}
          </AnimatePresence>
        </div>
      </div>
    </div>
  );
};
