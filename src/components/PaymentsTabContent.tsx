import React, { useMemo } from "react";
import { motion } from "motion/react";
import {
  BarChart,
  Bar,
  XAxis,
  YAxis,
  CartesianGrid,
  Tooltip,
  ResponsiveContainer,
  Cell,
  PieChart,
  Pie,
} from "recharts";
import { Order } from "../types";
import { getPaymentStats, formatCurrency } from "../utils";
import { CreditCard, Wallet, Coins, Smartphone, TrendingUp, Sparkles } from "lucide-react";

interface PaymentsTabContentProps {
  filteredOrders: Order[];
}

const COLORS = ["#6366f1", "#10b981", "#f59e0b", "#ec4899"];

export const PaymentsTabContent: React.FC<PaymentsTabContentProps> = ({ filteredOrders }) => {
  const paymentStats = useMemo(() => {
    const totalRev = filteredOrders.reduce((sum, o) => sum + o.price, 0);
    return getPaymentStats(filteredOrders, totalRev);
  }, [filteredOrders]);

  const getMethodIcon = (method: string) => {
    switch (method.toLowerCase()) {
      case "credit card":
        return <CreditCard className="w-5 h-5 text-indigo-500" />;
      case "debit card":
        return <Smartphone className="w-5 h-5 text-pink-500" />;
      case "ewallet":
        return <Wallet className="w-5 h-5 text-emerald-500" />;
      case "cash":
      default:
        return <Coins className="w-5 h-5 text-amber-500" />;
    }
  };

  const getMethodColor = (method: string) => {
    switch (method.toLowerCase()) {
      case "credit card":
        return "border-indigo-950/60 bg-indigo-950/25";
      case "debit card":
        return "border-pink-950/60 bg-pink-950/25";
      case "ewallet":
        return "border-emerald-950/60 bg-emerald-950/25";
      case "cash":
      default:
        return "border-amber-950/60 bg-amber-950/25";
    }
  };

  const CustomBarTooltip = ({ active, payload }: any) => {
    if (active && payload && payload.length) {
      const data = payload[0].payload;
      return (
        <div className="bg-slate-900/95 text-white p-3 rounded-lg border border-slate-800 shadow-xl text-xs backdrop-blur-sm">
          <p className="font-bold text-slate-200">{data.method}</p>
          <div className="flex flex-col gap-1 mt-1 text-slate-300">
            <span>Volume: <strong className="text-emerald-300">{formatCurrency(data.revenue)}</strong></span>
            <span>Count: <strong className="text-white">{data.transactions} transactions</strong></span>
            <span>AOV: <strong className="text-amber-300">{formatCurrency(data.avgSpend)}</strong></span>
          </div>
        </div>
      );
    }
    return null;
  };

  return (
    <div className="space-y-6">
      {/* Top visual metrics breakdown row */}
      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
        {paymentStats.map((stat, idx) => (
          <motion.div
            key={stat.method}
            initial={{ opacity: 0, y: 12 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ delay: idx * 0.05 }}
            className={`p-5 rounded-xl border ${getMethodColor(stat.method)} flex flex-col justify-between`}
          >
            <div className="flex justify-between items-start">
              <div>
                <span className="text-[10px] font-bold text-slate-500 uppercase tracking-wider block">
                  {stat.method}
                </span>
                <span className="text-xl font-bold text-slate-100 mt-1 block">
                  {formatCurrency(stat.revenue)}
                </span>
              </div>
              <div className="p-2.5 rounded-lg bg-slate-950 border border-slate-800 shadow-sm shrink-0">
                {getMethodIcon(stat.method)}
              </div>
            </div>

            <div className="flex justify-between items-center text-xs text-slate-400 mt-4 pt-3 border-t border-slate-800/80">
              <span>Avg Spend: <strong className="text-slate-300">{formatCurrency(stat.avgSpend)}</strong></span>
              <span className="bg-slate-950 border border-slate-800 px-1.5 py-0.5 rounded text-[10px] font-bold text-slate-300">
                {stat.transactions} txn
              </span>
            </div>
          </motion.div>
        ))}
      </div>

      {/* Main double chart comparison section */}
      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
        {/* Revenue Volume comparisons */}
        <motion.div
          initial={{ opacity: 0, scale: 0.98 }}
          animate={{ opacity: 1, scale: 1 }}
          className="bg-slate-900 rounded-xl border border-slate-800 p-6 shadow-sm flex flex-col h-[350px]"
        >
          <div className="mb-4">
            <h3 className="font-bold text-slate-100 flex items-center gap-1.5">
              <TrendingUp className="w-5 h-5 text-indigo-400" />
              Volume Comparison
            </h3>
            <p className="text-xs text-slate-500 mt-0.5">
              Total sales contribution comparison per channel
            </p>
          </div>

          <div className="flex-1 w-full min-h-[220px]">
            {paymentStats.length === 0 ? (
              <div className="h-full flex items-center justify-center text-slate-500 text-sm">
                No payment data.
              </div>
            ) : (
              <ResponsiveContainer width="100%" height="100%">
                <BarChart data={paymentStats} margin={{ top: 10, right: 10, left: -20, bottom: 0 }}>
                  <CartesianGrid strokeDasharray="3 3" vertical={false} stroke="#1e293b" />
                  <XAxis
                    dataKey="method"
                    tickLine={false}
                    axisLine={false}
                    tick={{ fill: "#94a3b8", fontSize: 10, fontWeight: 500 }}
                  />
                  <YAxis
                    tickLine={false}
                    axisLine={false}
                    tick={{ fill: "#94a3b8", fontSize: 10, fontWeight: 500 }}
                  />
                  <Tooltip content={<CustomBarTooltip />} cursor={{ fill: "rgba(255, 255, 255, 0.05)" }} />
                  <Bar dataKey="revenue" radius={[4, 4, 0, 0]} barSize={36}>
                    {paymentStats.map((entry, index) => (
                      <Cell key={`cell-${index}`} fill={COLORS[index % COLORS.length]} />
                    ))}
                  </Bar>
                </BarChart>
              </ResponsiveContainer>
            )}
          </div>
        </motion.div>

        {/* Transaction share details */}
        <motion.div
          initial={{ opacity: 0, scale: 0.98 }}
          animate={{ opacity: 1, scale: 1 }}
          transition={{ delay: 0.1 }}
          className="bg-slate-900 rounded-xl border border-slate-800 p-6 shadow-sm flex flex-col h-[350px]"
        >
          <div className="mb-4">
            <h3 className="font-bold text-slate-100 flex items-center gap-1.5">
              <Sparkles className="w-5 h-5 text-emerald-400" />
              Transaction Count Share
            </h3>
            <p className="text-xs text-slate-500 mt-0.5">
              Comparative frequency distribution of customer checkouts
            </p>
          </div>

          <div className="flex-1 w-full min-h-[220px] flex items-center justify-center">
            {paymentStats.length === 0 ? (
              <div className="text-slate-500 text-sm">No payment details available.</div>
            ) : (
              <ResponsiveContainer width="100%" height="100%">
                <PieChart>
                  <Pie
                    data={paymentStats}
                    cx="50%"
                    cy="40%"
                    innerRadius={50}
                    outerRadius={80}
                    paddingAngle={3}
                    dataKey="transactions"
                    nameKey="method"
                  >
                    {paymentStats.map((entry, index) => (
                      <Cell key={`cell-${index}`} fill={COLORS[index % COLORS.length]} />
                    ))}
                  </Pie>
                  <Tooltip
                    formatter={(value, name, props) => [
                      `${value} transactions (${props.payload.percentage}%)`,
                      props.payload.method,
                    ]}
                  />
                </PieChart>
              </ResponsiveContainer>
            )}
          </div>
        </motion.div>
      </div>
    </div>
  );
};
