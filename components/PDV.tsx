
import React, { useState, useMemo } from 'react';
import { Product, Customer, Order, OrderStatus, PaymentMethod, ReceiptStatus, Installment } from '../types';

type PDVProps = {
  products: Product[];
  customers: Customer[];
  addOrder: (order: Order) => void;
};

type CartItem = {
  productId: string;
  productName: string;
  price: number;
  quantity: number;
  imageUrl: string;
};

export const PDV: React.FC<PDVProps> = ({ products, customers, addOrder }) => {
  const [cart, setCart] = useState<CartItem[]>([]);
  const [searchQuery, setSearchQuery] = useState('');
  const [selectedCustomer, setSelectedCustomer] = useState<string>('');
  const [paymentMethod, setPaymentMethod] = useState<PaymentMethod>(PaymentMethod.Cash);
  const [discount, setDiscount] = useState<number>(0);
  const [customerSearch, setCustomerSearch] = useState('');
  const [installmentsCount, setInstallmentsCount] = useState<number>(1);

  // Sons de efeito (simulados)
  const playSuccessSound = () => {
    console.log("Beep!"); 
  };

  const filteredProducts = useMemo(() => {
    return products.filter(p => 
      p.name.toLowerCase().includes(searchQuery.toLowerCase()) && p.stock > 0
    );
  }, [products, searchQuery]);

  const filteredCustomers = useMemo(() => {
      if (!customerSearch) return customers;
      return customers.filter(c => c.name.toLowerCase().includes(customerSearch.toLowerCase()));
  }, [customers, customerSearch]);

  const addToCart = (product: Product) => {
    setCart(prev => {
      const existing = prev.find(item => item.productId === product.id);
      if (existing) {
        if (existing.quantity >= product.stock) {
            alert("Estoque insuficiente!");
            return prev;
        }
        return prev.map(item => 
          item.productId === product.id 
            ? { ...item, quantity: item.quantity + 1 } 
            : item
        );
      }
      return [...prev, { productId: product.id, productName: product.name, price: product.price, quantity: 1, imageUrl: product.imageUrl }];
    });
  };

  const removeFromCart = (productId: string) => {
    setCart(prev => prev.filter(item => item.productId !== productId));
  };

  const updateQuantity = (productId: string, delta: number) => {
    setCart(prev => {
        return prev.map(item => {
            if (item.productId === productId) {
                const productStock = products.find(p => p.id === productId)?.stock || 0;
                const newQuantity = item.quantity + delta;
                
                if (newQuantity > productStock) {
                    alert("Estoque máximo atingido!");
                    return item;
                }
                if (newQuantity <= 0) return item;
                
                return { ...item, quantity: newQuantity };
            }
            return item;
        });
    });
  };

  const subtotal = cart.reduce((sum, item) => sum + (item.price * item.quantity), 0);
  const total = Math.max(0, subtotal - discount);

  // Calculate installments preview
  const installmentsPreview = useMemo(() => {
      if (paymentMethod !== PaymentMethod.Credit || installmentsCount <= 1) return null;
      
      const valuePerInstallment = total / installmentsCount;
      const previews = [];
      for (let i = 1; i <= installmentsCount; i++) {
          const date = new Date();
          date.setDate(date.getDate() + (i * 30));
          previews.push({
              number: i,
              date: date,
              value: valuePerInstallment
          });
      }
      return previews;
  }, [total, installmentsCount, paymentMethod]);

  const handleCheckout = () => {
    if (cart.length === 0) {
      alert("O carrinho está vazio!");
      return;
    }

    if (paymentMethod === PaymentMethod.Credit && !selectedCustomer) {
      alert("Para vendas no Crediário, é obrigatório selecionar um cliente.");
      return;
    }

    const customer = customers.find(c => c.id === selectedCustomer);
    const customerName = customer ? customer.name : "Cliente Balcão";

    let generatedInstallments: Installment[] | undefined = undefined;
    
    if (paymentMethod === PaymentMethod.Credit) {
        const valuePerInstallment = total / installmentsCount;
        generatedInstallments = [];
        for (let i = 1; i <= installmentsCount; i++) {
            const date = new Date();
            date.setDate(date.getDate() + (i * 30));
            generatedInstallments.push({
                number: i,
                value: valuePerInstallment,
                dueDate: date.toISOString(),
                status: 'Pending',
                amountPaid: 0
            });
        }
    }

    const newOrder: Order = {
      id: `ord-${Date.now()}`,
      customerName,
      date: new Date().toISOString(),
      total: total,
      status: OrderStatus.Delivered, // PDV assume entrega imediata dos produtos
      paymentMethod: paymentMethod,
      receiptStatus: ReceiptStatus.NotSent,
      items: cart.map(item => ({
        productId: item.productId,
        productName: item.productName,
        quantity: item.quantity,
        price: item.price,
        imageUrl: item.imageUrl // Inclui a imagem no histórico do pedido
      })),
      installments: generatedInstallments
    };

    addOrder(newOrder);
    playSuccessSound();
    alert("Venda realizada com sucesso!");
    
    // Reset
    setCart([]);
    setDiscount(0);
    setSelectedCustomer('');
    setCustomerSearch('');
    setPaymentMethod(PaymentMethod.Cash);
    setInstallmentsCount(1);
  };

  return (
    <div className="flex flex-col lg:flex-row h-full bg-light dark:bg-dark">
      {/* Left Column: Product Selection */}
      <div className="w-full lg:w-2/3 p-6 flex flex-col overflow-hidden h-full">
        <div className="mb-6">
          <h1 className="text-3xl font-bold text-gray-800 dark:text-gray-100 mb-4">Frente de Caixa (PDV)</h1>
          <div className="relative">
            <input 
              type="text" 
              placeholder="Buscar produto (Nome)..." 
              value={searchQuery}
              onChange={(e) => setSearchQuery(e.target.value)}
              className="w-full p-4 pl-12 text-lg border rounded-lg shadow-sm bg-white dark:bg-gray-700 dark:border-gray-600 dark:text-white focus:ring-2 focus:ring-primary outline-none"
              autoFocus
            />
            <svg className="w-6 h-6 text-gray-400 absolute top-1/2 left-4 transform -translate-y-1/2" xmlns="http://www.w3.org/2000/svg" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M21 21l-6-6m2-5a7 7 0 11-14 0 7 7 0 0114 0z" />
            </svg>
          </div>
        </div>

        <div className="flex-1 overflow-y-auto grid grid-cols-2 md:grid-cols-3 xl:grid-cols-4 gap-4 pb-4">
          {filteredProducts.map(product => (
            <button 
              key={product.id} 
              onClick={() => addToCart(product)}
              className="bg-white dark:bg-dark-secondary p-4 rounded-lg shadow hover:shadow-lg transition-all duration-200 flex flex-col items-center text-center group border border-transparent hover:border-primary"
            >
              <img src={product.imageUrl} alt={product.name} className="w-24 h-24 object-cover rounded mb-3 group-hover:scale-105 transition-transform" />
              <h3 className="font-semibold text-gray-800 dark:text-gray-200 text-sm line-clamp-2 mb-1">{product.name}</h3>
              <p className="text-primary font-bold">R$ {product.price.toFixed(2)}</p>
              <p className="text-xs text-gray-500 dark:text-gray-400 mt-1">Estoque: {product.stock}</p>
            </button>
          ))}
          {filteredProducts.length === 0 && (
             <div className="col-span-full text-center text-gray-500 mt-10">Nenhum produto encontrado.</div>
          )}
        </div>
      </div>

      {/* Right Column: Cart & Checkout */}
      <div className="w-full lg:w-1/3 bg-white dark:bg-dark-secondary shadow-xl flex flex-col border-l dark:border-gray-700 h-full">
        <div className="p-6 bg-primary text-white">
            <h2 className="text-xl font-bold flex items-center">
                <svg xmlns="http://www.w3.org/2000/svg" className="h-6 w-6 mr-2" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                    <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M3 3h2l.4 2M7 13h10l4-8H5.4M7 13L5.4 5M7 13l-2.293 2.293c-.63.63-.184 1.707.707 1.707H17m0 0a2 2 0 100 4 2 2 0 000-4z" />
                </svg>
                Carrinho Atual
            </h2>
        </div>

        <div className="flex-1 overflow-y-auto p-4 space-y-3">
            {cart.length === 0 ? (
                <div className="h-full flex flex-col items-center justify-center text-gray-400">
                    <svg xmlns="http://www.w3.org/2000/svg" className="h-16 w-16 mb-4 opacity-50" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                        <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M16 11V7a4 4 0 00-8 0v4M5 9h14l1 12H4L5 9z" />
                    </svg>
                    <p>Seu carrinho está vazio</p>
                </div>
            ) : (
                cart.map(item => (
                    <div key={item.productId} className="flex items-center justify-between p-3 bg-gray-50 dark:bg-gray-700 rounded-lg">
                        <div className="flex items-center flex-1 overflow-hidden">
                            <div className="w-10 h-10 bg-gray-200 rounded mr-3 flex-shrink-0 overflow-hidden">
                                <img src={item.imageUrl} alt="" className="w-full h-full object-cover" />
                            </div>
                            <div className="min-w-0">
                                <p className="font-medium text-gray-800 dark:text-gray-200 truncate">{item.productName}</p>
                                <p className="text-sm text-gray-500 dark:text-gray-400">R$ {item.price.toFixed(2)} un.</p>
                            </div>
                        </div>
                        <div className="flex items-center space-x-3 ml-2">
                             <div className="flex items-center border border-gray-300 dark:border-gray-600 rounded bg-white dark:bg-gray-800">
                                <button onClick={() => updateQuantity(item.productId, -1)} className="px-2 py-1 hover:bg-gray-100 dark:hover:bg-gray-600 text-gray-600 dark:text-gray-300 font-bold">-</button>
                                <span className="px-2 text-sm font-semibold text-gray-800 dark:text-gray-200">{item.quantity}</span>
                                <button onClick={() => updateQuantity(item.productId, 1)} className="px-2 py-1 hover:bg-gray-100 dark:hover:bg-gray-600 text-gray-600 dark:text-gray-300 font-bold">+</button>
                             </div>
                             <button onClick={() => removeFromCart(item.productId)} className="text-red-500 hover:text-red-700">
                                <svg xmlns="http://www.w3.org/2000/svg" className="h-5 w-5" viewBox="0 0 20 20" fill="currentColor">
                                    <path fillRule="evenodd" d="M9 2a1 1 0 00-.894.553L7.382 4H4a1 1 0 000 2v10a2 2 0 002 2h8a2 2 0 002-2V6a1 1 0 100-2h-3.382l-.724-1.447A1 1 0 0011 2H9zM7 8a1 1 0 012 0v6a1 1 0 11-2 0V8zm5-1a1 1 0 00-1 1v6a1 1 0 102 0V8a1 1 0 00-1-1z" clipRule="evenodd" />
                                </svg>
                             </button>
                        </div>
                    </div>
                ))
            )}
        </div>

        <div className="p-6 border-t dark:border-gray-700 bg-gray-50 dark:bg-gray-800">
            <div className="space-y-3 mb-4">
                <div>
                    <label className="block text-xs font-medium text-gray-500 dark:text-gray-400 uppercase mb-1">Cliente {paymentMethod === PaymentMethod.Credit && <span className="text-red-500">*</span>}</label>
                    <div className="relative">
                        <input 
                            type="text" 
                            value={selectedCustomer ? customers.find(c => c.id === selectedCustomer)?.name : customerSearch}
                            onChange={(e) => {
                                setCustomerSearch(e.target.value);
                                setSelectedCustomer('');
                            }}
                            onFocus={() => setCustomerSearch('')}
                            placeholder="Buscar Cliente..."
                            className="w-full p-2 border rounded text-sm bg-white dark:bg-gray-700 dark:border-gray-600 dark:text-white"
                        />
                        {customerSearch && !selectedCustomer && (
                            <div className="absolute z-10 w-full bg-white dark:bg-gray-700 border dark:border-gray-600 shadow-lg rounded mt-1 max-h-40 overflow-y-auto bottom-full mb-1">
                                {filteredCustomers.map(c => (
                                    <div 
                                        key={c.id} 
                                        className="p-2 hover:bg-gray-100 dark:hover:bg-gray-600 cursor-pointer text-sm text-gray-800 dark:text-gray-200"
                                        onClick={() => {
                                            setSelectedCustomer(c.id);
                                            setCustomerSearch('');
                                        }}
                                    >
                                        {c.name} ({c.cpf})
                                    </div>
                                ))}
                                {filteredCustomers.length === 0 && <div className="p-2 text-gray-500 text-sm">Nenhum cliente encontrado</div>}
                            </div>
                        )}
                    </div>
                </div>
                
                <div>
                    <label className="block text-xs font-medium text-gray-500 dark:text-gray-400 uppercase mb-1">Forma de Pagamento</label>
                    <select 
                        value={paymentMethod} 
                        onChange={(e) => setPaymentMethod(e.target.value as PaymentMethod)}
                        className="w-full p-2 border rounded text-sm bg-white dark:bg-gray-700 dark:border-gray-600 dark:text-white"
                    >
                        {Object.values(PaymentMethod).map(method => (
                            <option key={method} value={method}>{method}</option>
                        ))}
                    </select>
                </div>

                {paymentMethod === PaymentMethod.Credit && (
                    <div>
                        <label className="block text-xs font-medium text-gray-500 dark:text-gray-400 uppercase mb-1">Parcelas</label>
                        <input 
                            type="number" 
                            min="1"
                            max="12"
                            value={installmentsCount} 
                            onChange={(e) => setInstallmentsCount(Math.max(1, parseInt(e.target.value) || 1))}
                            className="w-full p-2 border rounded text-sm bg-white dark:bg-gray-700 dark:border-gray-600 dark:text-white"
                        />
                        {installmentsPreview && (
                            <div className="mt-2 text-xs bg-yellow-50 dark:bg-yellow-900/30 p-2 rounded border border-yellow-100 dark:border-yellow-800">
                                <p className="font-semibold text-yellow-800 dark:text-yellow-200 mb-1">Previsão:</p>
                                {installmentsPreview.map(prev => (
                                    <div key={prev.number} className="flex justify-between text-gray-600 dark:text-gray-300">
                                        <span>{prev.number}x {prev.date.toLocaleDateString()}</span>
                                        <span>R$ {prev.value.toFixed(2)}</span>
                                    </div>
                                ))}
                            </div>
                        )}
                    </div>
                )}

                <div className="flex justify-between items-center">
                    <span className="text-gray-600 dark:text-gray-400">Subtotal</span>
                    <span className="font-medium text-gray-800 dark:text-gray-200">R$ {subtotal.toFixed(2)}</span>
                </div>
                
                <div className="flex items-center justify-between">
                    <span className="text-gray-600 dark:text-gray-400">Desconto (R$)</span>
                    <input 
                        type="number" 
                        min="0"
                        value={discount} 
                        onChange={(e) => setDiscount(parseFloat(e.target.value) || 0)}
                        className="w-24 p-1 text-right border rounded text-sm bg-white dark:bg-gray-700 dark:border-gray-600 dark:text-white"
                    />
                </div>
            </div>

            <div className="flex justify-between items-center mb-4 pt-2 border-t dark:border-gray-700">
                <span className="text-xl font-bold text-gray-800 dark:text-gray-100">Total</span>
                <span className="text-3xl font-bold text-primary">R$ {total.toFixed(2)}</span>
            </div>

            <button 
                onClick={handleCheckout}
                disabled={cart.length === 0}
                className="w-full bg-green-600 hover:bg-green-700 text-white py-4 rounded-lg font-bold text-lg shadow-lg transition-colors disabled:opacity-50 disabled:cursor-not-allowed flex justify-center items-center"
            >
                <svg xmlns="http://www.w3.org/2000/svg" className="h-6 w-6 mr-2" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                    <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M5 13l4 4L19 7" />
                </svg>
                FINALIZAR VENDA
            </button>
        </div>
      </div>
    </div>
  );
};
