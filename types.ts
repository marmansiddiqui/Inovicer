
export interface Item {
  id: string;
  name: string;
  description: string;
  quantity: number;
  rate: number;
}

export interface Customer {
  id: string;
  name: string;
  email?: string;
  address?: string;
  previousReading?: number;
}

export enum InvoiceType {
  Standard = 'Standard',
  Electricity = 'Electricity',
}

export enum InvoiceStatus {
  Paid = 'Paid',
  Unpaid = 'Unpaid',
  Overdue = 'Overdue',
  Draft = 'Draft',
}

export interface Invoice {
  id: string;
  invoiceNumber: string;
  type: InvoiceType;
  status: InvoiceStatus;
  customer: Customer;
  items: Item[];
  taxRate: number; // Percentage
  discount: {
    type: 'percentage' | 'flat';
    value: number;
  };
  subtotal: number;
  taxAmount: number;
  discountAmount: number;
  grandTotal: number;
  issueDate: string;
  dueDate: string;
  // Electricity specific
  previousReading?: number;
  currentReading?: number;
  unitRate?: number;
  fixedCharges?: number;
}

export type View = 'dashboard' | 'new-invoice' | 'history' | 'customers';
