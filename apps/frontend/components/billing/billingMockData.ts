import { BillingInvoice, MonthlyRevenue } from "./billingTypes";

export const mockInvoices: BillingInvoice[] = [
  { id: "1", invoice_number: "INV-2024-001", client: "ABC Corporation", issue_date: "2024-10-01", due_date: "2024-10-31", amount: 15000, tax: 1500, total: 16500, status: "paid", payment_method: "Bank Transfer", notes: "Payment received on time." },
  { id: "2", invoice_number: "INV-2024-002", client: "XYZ Industries", issue_date: "2024-10-15", due_date: "2024-11-14", amount: 22000, tax: 2200, total: 24200, status: "paid", payment_method: "Credit Card" },
  { id: "3", invoice_number: "INV-2024-003", client: "Tech Solutions Ltd", issue_date: "2024-11-05", due_date: "2024-12-05", amount: 8500, tax: 850, total: 9350, status: "paid", payment_method: "Check" },
  { id: "4", invoice_number: "INV-2024-004", client: "Global Enterprises", issue_date: "2024-11-20", due_date: "2024-12-20", amount: 30000, tax: 3000, total: 33000, status: "overdue", payment_method: null, notes: "Client requested extension." },
  { id: "5", invoice_number: "INV-2024-005", client: "ABC Corporation", issue_date: "2024-12-01", due_date: "2024-12-31", amount: 12000, tax: 1200, total: 13200, status: "paid", payment_method: "Bank Transfer" },
  { id: "6", invoice_number: "INV-2024-006", client: "XYZ Industries", issue_date: "2024-12-10", due_date: "2025-01-09", amount: 18000, tax: 1800, total: 19800, status: "overdue", payment_method: null },
  { id: "7", invoice_number: "INV-2025-007", client: "Tech Solutions Ltd", issue_date: "2025-01-05", due_date: "2025-02-04", amount: 9500, tax: 950, total: 10450, status: "paid", payment_method: "Bank Transfer" },
  { id: "8", invoice_number: "INV-2025-008", client: "Global Enterprises", issue_date: "2025-01-15", due_date: "2025-02-14", amount: 25000, tax: 2500, total: 27500, status: "paid", payment_method: "Credit Card" },
  { id: "9", invoice_number: "INV-2025-009", client: "ABC Corporation", issue_date: "2025-02-01", due_date: "2025-03-03", amount: 14000, tax: 1400, total: 15400, status: "overdue", payment_method: null },
  { id: "10", invoice_number: "INV-2025-010", client: "XYZ Industries", issue_date: "2025-02-20", due_date: "2025-03-22", amount: 20000, tax: 2000, total: 22000, status: "pending", payment_method: null },
  { id: "11", invoice_number: "INV-2025-011", client: "Tech Solutions Ltd", issue_date: "2025-03-05", due_date: "2025-04-04", amount: 11000, tax: 1100, total: 12100, status: "pending", payment_method: null },
  { id: "12", invoice_number: "INV-2025-012", client: "Global Enterprises", issue_date: "2025-03-15", due_date: "2025-04-14", amount: 28000, tax: 2800, total: 30800, status: "pending", payment_method: null },
  { id: "13", invoice_number: "INV-2025-013", client: "ABC Corporation", issue_date: "2025-04-01", due_date: "2025-05-01", amount: 16000, tax: 1600, total: 17600, status: "pending", payment_method: null },
  { id: "14", invoice_number: "INV-2025-014", client: "XYZ Industries", issue_date: "2025-04-10", due_date: "2025-05-10", amount: 21000, tax: 2100, total: 23100, status: "pending", payment_method: null },
  { id: "15", invoice_number: "INV-2025-015", client: "Tech Solutions Ltd", issue_date: "2025-04-20", due_date: "2025-05-20", amount: 10000, tax: 1000, total: 11000, status: "pending", payment_method: null },
  { id: "16", invoice_number: "INV-2025-016", client: "Global Enterprises", issue_date: "2025-05-05", due_date: "2025-06-04", amount: 26000, tax: 2600, total: 28600, status: "pending", payment_method: null },
  { id: "17", invoice_number: "INV-2025-017", client: "ABC Corporation", issue_date: "2025-05-15", due_date: "2025-06-14", amount: 13500, tax: 1350, total: 14850, status: "pending", payment_method: null },
  { id: "18", invoice_number: "INV-2025-018", client: "XYZ Industries", issue_date: "2025-06-01", due_date: "2025-07-01", amount: 19000, tax: 1900, total: 20900, status: "pending", payment_method: null },
  { id: "19", invoice_number: "INV-2025-019", client: "Tech Solutions Ltd", issue_date: "2025-06-10", due_date: "2025-07-10", amount: 12500, tax: 1250, total: 13750, status: "pending", payment_method: null },
  { id: "20", invoice_number: "INV-2025-020", client: "Global Enterprises", issue_date: "2025-06-20", due_date: "2025-07-20", amount: 24000, tax: 2400, total: 26400, status: "pending", payment_method: null },
  { id: "21", invoice_number: "INV-2025-021", client: "Global Enterprises", issue_date: "2025-02-15", due_date: "2025-03-15", amount: 5000, tax: 500, total: 5500, status: "overdue", payment_method: null }
];

export const mockMonthlyRevenue: MonthlyRevenue[] = [
  { month: "Oct 2024", revenue: 37000, paid: 37000 },
  { month: "Nov 2024", revenue: 38500, paid: 8500 },
  { month: "Dec 2024", revenue: 30000, paid: 12000 },
  { month: "Jan 2025", revenue: 34500, paid: 34500 },
  { month: "Feb 2025", revenue: 39000, paid: 0 },
  { month: "Mar 2025", revenue: 39000, paid: 0 },
  { month: "Apr 2025", revenue: 47000, paid: 0 },
  { month: "May 2025", revenue: 39500, paid: 0 },
  { month: "Jun 2025", revenue: 55500, paid: 0 }
];
