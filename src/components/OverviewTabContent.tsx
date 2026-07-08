import React from "react";
import { motion } from "motion/react";
import {
  AreaChart,
  Area,
  XAxis,
  YAxis,
  CartesianGrid,
  Tooltip,
  ResponsiveContainer,
  PieChart,
  Pie,
  Cell,
  Legend,
} from "recharts";
import { Order } from "../types";
import { getDailySales, getPaymentStats, formatCurrency, getProductStats } from "../utils";
import { ArrowUpRight, TrendingUp, Package, ShieldCheck, DollarSign } from "lucide-react";

interface OverviewTabContentProps {
  filteredOrders: Order[];
  allOrders: Order[];
}

const COLORS = ["#6366f1", "#10b981", "#f59e0b", "#ec4899", "#8b5cf6", "#3b82f6"];

export const OverviewTabContent: React.FC<OverviewTabContentProps> = ({
  filteredOrders,
  allOrders,
}) => {
  const dailySales = getDailySales(filteredOrders);
  const paymentStats = getPaymentStats(filteredOrders, filteredOrders.reduce((sum, o) => sum + o.price, 0));
  const productStats = getProductStats(filteredOrders).slice(0, 5); // top 5 products

  // Custom tooltips for clean visuals
  const CustomAreaTooltip = ({ active, payload }: any) => {
    if (active && payload && payload.length) {
      return (
        <div className="bg-slate-900/95 text-white p-3 rounded-lg border border-slate-800 shadow-xl text-xs backdrop-blur-sm">
          <p className="font-semibold text-slate-300 mb-1">{payload[0].payload.date}</p>
          <div className="flex flex-col gap-1">
            <span className="text-indigo-300 font-medium">
              Revenue: {formatCurrency(payload[0].value)}
            </span>
            <span className="text-emerald-300">
              Items Sold: {payload[0].payload.items}
            </span>
            <span className="text-amber-300">
              Orders: {payload[0].payload.orders}
            </span>
          </div>
        </div>
      );
    }
    return null;
  };

  const CustomPieTooltip = ({ active, payload }: any) => {
    if (active && payload && payload.length) {
      const data = payload[0].payload;
      return (
        <div className="bg-slate-900/95 text-white p-3 rounded-lg border border-slate-800 shadow-xl text-xs backdrop-blur-sm">
          <p className="font-semibold text-slate-200">{data.method}</p>
          <div className="flex flex-col gap-1 mt-1 text-slate-300">
            <span>Revenue: <strong className="text-white">{formatCurrency(data.revenue)}</strong></span>
            <span>Share: <strong className="text-indigo-300">{data.percentage}%</strong></span>
            <span>Count: <strong className="text-white">{data.transactions} txn</strong></span>
          </div>
        </div>
      );
    }
    return null;
  };

  return (
    <div className="space-y-6">
      {/* Visual Charts Row */}
      <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
        {/* Main Timeline Revenue Area Chart */}
        <motion.div
          initial={{ opacity: 0, scale: 0.98 }}
          animate={{ opacity: 1, scale: 1 }}
          className="bg-slate-900 rounded-xl border border-slate-800 p-6 shadow-sm lg:col-span-2 flex flex-col h-[380px]"
        >
          <div className="flex justify-between items-center mb-4">
            <div>
              <h3 className="font-bold text-slate-100 flex items-center gap-1.5">
                <TrendingUp className="w-5 h-5 text-indigo-400" />
                Revenue Timeline
              </h3>
              <p className="text-xs text-slate-500 mt-0.5">
                Daily sales trajectory across selected date range
              </p>
            </div>
            <div className="flex items-center gap-4 text-xs font-semibold text-slate-400">
              <span className="flex items-center gap-1.5">
                <span className="w-2.5 h-2.5 rounded-full bg-indigo-500" />
                Daily Revenue
              </span>
            </div>
          </div>

          <div className="flex-1 w-full min-h-[260px]">
            {dailySales.length === 0 ? (
              <div className="h-full flex flex-col items-center justify-center text-slate-500 text-sm py-12">
                <Package className="w-12 h-12 stroke-1 text-slate-700 mb-2" />
                No data within selected filters.
              </div>
            ) : (
              <ResponsiveContainer width="100%" height="100%">
                <AreaChart data={dailySales} margin={{ top: 5, right: 10, left: -20, bottom: 0 }}>
                  <defs>
                    <linearGradient id="colorRevenue" x1="0" y1="0" x2="0" y2="1">
                      <stop offset="5%" stopColor="#6366f1" stopOpacity={0.25} />
                      <stop offset="95%" stopColor="#6366f1" stopOpacity={0} />
                    </linearGradient>
                  </defs>
                  <CartesianGrid strokeDasharray="3 3" vertical={false} stroke="#1e293b" />
                  <XAxis
                    dataKey="date"
                    axisLine={false}
                    tickLine={false}
                    tick={{ fill: "#94a3b8", fontSize: 10, fontWeight: 500 }}
                  />
                  <YAxis
                    axisLine={false}
                    tickLine={false}
                    tick={{ fill: "#94a3b8", fontSize: 10, fontWeight: 500 }}
                  />
                  <Tooltip content={<CustomAreaTooltip />} />
                  <Area
                    type="monotone"
                    dataKey="revenue"
                    stroke="#6366f1"
                    strokeWidth={2.5}
                    fillOpacity={1}
                    fill="url(#colorRevenue)"
                  />
                </AreaChart>
              </ResponsiveContainer>
            )}
          </div>
        </motion.div>

        {/* Payment Shares Pie/Donut Chart */}
        <motion.div
          initial={{ opacity: 0, scale: 0.98 }}
          animate={{ opacity: 1, scale: 1 }}
          transition={{ delay: 0.1 }}
          className="bg-slate-900 rounded-xl border border-slate-800 p-6 shadow-sm flex flex-col h-[380px]"
        >
          <div>
            <h3 className="font-bold text-slate-100 flex items-center gap-1.5">
              <DollarSign className="w-5 h-5 text-emerald-400" />
              Payment Share
            </h3>
            <p className="text-xs text-slate-500 mt-0.5">
              Breakdown of total revenue by payment method
            </p>
          </div>

          <div className="flex-1 w-full flex items-center justify-center min-h-[220px]">
            {paymentStats.length === 0 ? (
              <div className="text-slate-500 text-sm">No payment data available.</div>
            ) : (
              <ResponsiveContainer width="100%" height="100%">
                <PieChart>
                  <Pie
                    data={paymentStats}
                    cx="50%"
                    cy="50%"
                    innerRadius={65}
                    outerRadius={85}
                    paddingAngle={3}
                    dataKey="revenue"
                    nameKey="method"
                  >
                    {paymentStats.map((entry, index) => (
                      <Cell key={`cell-${index}`} fill={COLORS[index % COLORS.length]} />
                    ))}
                  </Pie>
                  <Tooltip content={<CustomPieTooltip />} />
                  <Legend
                    verticalAlign="bottom"
                    iconSize={8}
                    iconType="circle"
                    formatter={(value) => <span className="text-[11px] font-medium text-slate-400">{value}</span>}
                  />
                </PieChart>
              </ResponsiveContainer>
            )}
          </div>
        </motion.div>
      </div>

      {/* Sub Visualizations Grid */}
      <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
        {/* Top Product Leaderboard */}
        <motion.div
          initial={{ opacity: 0, y: 15 }}
          animate={{ opacity: 1, y: 0 }}
          className="bg-slate-900 rounded-xl border border-slate-800 p-6 shadow-sm flex flex-col justify-between"
        >
          <div>
            <div className="flex justify-between items-center mb-4">
              <div>
                <h3 className="font-bold text-slate-100 flex items-center gap-1.5">
                  <Package className="w-5 h-5 text-indigo-400" />
                  Top Products Sold
                </h3>
                <p className="text-xs text-slate-500 mt-0.5">
                  Best-selling items based on revenue generated
                </p>
              </div>
              <span className="text-[10px] bg-indigo-950/60 text-indigo-400 font-bold uppercase tracking-wider px-2.5 py-0.5 rounded-full border border-indigo-900/50">
                Units Listed
              </span>
            </div>

            <div className="space-y-4 my-2">
              {productStats.length === 0 ? (
                <div className="text-slate-500 text-sm py-8 text-center">No products found.</div>
              ) : (
                productStats.map((prod, index) => {
                  const maxRevenue = productStats[0]?.revenue || 1;
                  const ratio = (prod.revenue / maxRevenue) * 100;

                  return (
                    <div key={prod.name} className="space-y-1.5">
                      <div className="flex justify-between items-center text-xs">
                        <span className="font-semibold text-slate-300 flex items-center gap-1.5 truncate max-w-[200px] md:max-w-[280px]">
                          <span className="w-5 h-5 flex items-center justify-center rounded-full bg-slate-800 text-[10px] font-bold text-slate-400 border border-slate-700/60">
                            {index + 1}
                          </span>
                          {prod.name}
                        </span>
                        <div className="text-right flex items-center gap-2">
                          <span className="font-bold text-slate-100">
                            {formatCurrency(prod.revenue)}
                          </span>
                          <span className="text-[10px] text-slate-400 bg-slate-950 border border-slate-800 px-1.5 py-0.5 rounded">
                            {prod.units} sold
                          </span>
                        </div>
                      </div>
                      <div className="w-full h-2 bg-slate-950 rounded-full overflow-hidden border border-slate-900">
                        <motion.div
                          initial={{ width: 0 }}
                          animate={{ width: `${ratio}%` }}
                          transition={{ duration: 0.8, ease: "easeOut" }}
                          className="h-full rounded-full bg-indigo-500"
                        />
                      </div>
                    </div>
                  );
                })
              )}
            </div>
          </div>
        </motion.div>

        {/* Dynamic Insights / Quick Insights Bulletins */}
        <motion.div
          initial={{ opacity: 0, y: 15 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ delay: 0.1 }}
          className="bg-slate-900 rounded-xl border border-slate-800 p-6 shadow-sm flex flex-col justify-between"
        >
          <div>
            <h3 className="font-bold text-slate-100 flex items-center gap-1.5 mb-4">
              <ShieldCheck className="w-5 h-5 text-emerald-400" />
              Automated Data Insights
            </h3>

            <div className="space-y-3">
              {filteredOrders.length > 0 ? (
                <>
                  <div className="flex items-start gap-3 p-3 rounded-lg bg-emerald-950/40 border border-emerald-800/30">
                    <span className="text-lg mt-0.5">💡</span>
                    <div>
                      <h4 className="text-xs font-bold text-slate-200">Highest Ticket Item</h4>
                      <p className="text-xs text-slate-400 mt-0.5 leading-relaxed">
                        The premium{" "}
                        <strong className="text-slate-200">Premium Tailored Trousers</strong> is
                        generating high margins at <span className="font-semibold text-emerald-400">$175.00</span> per order.
                      </p>
                    </div>
                  </div>

                  <div className="flex items-start gap-3 p-3 rounded-lg bg-indigo-950/40 border border-indigo-800/30">
                    <span className="text-lg mt-0.5">💳</span>
                    <div>
                      <h4 className="text-xs font-bold text-slate-200">Dominant Payment Flow</h4>
                      <p className="text-xs text-slate-400 mt-0.5 leading-relaxed">
                        {paymentStats[0] ? (
                          <>
                            <strong className="text-slate-200">{paymentStats[0].method}</strong> constitutes the leading checkout method, yielding{" "}
                            <span className="font-semibold text-indigo-400">{formatCurrency(paymentStats[0].revenue)}</span> in total volume (
                            {paymentStats[0].percentage}% share).
                          </>
                        ) : (
                          "Calculations are active based on your chosen criteria."
                        )}
                      </p>
                    </div>
                  </div>

                  <div className="flex items-start gap-3 p-3 rounded-lg bg-amber-950/40 border border-amber-800/30">
                    <span className="text-lg mt-0.5">📈</span>
                    <div>
                      <h4 className="text-xs font-bold text-slate-200">Transaction Density</h4>
                      <p className="text-xs text-slate-400 mt-0.5 leading-relaxed">
                        A total of <strong className="text-slate-200">{filteredOrders.length} products</strong> were purchased in this slice. Average transaction value stands at{" "}
                        <span className="font-semibold text-amber-600">
                          {formatCurrency(filteredOrders.reduce((sum, o) => sum + o.price, 0) / filteredOrders.length)}
                        </span>.
                      </p>
                    </div>
                  </div>
                </>
              ) : (
                <div className="text-slate-500 text-sm text-center py-12">
                  Apply filters or adjust parameters to receive automated dataset insights.
                </div>
              )}
            </div>
          </div>
        </motion.div>
      </div>
    </div>
  );
};
