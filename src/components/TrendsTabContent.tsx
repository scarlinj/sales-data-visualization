import React, { useMemo } from "react";
import { motion } from "motion/react";
import {
  LineChart,
  Line,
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
import { getWeekdayStats, getDailySales, formatCurrency } from "../utils";
import { Calendar, TrendingUp, Sparkles, Flame } from "lucide-react";

interface TrendsTabContentProps {
  filteredOrders: Order[];
}

export const TrendsTabContent: React.FC<TrendsTabContentProps> = ({ filteredOrders }) => {
  const weekdayStats = useMemo(() => {
    return getWeekdayStats(filteredOrders);
  }, [filteredOrders]);

  const dailySales = useMemo(() => {
    return getDailySales(filteredOrders);
  }, [filteredOrders]);

  // Compute cumulative revenue over time
  const cumulativeSalesData = useMemo(() => {
    let runningTotal = 0;
    return dailySales.map((d) => {
      runningTotal += d.revenue;
      return {
        ...d,
        cumulativeRevenue: Math.round(runningTotal * 100) / 100,
      };
    });
  }, [dailySales]);

  // Find the highest sales day
  const topWeekday = useMemo(() => {
    if (weekdayStats.length === 0) return null;
    return [...weekdayStats].sort((a, b) => b.revenue - a.revenue)[0];
  }, [weekdayStats]);

  const CustomWeekdayTooltip = ({ active, payload }: any) => {
    if (active && payload && payload.length) {
      const data = payload[0].payload;
      return (
        <div className="bg-slate-900/95 text-white p-3 rounded-lg border border-slate-800 shadow-xl text-xs backdrop-blur-sm">
          <p className="font-bold text-slate-200">{data.dayName}</p>
          <div className="flex flex-col gap-1 mt-1 text-slate-300">
            <span>Total Sales: <strong className="text-emerald-300">{formatCurrency(data.revenue)}</strong></span>
            <span>Transaction Count: <strong className="text-indigo-300">{data.transactions} orders</strong></span>
            <span>Avg Order Spend: <strong className="text-amber-300">{formatCurrency(data.transactions > 0 ? data.revenue / data.transactions : 0)}</strong></span>
          </div>
        </div>
      );
    }
    return null;
  };

  const CustomCumulativeTooltip = ({ active, payload }: any) => {
    if (active && payload && payload.length) {
      const data = payload[0].payload;
      return (
        <div className="bg-slate-900/95 text-white p-3 rounded-lg border border-slate-800 shadow-xl text-xs backdrop-blur-sm">
          <p className="font-bold text-slate-200">{data.date}</p>
          <div className="flex flex-col gap-1 mt-1 text-slate-300">
            <span>Cumulative Revenue: <strong className="text-indigo-300">{formatCurrency(data.cumulativeRevenue)}</strong></span>
            <span>Daily Revenue: <strong className="text-emerald-300">{formatCurrency(data.revenue)}</strong></span>
          </div>
        </div>
      );
    }
    return null;
  };

  return (
    <div className="space-y-6">
      {/* Informational Hero Card */}
      {topWeekday && (
        <motion.div
          initial={{ opacity: 0, y: 10 }}
          animate={{ opacity: 1, y: 0 }}
          className="bg-gradient-to-r from-indigo-500 to-indigo-600 rounded-xl p-6 text-white shadow-sm flex flex-col md:flex-row justify-between items-start md:items-center gap-4"
        >
          <div className="space-y-1">
            <h3 className="font-bold text-lg flex items-center gap-2">
              <Sparkles className="w-5 h-5 text-amber-300 fill-amber-300" />
              Day-of-Week High Velocity Point
            </h3>
            <p className="text-xs text-indigo-100 max-w-xl">
              Analysis identifies <strong className="text-white">{topWeekday.dayName}</strong> as the top-grossing shopping day, yielding a total of <strong className="text-white">{formatCurrency(topWeekday.revenue)}</strong> in order volume!
            </p>
          </div>
          <div className="bg-white/15 px-4 py-3 rounded-lg text-center backdrop-blur-sm shrink-0">
            <span className="text-[10px] font-bold text-indigo-100 uppercase block tracking-wider">
              {topWeekday.dayName} Volume
            </span>
            <span className="text-xl font-black mt-1 block">
              {formatCurrency(topWeekday.revenue)}
            </span>
          </div>
        </motion.div>
      )}

      {/* Visual Chart Grid */}
      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
        {/* Weekday Performance */}
        <motion.div
          initial={{ opacity: 0, scale: 0.98 }}
          animate={{ opacity: 1, scale: 1 }}
          className="bg-slate-900 rounded-xl border border-slate-800 p-6 shadow-sm flex flex-col h-[360px]"
        >
          <div className="mb-4">
            <h3 className="font-bold text-slate-100 flex items-center gap-1.5">
              <Calendar className="w-5 h-5 text-indigo-400" />
              Weekday Revenue Density
            </h3>
            <p className="text-xs text-slate-500 mt-0.5">
              Cumulative spending distributed by calendar weekdays
            </p>
          </div>

          <div className="flex-1 w-full min-h-[220px]">
            {weekdayStats.length === 0 ? (
              <div className="h-full flex items-center justify-center text-slate-500 text-sm">
                No weekday metrics.
              </div>
            ) : (
              <ResponsiveContainer width="100%" height="100%">
                <BarChart data={weekdayStats} margin={{ top: 10, right: 10, left: -20, bottom: 0 }}>
                  <CartesianGrid strokeDasharray="3 3" vertical={false} stroke="#1e293b" />
                  <XAxis
                    dataKey="dayName"
                    tickLine={false}
                    axisLine={false}
                    tickFormatter={(val) => val.substring(0, 3)}
                    tick={{ fill: "#94a3b8", fontSize: 10, fontWeight: 500 }}
                  />
                  <YAxis
                    tickLine={false}
                    axisLine={false}
                    tick={{ fill: "#94a3b8", fontSize: 10, fontWeight: 500 }}
                  />
                  <Tooltip content={<CustomWeekdayTooltip />} cursor={{ fill: "rgba(255, 255, 255, 0.05)" }} />
                  <Bar dataKey="revenue" radius={[4, 4, 0, 0]} barSize={32}>
                    {weekdayStats.map((entry, index) => (
                      <Cell
                        key={`cell-${index}`}
                        fill={entry.dayName === topWeekday?.dayName ? "#4f46e5" : "#312e81"}
                      />
                    ))}
                  </Bar>
                </BarChart>
              </ResponsiveContainer>
            )}
          </div>
        </motion.div>

        {/* Cumulative Revenue Curve */}
        <motion.div
          initial={{ opacity: 0, scale: 0.98 }}
          animate={{ opacity: 1, scale: 1 }}
          transition={{ delay: 0.1 }}
          className="bg-slate-900 rounded-xl border border-slate-800 p-6 shadow-sm flex flex-col h-[360px]"
        >
          <div className="mb-4">
            <h3 className="font-bold text-slate-100 flex items-center gap-1.5">
              <TrendingUp className="w-5 h-5 text-emerald-400" />
              Cumulative Revenue Curve
            </h3>
            <p className="text-xs text-slate-500 mt-0.5">
              Progressive cash-flow trajectory showing total aggregate revenue
            </p>
          </div>

          <div className="flex-1 w-full min-h-[220px]">
            {cumulativeSalesData.length === 0 ? (
              <div className="h-full flex items-center justify-center text-slate-500 text-sm">
                No data timeline found.
              </div>
            ) : (
              <ResponsiveContainer width="100%" height="100%">
                <LineChart data={cumulativeSalesData} margin={{ top: 10, right: 15, left: -20, bottom: 0 }}>
                  <CartesianGrid strokeDasharray="3 3" vertical={false} stroke="#1e293b" />
                  <XAxis
                    dataKey="date"
                    tickLine={false}
                    axisLine={false}
                    tick={{ fill: "#94a3b8", fontSize: 10, fontWeight: 500 }}
                  />
                  <YAxis
                    tickLine={false}
                    axisLine={false}
                    tick={{ fill: "#94a3b8", fontSize: 10, fontWeight: 500 }}
                  />
                  <Tooltip content={<CustomCumulativeTooltip />} />
                  <Line
                    type="monotone"
                    dataKey="cumulativeRevenue"
                    stroke="#10b981"
                    strokeWidth={3}
                    dot={false}
                    activeDot={{ r: 6, fill: "#10b981", strokeWidth: 2, stroke: "#0f172a" }}
                  />
                </LineChart>
              </ResponsiveContainer>
            )}
          </div>
        </motion.div>
      </div>

      {/* Frequency analysis and stats */}
      <div className="bg-slate-900 rounded-xl border border-slate-800 p-6 shadow-sm">
        <h3 className="font-bold text-slate-100 text-sm mb-4 flex items-center gap-1.5">
          <Flame className="w-4 h-4 text-amber-400" />
          Time Period Diagnostics
        </h3>
        <div className="grid grid-cols-1 sm:grid-cols-3 gap-6">
          <div className="p-4 bg-slate-950 rounded-lg border border-slate-800">
            <span className="text-[10px] font-bold text-slate-500 uppercase tracking-wider">
              Total Days Analyzed
            </span>
            <span className="text-xl font-extrabold text-slate-100 mt-1 block">
              {dailySales.length} days
            </span>
            <p className="text-[11px] text-slate-500 mt-1">
              Active sales reporting intervals.
            </p>
          </div>

          <div className="p-4 bg-slate-950 rounded-lg border border-slate-800">
            <span className="text-[10px] font-bold text-slate-500 uppercase tracking-wider">
              Avg Daily Intake
            </span>
            <span className="text-xl font-extrabold text-indigo-400 mt-1 block">
              {dailySales.length > 0
                ? formatCurrency(
                    filteredOrders.reduce((sum, o) => sum + o.price, 0) / dailySales.length
                  )
                : "$0.00"}
            </span>
            <p className="text-[11px] text-slate-500 mt-1">
              Average aggregate value per active day.
            </p>
          </div>

          <div className="p-4 bg-slate-950 rounded-lg border border-slate-800">
            <span className="text-[10px] font-bold text-slate-500 uppercase tracking-wider">
              Peak Sales Interval
            </span>
            <span className="text-xl font-extrabold text-emerald-400 mt-1 block">
              {dailySales.length > 0
                ? formatCurrency(Math.max(...dailySales.map((d) => d.revenue)))
                : "$0.00"}
            </span>
            <p className="text-[11px] text-slate-500 mt-1">
              Single-day revenue record achieved.
            </p>
          </div>
        </div>
      </div>
    </div>
  );
};
