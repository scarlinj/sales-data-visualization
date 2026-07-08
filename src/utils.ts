import { Order } from "./types";

// Format value as USD currency
export const formatCurrency = (val: number): string => {
  return new Intl.NumberFormat("en-US", {
    style: "currency",
    currency: "USD",
  }).format(val);
};

// Format standard date
export const formatDate = (dateStr: string): string => {
  const date = new Date(dateStr);
  return date.toLocaleDateString("en-US", {
    month: "short",
    day: "numeric",
    year: "numeric",
  });
};

// Group orders by date to calculate daily revenue & units sold
export interface DailySales {
  date: string;
  rawDate: string;
  revenue: number;
  orders: number;
  items: number;
}

export const getDailySales = (orders: Order[]): DailySales[] => {
  const grouped: { [key: string]: { revenue: number; items: number; orderIds: Set<string> } } = {};

  orders.forEach((o) => {
    if (!grouped[o.date]) {
      grouped[o.date] = { revenue: 0, items: 0, orderIds: new Set() };
    }
    grouped[o.date].revenue += o.price;
    grouped[o.date].items += 1;
    grouped[o.date].orderIds.add(o.id);
  });

  return Object.keys(grouped)
    .sort()
    .map((dateStr) => {
      // Format to readable: e.g. "Aug 15"
      const dateObj = new Date(dateStr);
      const formatted = dateObj.toLocaleDateString("en-US", {
        month: "short",
        day: "numeric",
      });
      return {
        date: formatted,
        rawDate: dateStr,
        revenue: Math.round(grouped[dateStr].revenue * 100) / 100,
        orders: grouped[dateStr].orderIds.size,
        items: grouped[dateStr].items,
      };
    });
};

// Group by Product
export interface ProductStat {
  name: string;
  revenue: number;
  units: number;
  avgPrice: number;
  paymentMethods: { [method: string]: number };
  topPaymentMethod: string;
}

export const getProductStats = (orders: Order[]): ProductStat[] => {
  const stats: { [name: string]: ProductStat } = {};

  orders.forEach((o) => {
    if (!stats[o.product]) {
      stats[o.product] = {
        name: o.product,
        revenue: 0,
        units: 0,
        avgPrice: o.price, // Will calculate average at the end
        paymentMethods: {},
        topPaymentMethod: "",
      };
    }

    stats[o.product].revenue += o.price;
    stats[o.product].units += 1;

    // Track payment methods for this product
    const pm = o.paymentMethod;
    stats[o.product].paymentMethods[pm] = (stats[o.product].paymentMethods[pm] || 0) + 1;
  });

  return Object.values(stats).map((p) => {
    p.revenue = Math.round(p.revenue * 100) / 100;
    p.avgPrice = Math.round((p.revenue / p.units) * 100) / 100;

    // Find the most frequent payment method
    let topPm = "None";
    let maxCount = -1;
    Object.entries(p.paymentMethods).forEach(([method, count]) => {
      if (count > maxCount) {
        maxCount = count;
        topPm = method;
      }
    });
    p.topPaymentMethod = topPm;

    return p;
  }).sort((a, b) => b.revenue - a.revenue); // sort by revenue descending
};

// Group by Payment Method
export interface PaymentStat {
  method: string;
  revenue: number;
  transactions: number;
  avgSpend: number;
  percentage: number;
}

export const getPaymentStats = (orders: Order[], totalRevenue: number): PaymentStat[] => {
  const stats: { [method: string]: { revenue: number; transactions: number } } = {};

  orders.forEach((o) => {
    if (!stats[o.paymentMethod]) {
      stats[o.paymentMethod] = { revenue: 0, transactions: 0 };
    }
    stats[o.paymentMethod].revenue += o.price;
    stats[o.paymentMethod].transactions += 1;
  });

  return Object.entries(stats).map(([method, data]) => {
    const rev = Math.round(data.revenue * 100) / 100;
    return {
      method,
      revenue: rev,
      transactions: data.transactions,
      avgSpend: Math.round((rev / data.transactions) * 100) / 100,
      percentage: totalRevenue > 0 ? Math.round((rev / totalRevenue) * 1000) / 10 : 0,
    };
  }).sort((a, b) => b.revenue - a.revenue);
};

// Group by Day of Week
export interface WeekdayStat {
  dayName: string;
  dayIndex: number; // 0 for Sunday, 1 for Monday etc.
  revenue: number;
  transactions: number;
}

export const getWeekdayStats = (orders: Order[]): WeekdayStat[] => {
  const days = [
    { dayName: "Sunday", dayIndex: 0, revenue: 0, transactions: 0 },
    { dayName: "Monday", dayIndex: 1, revenue: 0, transactions: 0 },
    { dayName: "Tuesday", dayIndex: 2, revenue: 0, transactions: 0 },
    { dayName: "Wednesday", dayIndex: 3, revenue: 0, transactions: 0 },
    { dayName: "Thursday", dayIndex: 4, revenue: 0, transactions: 0 },
    { dayName: "Friday", dayIndex: 5, revenue: 0, transactions: 0 },
    { dayName: "Saturday", dayIndex: 6, revenue: 0, transactions: 0 },
  ];

  orders.forEach((o) => {
    const date = new Date(o.date);
    const dayIndex = date.getDay(); // 0-6
    days[dayIndex].revenue += o.price;
    days[dayIndex].transactions += 1;
  });

  return days.map((d) => ({
    ...d,
    revenue: Math.round(d.revenue * 100) / 100,
  }));
};

// Helper to filter orders by custom fields
export const filterOrders = (
  orders: Order[],
  search: string,
  paymentMethod: string,
  minPrice: number,
  maxPrice: number,
  startDate: string,
  endDate: string
): Order[] => {
  return orders.filter((o) => {
    // Search filter (ID or Product)
    const matchesSearch =
      o.product.toLowerCase().includes(search.toLowerCase()) ||
      o.id.toLowerCase().includes(search.toLowerCase());

    // Payment method filter
    const matchesPayment = paymentMethod === "All" || o.paymentMethod === paymentMethod;

    // Price filter
    const matchesPrice = o.price >= minPrice && o.price <= maxPrice;

    // Date filter
    const matchesDate = (!startDate || o.date >= startDate) && (!endDate || o.date <= endDate);

    return matchesSearch && matchesPayment && matchesPrice && matchesDate;
  });
};
