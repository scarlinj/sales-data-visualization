import React from "react";
import { motion } from "motion/react";
import { MetricCardProps } from "../types";

export const MetricCard: React.FC<MetricCardProps> = ({
  title,
  value,
  icon,
  trend,
  color,
}) => {
  return (
    <motion.div
      initial={{ opacity: 0, y: 15 }}
      animate={{ opacity: 1, y: 0 }}
      whileHover={{ y: -4, transition: { duration: 0.2 } }}
      className="bg-slate-900 rounded-xl border border-slate-800 p-6 shadow-sm hover:shadow-md hover:border-slate-700/80 transition-all relative overflow-hidden"
    >
      {/* Decorative background pulse or highlight */}
      <div className={`absolute top-0 left-0 w-1.5 h-full ${color}`} />

      <div className="flex justify-between items-start">
        <div>
          <span className="text-xs font-semibold tracking-wider text-slate-500 uppercase">
            {title}
          </span>
          <h3 className="text-2xl font-bold text-slate-100 mt-2 tracking-tight">
            {value}
          </h3>
        </div>
        <div className={`p-3 rounded-lg bg-slate-950 text-slate-300 border border-slate-800`}>
          {icon}
        </div>
      </div>

      {trend && (
        <div className="flex items-center gap-1.5 mt-4 text-xs font-medium">
          <span
            className={`px-1.5 py-0.5 rounded flex items-center gap-0.5 border ${
              trend.isPositive
                ? "bg-emerald-950/50 border-emerald-800/50 text-emerald-400"
                : "bg-rose-950/50 border-rose-800/50 text-rose-400"
            }`}
          >
            {trend.isPositive ? "▲" : "▼"} {Math.abs(trend.value)}%
          </span>
          <span className="text-slate-500 text-[11px]">{trend.label}</span>
        </div>
      )}
    </motion.div>
  );
};
