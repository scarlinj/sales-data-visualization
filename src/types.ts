import React from "react";

export interface Order {
  id: string; // Order Number, e.g., TT-1001
  product: string; // Product name
  price: number; // Price as a number (parsed from e.g., $88.00)
  date: string; // Date string as YYYY-MM-DD
  paymentMethod: string; // Credit Card, Debit Card, Cash, eWallet
}

export interface MetricCardProps {
  title: string;
  value: string | number;
  icon: React.ReactNode;
  trend?: {
    value: number;
    isPositive: boolean;
    label: string;
  };
  color: string;
}

export type ViewTab = "overview" | "products" | "trends" | "payments" | "transactions";
