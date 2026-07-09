import React, { useState, useRef, useMemo } from "react";
import { motion, AnimatePresence } from "motion/react";
import { Order } from "../types";
import {
  UploadCloud,
  FileSpreadsheet,
  Trash2,
  Check,
  AlertCircle,
  Table,
  FileJson,
  Plus,
  ArrowRight,
  Database,
  Download,
  X,
  FileText
} from "lucide-react";

interface CustomSheet {
  name: string;
  size: string;
  count: number;
  date: string;
  data: Order[];
}

interface DataUploaderProps {
  customSheets: CustomSheet[];
  onAddSheet: (sheet: CustomSheet) => void;
  onRemoveSheet: (index: number) => void;
  includeBaseline: boolean;
  onToggleBaseline: (val: boolean) => void;
  onOverwriteAll: (sheets: CustomSheet[]) => void;
}

// Custom highly-robust CSV parser
function parseCSV(text: string): string[][] {
  const lines: string[][] = [];
  let row: string[] = [];
  let inQuotes = false;
  let currentVal = "";

  for (let i = 0; i < text.length; i++) {
    const char = text[i];
    const nextChar = text[i + 1];

    if (char === '"') {
      if (inQuotes && nextChar === '"') {
        currentVal += '"';
        i++; // skip next quote
      } else {
        inQuotes = !inQuotes;
      }
    } else if (char === "," && !inQuotes) {
      row.push(currentVal.trim());
      currentVal = "";
    } else if ((char === "\r" || char === "\n") && !inQuotes) {
      row.push(currentVal.trim());
      if (row.length > 1 || (row.length === 1 && row[0] !== "")) {
        lines.push(row);
      }
      row = [];
      currentVal = "";
      if (char === "\r" && nextChar === "\n") {
        i++; // skip \n
      }
    } else {
      currentVal += char;
    }
  }
  if (row.length > 0 || currentVal !== "") {
    row.push(currentVal.trim());
    lines.push(row);
  }
  return lines;
}

// Generate random ID for custom parsed data if missing
function generateID(): string {
  return "TX-" + Math.floor(1000 + Math.random() * 9000);
}

