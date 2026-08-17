export type FeatureTutorial = {
  videoUrl: string;
  title: string;
  label?: string;
};

const drive = (id: string) =>
  `https://drive.google.com/file/d/${id}/view?usp=drive_link`;

export const FEATURE_TUTORIALS = {
  balanceInvoices: [
    {
      videoUrl: drive("1awtf68flBguUKkKSVD9iV3yijHoK30sd"),
      title: "How to use Balance Invoices",
    },
  ],
  banks: [
    {
      videoUrl: drive("1nOJrBxdCedO5-PfxHJS3FKOPpYWhCrms"),
      title: "How to use Banks",
    },
  ],
  billingConsultation: [
    {
      videoUrl: drive("1TGHrKObj8rAzXPMvkgVOtuRZU7wLTnY_"),
      title: "How to use Billing Consultation",
    },
  ],
  catalog: [
    {
      videoUrl: drive("1yR6zhgjhGz_2TXMxmwv2VtQP9SAB-EIo"),
      title: "How to use Catalog",
    },
  ],
  clients: [
    {
      videoUrl: drive("1qKLe07oGqRWtMLQpv6AoeYTz5lRaOFNz"),
      title: "How to use Clients",
    },
  ],
  creditAndDebitNotes: [
    {
      videoUrl: drive("1PqvcKSGrzVZ5BYmV4B_Blbly4knLHO8h"),
      title: "How to use Credit and Debit Notes",
    },
  ],
  dispatchOrders: [
    {
      videoUrl: drive("1kEWtq9qvo5t2m_DXdG9AvRzAQf1apnZC"),
      title: "How to create a Dispatch Order (part 1)",
      label: "How-to video · Create (part 1)",
    },
    {
      videoUrl: drive("1lmFdC7ecExIVOgOTmSKiogWDRd3rXzke"),
      title: "How to create a Dispatch Order (part 2)",
      label: "How-to video · Create (part 2)",
    },
    {
      videoUrl: drive("18I9eP9xFmRk78iObDhR2NXPUU7GpjIgh"),
      title: "How to convert a Dispatch Order to an Invoice",
      label: "How-to video · Convert to invoice",
    },
  ],
  documents: [
    {
      videoUrl: drive("1A17xiTew_KHPgP0FERy4wBqEcrJu9UwK"),
      title: "How to use Documents",
    },
  ],
  expensesCatalog: [
    {
      videoUrl: drive("1IVJ0-yTdn3W59d-4mTtrDQorTr2XQpDa"),
      title: "How to use Expense Catalog",
    },
  ],
  inventoryDashboard: [
    {
      videoUrl: drive("1ZIamAHiHiLwE6t2VOZxyhYPGXVXRqU9_"),
      title: "How to use Inventory Dashboard",
    },
  ],
  inventoryGroups: [
    {
      videoUrl: drive("1krdVR9P53EIUELVz-CXv6hEOLXQbgWfy"),
      title: "How to use Inventory Groups",
    },
  ],
  invoicesAndStatements: [
    {
      videoUrl: drive("1UbKFa9ysMIvdfOZXwZbc6vH9ozYhPpyD"),
      title: "How to use Invoices and Statements",
    },
  ],
  kardex: [
    {
      videoUrl: drive("1lJB9ip_dZT_yySqL3Ts3E9tmNkH0X8EE"),
      title: "How to use Kardex",
    },
  ],
  liquidations: [
    {
      videoUrl: drive("1xXQp85mIF6CmOWkfQqx11zd6vo028Q4R"),
      title: "How to use Liquidations",
    },
  ],
  measurementUnits: [
    {
      videoUrl: drive("1TfyfzTI_xH-Phe3PRFw8viQRyS_sZu7B"),
      title: "How to use Measurement Units",
    },
  ],
  movementTypes: [
    {
      videoUrl: drive("1jhqGldprUcRihKYf7mGZfT_Xb1PaNflA"),
      title: "How to use Movement Types",
    },
  ],
  movements: [
    {
      videoUrl: drive("1DEDBwTwyfd9wM_-F7kOtj3uYW5Ryavjf"),
      title: "How to use Movements",
    },
  ],
  organizations: [
    {
      videoUrl: drive("1WqqLLnyNqo8_43ei5HTdXG7NGc9hY-99"),
      title: "How to use Organizations",
    },
  ],
  payableAccounts: [
    {
      videoUrl: drive("1iXcDwL7Ec7Lj2IXpYU_e3Xw5ntRnTBMd"),
      title: "How to use Accounts Payable",
    },
  ],
  payableInvoice: [
    {
      videoUrl: drive("1SEIZ1R8svdzgevn9W95JjWcVXrpP4qus"),
      title: "How to use Payable Invoices",
    },
  ],
  purchaseOrders: [
    {
      videoUrl: drive("1PSpr5_RD7kQTpcrZXqXyXJlXbAOtL-92"),
      title: "How to use Purchase Orders and Package Lists",
      label: "How-to video · PO & package list",
    },
    {
      videoUrl: drive("1pXZ0Xk9G_qeAxdupNxvwWqGzDlL-8sie"),
      title: "How to use Secondary Purchase Orders",
      label: "How-to video · Secondary PO",
    },
  ],
  periods: [
    {
      videoUrl: drive("1Bx8D6at1U7kwDl1HUMUK_G2k9K7J3czb"),
      title: "How to use Periods",
    },
  ],
  suppliers: [
    {
      videoUrl: drive("1QWXWwgJoTR57UrCdlLxerppNw0kxruVc"),
      title: "How to use Suppliers",
    },
  ],
  vendors: [
    {
      videoUrl: drive("1ww_8_eTAVnF55MAZMIl-mQ9SM5NLOpQS"),
      title: "How to use Vendors",
    },
  ],
  warehouses: [
    {
      videoUrl: drive("1W0AnfCWOPzQTbNu1B1jxa2AL4KQlQ1TE"),
      title: "How to use Warehouses",
    },
  ],
} satisfies Record<string, FeatureTutorial[]>;

export type FeatureTutorialKey = keyof typeof FEATURE_TUTORIALS;
