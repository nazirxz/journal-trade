export const DEFAULT_SESSIONS = [
  { label: "Pre-Market", slug: "pre-market", start_time: "07:00", end_time: "08:55", color: "#f59e0b", sort_order: 0 },
  { label: "Morning", slug: "morning", start_time: "09:00", end_time: "11:30", color: "#3b82f6", sort_order: 1 },
  { label: "Afternoon", slug: "afternoon", start_time: "13:30", end_time: "15:00", color: "#8b5cf6", sort_order: 2 },
  { label: "Closing", slug: "closing", start_time: "15:00", end_time: "16:00", color: "#ef4444", sort_order: 3 },
];

export const DEFAULT_SECTORS = [
  { name: "Perbankan", code: "FINANCE", color: "#3b82f6", description: "Sektor keuangan dan perbankan", sort_order: 0 },
  { name: "Energi", code: "ENERGY", color: "#f59e0b", description: "Sektor energi dan pertambangan", sort_order: 1 },
  { name: "Konsumer", code: "CONSUMER", color: "#10b981", description: "Sektor barang konsumsi", sort_order: 2 },
  { name: "Infrastruktur", code: "INFRA", color: "#8b5cf6", description: "Sektor infrastruktur dan utilitas", sort_order: 3 },
  { name: "Teknologi", code: "TECH", color: "#06b6d4", description: "Sektor teknologi informasi", sort_order: 4 },
  { name: "Properti", code: "PROPERTY", color: "#f97316", description: "Sektor properti dan real estate", sort_order: 5 },
];
