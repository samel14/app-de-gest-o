
import { useState, useCallback } from 'react';
import { Product, Order, OrderStatus, SalesData, PaymentMethod, ReceiptStatus, CompanyInfo, AppSettings, Customer } from '../types';

const initialProducts: Product[] = [
  { id: 'p1', name: 'Notebook Gamer Avançado', description: 'Notebook de alta performance para jogos e trabalho pesado.', price: 7499.99, stock: 15, imageUrl: 'https://picsum.photos/seed/laptop/400/400' },
  { id: 'p2', name: 'Smartphone Pro Max', description: 'O mais novo smartphone com câmera tripla e tela OLED.', price: 5999.00, stock: 30, imageUrl: 'https://picsum.photos/seed/phone/400/400' },
  { id: 'p3', name: 'Fone de Ouvido Sem Fio', description: 'Fone com cancelamento de ruído ativo e 20h de bateria.', price: 899.90, stock: 50, imageUrl: 'https://picsum.photos/seed/headphones/400/400' },
  { id: 'p4', name: 'Smartwatch Esportivo', description: 'Relógio inteligente com GPS, monitor cardíaco e oxímetro.', price: 1299.00, stock: 25, imageUrl: 'https://picsum.photos/seed/watch/400/400' },
];

const initialCustomers: Customer[] = [
  { id: 'c1', name: 'Carlos Silva', email: 'carlos@email.com', phone: '(11) 98765-4321', cpf: '123.456.789-00', address: 'Rua A, 123' },
  { id: 'c2', name: 'Ana Pereira', email: 'ana@email.com', phone: '(11) 91234-5678', cpf: '987.654.321-11', address: 'Av. Paulista, 1000' },
  { id: 'c3', name: 'João Costa', email: 'joao@email.com', phone: '(21) 99887-7665', cpf: '456.789.123-22', address: 'Rua das Pedras, 50' },
];

const initialOrders: Order[] = [
  { id: 'o1', customerName: 'Carlos Silva', date: '2023-10-26', total: 7499.99, status: OrderStatus.Delivered, paymentMethod: PaymentMethod.Card, receiptStatus: ReceiptStatus.Sent, items: [{ productId: 'p1', productName: 'Notebook Gamer Avançado', quantity: 1, price: 7499.99, imageUrl: 'https://picsum.photos/seed/laptop/400/400' }] },
  { id: 'o2', customerName: 'Ana Pereira', date: '2023-10-25', total: 6898.90, status: OrderStatus.Shipped, paymentMethod: PaymentMethod.Pix, receiptStatus: ReceiptStatus.Sent, items: [{ productId: 'p2', productName: 'Smartphone Pro Max', quantity: 1, price: 5999.00, imageUrl: 'https://picsum.photos/seed/phone/400/400' }, { productId: 'p3', productName: 'Fone de Ouvido Sem Fio', quantity: 1, price: 899.90, imageUrl: 'https://picsum.photos/seed/headphones/400/400' }] },
  { id: 'o3', customerName: 'João Costa', date: '2023-10-27', total: 1299.00, status: OrderStatus.Pending, paymentMethod: PaymentMethod.Credit, receiptStatus: ReceiptStatus.NotSent, items: [{ productId: 'p4', productName: 'Smartwatch Esportivo', quantity: 1, price: 1299.00, imageUrl: 'https://picsum.photos/seed/watch/400/400' }], installments: [{ number: 1, value: 1299.00, dueDate: '2023-11-27', status: 'Pending', amountPaid: 0 }] },
];

const initialSalesData: SalesData[] = [
  { name: 'Seg', vendas: 2400 },
  { name: 'Ter', vendas: 1398 },
  { name: 'Qua', vendas: 9800 },
  { name: 'Qui', vendas: 3908 },
  { name: 'Sex', vendas: 4800 },
  { name: 'Sáb', vendas: 3800 },
  { name: 'Dom', vendas: 4300 },
];

const initialCompanyInfo: CompanyInfo = {
    name: 'Sua Loja Incrível',
    cnpj: '00.000.000/0001-00',
    address: 'Rua das Flores, 123, São Paulo, SP',
    phone: '(11) 99999-8888',
    email: 'contato@sualoja.com',
    logo: ''
};

const initialAppSettings: AppSettings = {
    theme: 'light',
    autoSendReceipt: true,
    saveToDrive: false
};

