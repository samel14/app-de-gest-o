
export enum OrderStatus {
  Pending = 'Pendente',
  Shipped = 'Enviado',
  Delivered = 'Entregue',
  Canceled = 'Cancelado',
}

export enum PaymentMethod {
  Cash = 'Dinheiro',
  Card = 'Cartão',
  Pix = 'PIX',
  Credit = 'Crediário',
}

export enum ReceiptStatus {
    Sent = 'Enviado',
    Failed = 'Falhou',
    NotSent = 'Não Enviado',
}

export interface Installment {
  number: number;
  value: number;
  dueDate: string; // ISO Date
  status: 'Pending' | 'Paid';
  paidDate?: string;
  amountPaid: number; // Quanto já foi pago desta parcela
}

export interface Product {
  id: string;
  name: string;
  description: string;
  price: number;
  stock: number;
  imageUrl: string;
}

export interface Customer {
  id: string;
  name: string;
  email: string;
  phone: string;
  cpf: string;
  address: string;
}

export interface Order {
  id: string;
  customerName: string;
  date: string;
  total: number;
  status: OrderStatus;
  paymentMethod: PaymentMethod;
  receiptStatus: ReceiptStatus;
  items: {
    productId: string;
    productName: string;
    quantity: number;
    price: number;
    imageUrl?: string;
  }[];
  installments?: Installment[];
}

export interface SalesData {
  name: string;
  vendas: number;
}

export interface CompanyInfo {
    name: string;
    cnpj: string;
    address: string;
    phone: string;
    email: string;
    logo: string; // base64 string
}

export interface AppSettings {
    theme: 'light' | 'dark';
    autoSendReceipt: boolean;
    saveToDrive: boolean;
}
