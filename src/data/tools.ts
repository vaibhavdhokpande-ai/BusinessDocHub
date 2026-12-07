export type DocumentTool = {
  title: string;
  description: string;
  category: string;
  icon: string;
  popular?: boolean;
  slug: string;
};

export const tools: DocumentTool[] = [
  {
    title: "Invoice Generator",
    description: "Create professional invoices for products and services.",
    category: "Invoicing",
    icon: "receipt",
    popular: true,
    slug: "invoice-generator",
  },
  {
    title: "Quotation Maker",
    description: "Prepare clear quotations and price estimates.",
    category: "Sales",
    icon: "file-check",
    popular: true,
    slug: "quotation-maker",
  },
  {
    title: "Purchase Order",
    description: "Create purchase orders for your suppliers.",
    category: "Purchasing",
    icon: "shopping-cart",
    popular: true,
    slug: "purchase-order-generator",
  },
  {
    title: "Proforma Invoice",
    description: "Generate preliminary invoices for your customers.",
    category: "Invoicing",
    icon: "file-text",
    slug: "proforma-invoice-generator",
  },
  {
    title: "Payment Receipt",
    description: "Create receipts for payments received.",
    category: "Payments",
    icon: "wallet",
    slug: "payment-receipt-maker",
  },
  {
    title: "Delivery Challan",
    description: "Prepare documents for goods dispatched.",
    category: "Delivery",
    icon: "truck",
    slug: "delivery-challan-generator",
  },
  {
    title: "Work Order",
    description: "Organize work instructions and job details.",
    category: "Operations",
    icon: "clipboard-list",
    slug: "work-order-generator",
  },
  {
    title: "Job Card",
    description: "Record service, workshop, and repair jobs.",
    category: "Operations",
    icon: "wrench",
    slug: "job-card-generator",
  },
  {
    title: "Packing Slip",
    description: "Create a printable, price-free list of shipment contents, quantities, and delivery details.",
    category: "Delivery",
    icon: "package",
    slug: "packing-slip-generator",
  },
  {
    title: "Expense Voucher",
    description: "Document business expenses and reimbursements.",
    category: "Payments",
    icon: "receipt-text",
    slug: "expense-voucher-generator",
  },
];

export const categories = [
  "All Tools",
  "Invoicing",
  "Sales",
  "Purchasing",
  "Delivery",
  "Payments",
  "Operations",
];