export const useStoreData = () => {
  const [products, setProducts] = useState<Product[]>(initialProducts);
  const [customers, setCustomers] = useState<Customer[]>(initialCustomers);
  const [orders, setOrders] = useState<Order[]>(initialOrders);
  const [salesData] = useState<SalesData[]>(initialSalesData);
  const [companyInfo, setCompanyInfo] = useState<CompanyInfo>(initialCompanyInfo);
  const [appSettings, setAppSettings] = useState<AppSettings>(initialAppSettings);

  // Product Logic
  const addProduct = useCallback((product: Omit<Product, 'id'>) => {
    setProducts(prev => [...prev, { ...product, id: `p${Date.now()}` }]);
  }, []);

  const updateProduct = useCallback((updatedProduct: Product) => {
    setProducts(prev => prev.map(p => p.id === updatedProduct.id ? updatedProduct : p));
  }, []);

  const deleteProduct = useCallback((productId: string) => {
    setProducts(prev => prev.filter(p => p.id !== productId));
  }, []);
  
  const getProductById = useCallback((productId: string) => {
    return products.find(p => p.id === productId);
  }, [products]);

  // Customer Logic
  const addCustomer = useCallback((customer: Omit<Customer, 'id'>) => {
    setCustomers(prev => [...prev, { ...customer, id: `c${Date.now()}` }]);
  }, []);

  const updateCustomer = useCallback((updatedCustomer: Customer) => {
    setCustomers(prev => prev.map(c => c.id === updatedCustomer.id ? updatedCustomer : c));
  }, []);

  const deleteCustomer = useCallback((customerId: string) => {
    setCustomers(prev => prev.filter(c => c.id !== customerId));
  }, []);

  // Order Logic
  const updateOrderStatus = useCallback((orderId: string, status: OrderStatus) => {
    setOrders(prev => prev.map(o => o.id === orderId ? { ...o, status } : o));
  }, []);

  const addOrder = useCallback((order: Order) => {
    // Initialize amountPaid for new installments
    const orderWithInitializedInstallments = {
        ...order,
        installments: order.installments?.map(inst => ({...inst, amountPaid: 0}))
    };

    setOrders(prev => [orderWithInitializedInstallments, ...prev]);
    setProducts(prevProducts => {
      return prevProducts.map(product => {
        const itemInOrder = order.items.find(item => item.productId === product.id);
        if (itemInOrder) {
          return { ...product, stock: Math.max(0, product.stock - itemInOrder.quantity) };
        }
        return product;
      });
    });
  }, []);

  // Nova função para processar pagamento flexível
  const processCustomerPayment = useCallback((customerName: string, amount: number) => {
    let remainingAmount = amount;

    setOrders(prevOrders => {
        // 1. Encontrar todos os pedidos do cliente com status pendente no crediário
        // Precisamos clonar profundamente para não mutar o estado diretamente durante o loop
        const newOrders = JSON.parse(JSON.stringify(prevOrders)) as Order[];
        
        // Coletar todas as parcelas de todos os pedidos do cliente
        const allInstallments: { orderIndex: number, instIndex: number, dueDate: Date }[] = [];

        newOrders.forEach((order, orderIndex) => {
            if (order.customerName === customerName && order.paymentMethod === PaymentMethod.Credit && order.installments) {
                order.installments.forEach((inst, instIndex) => {
                    if (inst.status === 'Pending') {
                        allInstallments.push({ 
                            orderIndex, 
                            instIndex, 
                            dueDate: new Date(inst.dueDate) 
                        });
                    }
                });
            }
        });

        // 2. Ordenar parcelas por vencimento (mais antigas primeiro)
        allInstallments.sort((a, b) => a.dueDate.getTime() - b.dueDate.getTime());

        // 3. Abater o valor
        for (const ref of allInstallments) {
            if (remainingAmount <= 0.009) break; // Evitar erros de arredondamento

            const order = newOrders[ref.orderIndex];
            const installment = order.installments![ref.instIndex];
            
            const remainingDebt = installment.value - installment.amountPaid;
            
            if (remainingAmount >= remainingDebt) {
                // Paga a parcela completa
                installment.amountPaid = installment.value;
                installment.status = 'Paid';
                installment.paidDate = new Date().toISOString();
                remainingAmount -= remainingDebt;
            } else {
                // Paga parcialmente
                installment.amountPaid += remainingAmount;
                remainingAmount = 0;
            }
        }

        return newOrders;
    });
  }, []);

  const payInstallment = useCallback((orderId: string, installmentNumber: number) => {
      // Mantida para compatibilidade, mas a UI agora usa processCustomerPayment
      setOrders(prev => prev.map(order => {
        if (order.id === orderId && order.installments) {
            const updatedInstallments = order.installments.map(inst => {
                if (inst.number === installmentNumber) {
                    return { ...inst, status: 'Paid' as const, paidDate: new Date().toISOString(), amountPaid: inst.value };
                }
                return inst;
            });
            return { ...order, installments: updatedInstallments };
        }
        return order;
    }));
  }, []);
  
  // Settings Logic
  const updateCompanyInfo = useCallback((info: CompanyInfo) => {
    setCompanyInfo(info);
  }, []);
  
  const updateAppSettings = useCallback((settings: Partial<AppSettings>) => {
    setAppSettings(prev => ({...prev, ...settings}));
  }, []);

  return {
    products,
    customers,
    orders,
    salesData,
    companyInfo,
    appSettings,
    addProduct,
    updateProduct,
    deleteProduct,
    getProductById,
    addCustomer,
    updateCustomer,
    deleteCustomer,
    addOrder,
    updateOrderStatus,
    payInstallment,
    processCustomerPayment, // Nova função exposta
    updateCompanyInfo,
    updateAppSettings,
  };
};