export const DataUploader: React.FC<DataUploaderProps> = ({
  customSheets,
  onAddSheet,
  onRemoveSheet,
  includeBaseline,
  onToggleBaseline,
  onOverwriteAll
}) => {
  const [dragActive, setDragActive] = useState(false);
  const [errorMsg, setErrorMsg] = useState<string | null>(null);
  const [successMsg, setSuccessMsg] = useState<string | null>(null);
  const fileInputRef = useRef<HTMLInputElement>(null);

  // Parsing & Column Mapping flow state
  const [rawHeaders, setRawHeaders] = useState<string[]>([]);
  const [rawRows, setRawRows] = useState<string[][]>([]);
  const [currentFileName, setCurrentFileName] = useState("");
  const [currentFileSize, setCurrentFileSize] = useState("");
  const [isMapping, setIsMapping] = useState(false);

  // Column map state
  const [colMap, setColMap] = useState({
    id: -1,
    product: -1,
    price: -1,
    date: -1,
    paymentMethod: -1
  });

  // Synonyms auto-detector helper
  const detectHeaders = (headers: string[]) => {
    const map = { id: -1, product: -1, price: -1, date: -1, paymentMethod: -1 };
    const cleanHeaders = headers.map((h) => h.toLowerCase().trim().replace(/[\s_-]+/g, ""));

    cleanHeaders.forEach((h, idx) => {
      // id matches
      if (
        h.includes("id") ||
        h.includes("order") ||
        h.includes("receipt") ||
        h.includes("invoice") ||
        h.includes("tx") ||
        h.includes("txn") ||
        h.includes("reference")
      ) {
        if (map.id === -1) map.id = idx;
      }
      // product matches
      else if (
        h.includes("product") ||
        h.includes("item") ||
        h.includes("name") ||
        h.includes("title") ||
        h.includes("desc")
      ) {
        if (map.product === -1) map.product = idx;
      }
      // price matches
      else if (
        h.includes("price") ||
        h.includes("amount") ||
        h.includes("cost") ||
        h.includes("value") ||
        h.includes("total") ||
        h.includes("sum")
      ) {
        if (map.price === -1) map.price = idx;
      }
      // date matches
      else if (h.includes("date") || h.includes("time") || h.includes("timestamp") || h.includes("day")) {
        if (map.date === -1) map.date = idx;
      }
      // paymentMethod matches
      else if (
        h.includes("payment") ||
        h.includes("method") ||
        h.includes("type") ||
        h.includes("channel") ||
        h.includes("pay")
      ) {
        if (map.paymentMethod === -1) map.paymentMethod = idx;
      }
    });

    // Fallbacks if not auto-detected
    if (map.id === -1) map.id = headers.findIndex((h) => /id/i.test(h)) !== -1 ? headers.findIndex((h) => /id/i.test(h)) : 0;
    if (map.product === -1) map.product = headers.findIndex((h) => /item|product/i.test(h)) !== -1 ? headers.findIndex((h) => /item|product/i.test(h)) : 1;
    if (map.price === -1) map.price = headers.findIndex((h) => /price|amount/i.test(h)) !== -1 ? headers.findIndex((h) => /price|amount/i.test(h)) : 2;
    if (map.date === -1) map.date = headers.findIndex((h) => /date/i.test(h)) !== -1 ? headers.findIndex((h) => /date/i.test(h)) : 3;
    if (map.paymentMethod === -1) map.paymentMethod = headers.findIndex((h) => /method|payment/i.test(h)) !== -1 ? headers.findIndex((h) => /method|payment/i.test(h)) : 4;

    setColMap(map);
  };

  const handleDrag = (e: React.DragEvent) => {
    e.preventDefault();
    e.stopPropagation();
    if (e.type === "dragenter" || e.type === "dragover") {
      setDragActive(true);
    } else if (e.type === "dragleave") {
      setDragActive(false);
    }
  };

  const processFileContent = (name: string, sizeStr: string, text: string) => {
    setErrorMsg(null);
    setSuccessMsg(null);

    // Try parsing as JSON first
    if (name.endsWith(".json")) {
      try {
        const parsed = JSON.parse(text);
        const dataArr = Array.isArray(parsed) ? parsed : [parsed];

        // Format and validate objects
        const formatted: Order[] = dataArr.map((item: any, index: number) => {
          const id = String(item.id || item.orderId || item.invoiceId || generateID());
          const product = String(item.product || item.item || item.name || "Custom Item");
          const price = Number(item.price ?? item.amount ?? item.cost ?? 0);
          const date = String(item.date || item.timestamp || item.created_at || "2025-09-01").split("T")[0];
          const paymentMethod = String(item.paymentMethod || item.payment || item.method || "Cash");

          return { id, product, price, date, paymentMethod };
        });

        if (formatted.length === 0) {
          setErrorMsg("JSON file contains no valid transaction arrays.");
          return;
        }

        onAddSheet({
          name,
          size: sizeStr,
          count: formatted.length,
          date: new Date().toLocaleDateString(),
          data: formatted
        });

        setSuccessMsg(`Successfully parsed and loaded ${formatted.length} orders from ${name}!`);
        resetUploader();
      } catch (e) {
        setErrorMsg("Failed to parse JSON file. Ensure it is a valid format.");
      }
      return;
    }

    // Process as CSV/TSV
    const parsedGrid = parseCSV(text);
    if (parsedGrid.length < 2) {
      setErrorMsg("The uploaded file does not contain enough rows (header + data).");
      return;
    }

    const headers = parsedGrid[0];
    const rows = parsedGrid.slice(1);

    setCurrentFileName(name);
    setCurrentFileSize(sizeStr);
    setRawHeaders(headers);
    setRawRows(rows);
    detectHeaders(headers);
    setIsMapping(true);
  };

  const handleDrop = (e: React.DragEvent) => {
    e.preventDefault();
    e.stopPropagation();
    setDragActive(false);

    if (e.dataTransfer.files && e.dataTransfer.files[0]) {
      const file = e.dataTransfer.files[0];
      const sizeStr = (file.size / 1024).toFixed(1) + " KB";
      const reader = new FileReader();
      reader.onload = (event) => {
        if (event.target?.result) {
          processFileContent(file.name, sizeStr, event.target.result as string);
        }
      };
      reader.readAsText(file);
    }
  };

  const handleFileInput = (e: React.ChangeEvent<HTMLInputElement>) => {
    if (e.target.files && e.target.files[0]) {
      const file = e.target.files[0];
      const sizeStr = (file.size / 1024).toFixed(1) + " KB";
      const reader = new FileReader();
      reader.onload = (event) => {
        if (event.target?.result) {
          processFileContent(file.name, sizeStr, event.target.result as string);
        }
      };
      reader.readAsText(file);
    }
  };

  const triggerFileSelect = () => {
    fileInputRef.current?.click();
  };

  const handleFinalizeMapping = () => {
    const formatted: Order[] = rawRows.map((row) => {
      const id = colMap.id !== -1 && row[colMap.id] ? row[colMap.id] : generateID();
      const product = colMap.product !== -1 && row[colMap.product] ? row[colMap.product] : "Custom Item";
      const rawPrice = colMap.price !== -1 && row[colMap.price] ? row[colMap.price] : "0";
      // Sanitize price (remove currency symbols, commas)
      const price = Number(rawPrice.replace(/[^\d.-]/g, "")) || 0;
      const rawDate = colMap.date !== -1 && row[colMap.date] ? row[colMap.date] : "2025-09-01";
      const date = rawDate.split(" ")[0].trim(); // Simple strip of times if any
      const paymentMethod = colMap.paymentMethod !== -1 && row[colMap.paymentMethod] ? row[colMap.paymentMethod] : "Cash";

      return { id, product, price, date, paymentMethod };
    });

    onAddSheet({
      name: currentFileName,
      size: currentFileSize,
      count: formatted.length,
      date: new Date().toLocaleDateString(),
      data: formatted
    });

    setSuccessMsg(`Successfully imported ${formatted.length} transaction records!`);
    resetUploader();
  };

  const resetUploader = () => {
    setRawHeaders([]);
    setRawRows([]);
    setCurrentFileName("");
    setCurrentFileSize("");
    setIsMapping(false);
  };

  // Preview generated from current map
  const previewData = useMemo(() => {
    return rawRows.slice(0, 3).map((row) => {
      const id = colMap.id !== -1 && row[colMap.id] ? row[colMap.id] : "-";
      const product = colMap.product !== -1 && row[colMap.product] ? row[colMap.product] : "-";
      const rawPrice = colMap.price !== -1 && row[colMap.price] ? row[colMap.price] : "0";
      const price = rawPrice.replace(/[^\d.-]/g, "");
      const date = colMap.date !== -1 && row[colMap.date] ? row[colMap.date].split(" ")[0] : "-";
      const paymentMethod = colMap.paymentMethod !== -1 && row[colMap.paymentMethod] ? row[colMap.paymentMethod] : "-";

      return { id, product, price: price ? `$${price}` : "$0.00", date, paymentMethod };
    });
  }, [rawRows, colMap]);

  // Handle template download
  const downloadTemplateCSV = () => {
    const csvContent =
      "data:text/csv;charset=utf-8,Order ID,Product Name,Amount,Date,Payment Method\r\n" +
      "TT-9001,Premium Wool Overcoat,195.00,2025-09-15,Credit Card\r\n" +
      "TT-9002,Slim-Fit Denim Jeans,88.00,2025-09-16,eWallet\r\n" +
      "TT-9003,Classic Fit Chinos,78.00,2025-09-17,Cash\r\n" +
      "TT-9004,Technical Performance Joggers,75.00,2025-09-17,Debit Card";
    const encodedUri = encodeURI(csvContent);
    const link = document.createElement("a");
    link.setAttribute("href", encodedUri);
    link.setAttribute("download", "sales_dashboard_template.csv");
    document.body.appendChild(link);
    link.click();
    document.body.removeChild(link);
  };

  return (
    <div className="space-y-6">
      <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
        {/* Main interactive upload panel */}
        <div className="lg:col-span-2 bg-slate-900 border border-slate-800 rounded-xl p-6 shadow-sm space-y-6">
          <div className="flex justify-between items-center border-b border-slate-800/60 pb-3.5">
            <div>
              <h3 className="font-bold text-slate-100 flex items-center gap-1.5 text-sm">
                <FileSpreadsheet className="w-4.5 h-4.5 text-indigo-400" />
                Upload Spreadsheet Files
              </h3>
              <p className="text-xs text-slate-500 mt-1">
                Upload CSV or JSON files to merge with the existing ledger or replace it entirely.
              </p>
            </div>
            <button
              onClick={downloadTemplateCSV}
              className="flex items-center gap-1.5 px-2.5 py-1.5 bg-slate-950 hover:bg-slate-850 border border-slate-800 rounded-lg text-[10px] font-bold text-slate-400 hover:text-slate-200 transition-colors cursor-pointer"
            >
              <Download className="w-3.5 h-3.5" />
              Template CSV
            </button>
          </div>

          <AnimatePresence mode="wait">
            {!isMapping ? (
              <motion.div
                key="uploader-zone"
                initial={{ opacity: 0 }}
                animate={{ opacity: 1 }}
                exit={{ opacity: 0 }}
                className="space-y-4"
              >
                {/* Drag zone */}
                <div
                  onDragEnter={handleDrag}
                  onDragOver={handleDrag}
                  onDragLeave={handleDrag}
                  onDrop={handleDrop}
                  onClick={triggerFileSelect}
                  className={`border-2 border-dashed rounded-xl p-8 text-center flex flex-col items-center justify-center cursor-pointer transition-all ${
                    dragActive
                      ? "border-indigo-500 bg-indigo-950/20 shadow-md shadow-indigo-950/30"
                      : "border-slate-800 hover:border-slate-700 bg-slate-950/50 hover:bg-slate-950/80"
                  }`}
                >
                  <input
                    ref={fileInputRef}
                    type="file"
                    className="hidden"
                    accept=".csv, .json, .tsv"
                    onChange={handleFileInput}
                  />
                  <div className="w-12 h-12 bg-slate-900 rounded-full flex items-center justify-center border border-slate-800/80 mb-3.5">
                    <UploadCloud className="w-6 h-6 text-indigo-400" />
                  </div>
                  <h4 className="text-xs font-bold text-slate-200">
                    Drag & Drop your spreadsheet here, or <span className="text-indigo-400 underline">browse</span>
                  </h4>
                  <p className="text-[11px] text-slate-500 mt-1.5 max-w-sm">
                    Supports **CSV** or **JSON** formats. Auto-detects columns such as product names, checkout pricing, and dates.
                  </p>
                </div>

                {/* Status Alerts */}
                {errorMsg && (
                  <motion.div
                    initial={{ opacity: 0, y: 10 }}
                    animate={{ opacity: 1, y: 0 }}
                    className="p-3 bg-rose-950/40 border border-rose-900/40 rounded-lg flex items-start gap-2.5 text-xs text-rose-400"
                  >
                    <AlertCircle className="w-4 h-4 mt-0.5 shrink-0" />
                    <span>{errorMsg}</span>
                  </motion.div>
                )}

                {successMsg && (
                  <motion.div
                    initial={{ opacity: 0, y: 10 }}
                    animate={{ opacity: 1, y: 0 }}
                    className="p-3 bg-emerald-950/40 border border-emerald-900/40 rounded-lg flex items-start gap-2.5 text-xs text-emerald-400"
                  >
                    <Check className="w-4 h-4 mt-0.5 shrink-0" />
                    <span>{successMsg}</span>
                  </motion.div>
                )}
              </motion.div>
            ) : (
              <motion.div
                key="mapper-zone"
                initial={{ opacity: 0, scale: 0.98 }}
                animate={{ opacity: 1, scale: 1 }}
                exit={{ opacity: 0 }}
                className="space-y-5 bg-slate-950 p-5 rounded-xl border border-slate-800"
              >
                <div className="flex justify-between items-center border-b border-slate-800/60 pb-3">
                  <div className="flex items-center gap-2">
                    <Table className="w-4 h-4 text-indigo-400" />
                    <span className="text-xs font-bold text-slate-200">
                      Map Spreadsheet Columns: <strong className="text-slate-100">{currentFileName}</strong>
                    </span>
                  </div>
                  <button
                    onClick={resetUploader}
                    className="p-1 hover:bg-slate-900 text-slate-400 hover:text-slate-200 rounded"
                  >
                    <X className="w-4 h-4" />
                  </button>
                </div>

                <div className="grid grid-cols-1 sm:grid-cols-2 md:grid-cols-5 gap-3.5 text-xs">
                  {/* ID Mapper */}
                  <div className="space-y-1.5">
                    <label className="font-semibold text-slate-400 block">Order/Invoice ID</label>
                    <select
                      value={colMap.id}
                      onChange={(e) => setColMap({ ...colMap, id: Number(e.target.value) })}
                      className="w-full px-2.5 py-1.5 bg-slate-900 border border-slate-800 rounded-lg text-xs font-semibold text-slate-200"
                    >
                      <option value="-1">-- Generate ID --</option>
                      {rawHeaders.map((h, i) => (
                        <option key={i} value={i}>
                          {h}
                        </option>
                      ))}
                    </select>
                  </div>

                  {/* Product Name */}
                  <div className="space-y-1.5">
                    <label className="font-semibold text-slate-400 block">Product Name</label>
                    <select
                      value={colMap.product}
                      onChange={(e) => setColMap({ ...colMap, product: Number(e.target.value) })}
                      className="w-full px-2.5 py-1.5 bg-slate-900 border border-slate-800 rounded-lg text-xs font-semibold text-slate-200"
                    >
                      {rawHeaders.map((h, i) => (
                        <option key={i} value={i}>
                          {h}
                        </option>
                      ))}
                    </select>
                  </div>

                  {/* Pricing/Amount */}
                  <div className="space-y-1.5">
                    <label className="font-semibold text-slate-400 block">Pricing / Amount</label>
                    <select
                      value={colMap.price}
                      onChange={(e) => setColMap({ ...colMap, price: Number(e.target.value) })}
                      className="w-full px-2.5 py-1.5 bg-slate-900 border border-slate-800 rounded-lg text-xs font-semibold text-slate-200"
                    >
                      {rawHeaders.map((h, i) => (
                        <option key={i} value={i}>
                          {h}
                        </option>
                      ))}
                    </select>
                  </div>

                  {/* Calendar Date */}
                  <div className="space-y-1.5">
                    <label className="font-semibold text-slate-400 block">Calendar Date</label>
                    <select
                      value={colMap.date}
                      onChange={(e) => setColMap({ ...colMap, date: Number(e.target.value) })}
                      className="w-full px-2.5 py-1.5 bg-slate-900 border border-slate-800 rounded-lg text-xs font-semibold text-slate-200"
                    >
                      {rawHeaders.map((h, i) => (
                        <option key={i} value={i}>
                          {h}
                        </option>
                      ))}
                    </select>
                  </div>

                  {/* Payment Channel */}
                  <div className="space-y-1.5">
                    <label className="font-semibold text-slate-400 block">Payment Method</label>
                    <select
                      value={colMap.paymentMethod}
                      onChange={(e) => setColMap({ ...colMap, paymentMethod: Number(e.target.value) })}
                      className="w-full px-2.5 py-1.5 bg-slate-900 border border-slate-800 rounded-lg text-xs font-semibold text-slate-200"
                    >
                      {rawHeaders.map((h, i) => (
                        <option key={i} value={i}>
                          {h}
                        </option>
                      ))}
                    </select>
                  </div>
                </div>

                {/* Mapping preview table */}
                <div className="space-y-2 pt-1">
                  <span className="text-[10px] font-bold text-slate-500 uppercase tracking-wider block">
                    Real-time Mapping Preview (First 3 rows)
                  </span>
                  <div className="border border-slate-800 rounded-lg overflow-hidden">
                    <table className="w-full text-left text-[11px] border-collapse bg-slate-900/60">
                      <thead>
                        <tr className="border-b border-slate-800 text-slate-400 font-bold uppercase bg-slate-950/40">
                          <th className="p-2">ID</th>
                          <th className="p-2">Product Name</th>
                          <th className="p-2">Price</th>
                          <th className="p-2">Date</th>
                          <th className="p-2">Payment Method</th>
                        </tr>
                      </thead>
                      <tbody className="divide-y divide-slate-800/40">
                        {previewData.map((row, i) => (
                          <tr key={i} className="text-slate-300">
                            <td className="p-2 font-mono font-semibold">{row.id}</td>
                            <td className="p-2 max-w-[150px] truncate">{row.product}</td>
                            <td className="p-2 text-indigo-400 font-bold">{row.price}</td>
                            <td className="p-2 font-medium">{row.date}</td>
                            <td className="p-2">
                              <span className="bg-slate-950 px-1.5 py-0.5 rounded text-[10px] uppercase font-bold text-slate-400">
                                {row.paymentMethod}
                              </span>
                            </td>
                          </tr>
                        ))}
                      </tbody>
                    </table>
                  </div>
                </div>

                <div className="flex gap-2 justify-end pt-2">
                  <button
                    onClick={resetUploader}
                    className="px-3.5 py-2 bg-slate-900 hover:bg-slate-850 border border-slate-800 rounded-lg text-xs font-bold text-slate-400 cursor-pointer"
                  >
                    Cancel
                  </button>
                  <button
                    onClick={handleFinalizeMapping}
                    className="flex items-center gap-1 px-4 py-2 bg-indigo-600 hover:bg-indigo-700 text-white text-xs font-bold rounded-lg shadow-md cursor-pointer"
                  >
                    Confirm Mapping & Import <ArrowRight className="w-3.5 h-3.5" />
                  </button>
                </div>
              </motion.div>
            )}
          </AnimatePresence>
        </div>

        {/* Sidebar: Data sources list */}
        <div className="bg-slate-900 border border-slate-800 rounded-xl p-6 shadow-sm flex flex-col justify-between space-y-6">
          <div className="space-y-4">
            <div>
              <h3 className="font-bold text-slate-100 flex items-center gap-1.5 text-sm">
                <Database className="w-4.5 h-4.5 text-indigo-400" />
                Active Ledger Sources
              </h3>
              <p className="text-xs text-slate-500 mt-1">
                Configure which data files are parsed to generate active metric reports.
              </p>
            </div>

            {/* Source items list */}
            <div className="space-y-3">
              {/* Baseline Default Item */}
              <div className="p-3 rounded-lg bg-slate-950 border border-slate-800 flex justify-between items-center text-xs">
                <div className="flex gap-2.5 items-center">
                  <div className="p-2 bg-indigo-950/50 border border-indigo-900/50 text-indigo-400 rounded-lg">
                    <Database className="w-4 h-4" />
                  </div>
                  <div>
                    <span className="font-bold text-slate-200 block">Static Baseline Set</span>
                    <span className="text-[10px] text-slate-500 block">117 rows (Default sample)</span>
                  </div>
                </div>
                <button
                  onClick={() => onToggleBaseline(!includeBaseline)}
                  className={`px-2.5 py-1 rounded text-[10px] font-extrabold uppercase border cursor-pointer transition-all ${
                    includeBaseline
                      ? "bg-indigo-950/50 border-indigo-800 text-indigo-400"
                      : "bg-slate-900 border-slate-800 text-slate-500 hover:text-slate-300"
                  }`}
                >
                  {includeBaseline ? "Active" : "Hidden"}
                </button>
              </div>

              {/* Custom spreadsheets list */}
              {customSheets.length === 0 ? (
                <div className="p-4 border border-dashed border-slate-800 rounded-lg text-center text-[11px] text-slate-500 bg-slate-950/20">
                  No uploaded spreadsheet files active yet. Drag and drop spreadsheets to map them.
                </div>
              ) : (
                customSheets.map((sh, idx) => (
                  <div
                    key={idx}
                    className="p-3 rounded-lg bg-slate-950 border border-slate-800 flex justify-between items-center text-xs"
                  >
                    <div className="flex gap-2.5 items-center">
                      <div className="p-2 bg-emerald-950/50 border border-emerald-900/50 text-emerald-400 rounded-lg">
                        <FileText className="w-4 h-4" />
                      </div>
                      <div className="max-w-[120px] sm:max-w-[160px] md:max-w-[180px] lg:max-w-[100px] xl:max-w-[140px]">
                        <span className="font-bold text-slate-200 block truncate" title={sh.name}>
                          {sh.name}
                        </span>
                        <span className="text-[10px] text-slate-500 block">
                          {sh.count} rows • {sh.size}
                        </span>
                      </div>
                    </div>
                    <button
                      onClick={() => onRemoveSheet(idx)}
                      className="p-1.5 bg-slate-900 hover:bg-rose-950/50 border border-slate-800 hover:border-rose-900/50 text-slate-400 hover:text-rose-400 rounded transition-all cursor-pointer"
                      title="Delete spreadsheet datasource"
                    >
                      <Trash2 className="w-3.5 h-3.5" />
                    </button>
                  </div>
                ))
              )}
            </div>
          </div>

          {/* Quick Clear All / Set up */}
          {customSheets.length > 0 && (
            <div className="pt-2">
              <button
                onClick={() => onOverwriteAll([])}
                className="w-full text-center py-2 bg-slate-950 hover:bg-rose-950/40 border border-slate-800 hover:border-rose-900/40 text-[10px] font-extrabold uppercase tracking-wider text-rose-400 rounded-lg transition-all cursor-pointer"
              >
                Clear all custom uploads
              </button>
            </div>
          )}
        </div>
      </div>
    </div>
  );
};
