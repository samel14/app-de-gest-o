
import React, { useState, useMemo } from 'react';
import { Order, OrderStatus, CompanyInfo } from '../types';
import { ReceiptModal } from './ReceiptModal';


type OrdersProps = {
  orders: Order[];
  updateOrderStatus: (orderId: string, status: OrderStatus) => void;
  companyInfo: CompanyInfo;
};

const getStatusColor = (status: OrderStatus) => {
  switch (status) {
    case OrderStatus.Pending: return 'bg-yellow-200 text-yellow-800';
    case OrderStatus.Shipped: return 'bg-blue-200 text-blue-800';
    case OrderStatus.Delivered: return 'bg-green-200 text-green-800';
    case OrderStatus.Canceled: return 'bg-red-200 text-red-800';
    default: return 'bg-gray-200 text-gray-800';
  }
};

const statusOptions = Object.values(OrderStatus);

export const Orders: React.FC<OrdersProps> = ({ orders, updateOrderStatus, companyInfo }) => {
  const [searchQuery, setSearchQuery] = useState('');
  const [selectedOrder, setSelectedOrder] = useState<Order | null>(null);

  const handleStatusChange = (orderId: string, e: React.ChangeEvent<HTMLSelectElement>) => {
    updateOrderStatus(orderId, e.target.value as OrderStatus);
  };
  
  const filteredOrders = useMemo(() => {
    return orders.filter(order => 
      order.customerName.toLowerCase().includes(searchQuery.toLowerCase()) ||
      order.id.toLowerCase().includes(searchQuery.toLowerCase())
    );
  }, [orders, searchQuery]);
  
  return (
    <div className="p-8">
      <div className="flex justify-between items-center mb-6 gap-4 flex-wrap">
        <h1 className="text-3xl font-bold text-gray-800 dark:text-gray-100">Pedidos</h1>
        <div className="relative">
            <input 
              type="text"
              placeholder="Buscar por cliente ou ID..."
              value={searchQuery}
              onChange={(e) => setSearchQuery(e.target.value)}
              className="pl-10 pr-4 py-2 border rounded-lg w-full md:w-80 bg-white dark:bg-gray-700 dark:border-gray-600 dark:text-white focus:ring-primary focus:border-primary"
            />
            <svg className="w-5 h-5 text-gray-400 absolute top-1/2 left-3 transform -translate-y-1/2" xmlns="http://www.w3.org/2000/svg" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M21 21l-6-6m2-5a7 7 0 11-14 0 7 7 0 0114 0z" />
            </svg>
        </div>
      </div>
      <div className="bg-white dark:bg-dark-secondary shadow-md rounded-lg overflow-x-auto">
        <table className="min-w-full leading-normal">
          <thead>
            <tr>
              <th className="px-5 py-3 border-b-2 border-gray-200 dark:border-gray-700 bg-gray-100 dark:bg-gray-800 text-left text-xs font-semibold text-gray-600 dark:text-gray-300 uppercase tracking-wider">ID do Pedido</th>
              <th className="px-5 py-3 border-b-2 border-gray-200 dark:border-gray-700 bg-gray-100 dark:bg-gray-800 text-left text-xs font-semibold text-gray-600 dark:text-gray-300 uppercase tracking-wider">Cliente</th>
              <th className="px-5 py-3 border-b-2 border-gray-200 dark:border-gray-700 bg-gray-100 dark:bg-gray-800 text-left text-xs font-semibold text-gray-600 dark:text-gray-300 uppercase tracking-wider">Data</th>
              <th className="px-5 py-3 border-b-2 border-gray-200 dark:border-gray-700 bg-gray-100 dark:bg-gray-800 text-left text-xs font-semibold text-gray-600 dark:text-gray-300 uppercase tracking-wider">Total</th>
              <th className="px-5 py-3 border-b-2 border-gray-200 dark:border-gray-700 bg-gray-100 dark:bg-gray-800 text-left text-xs font-semibold text-gray-600 dark:text-gray-300 uppercase tracking-wider">Pagamento</th>
              <th className="px-5 py-3 border-b-2 border-gray-200 dark:border-gray-700 bg-gray-100 dark:bg-gray-800 text-left text-xs font-semibold text-gray-600 dark:text-gray-300 uppercase tracking-wider">Status</th>
              <th className="px-5 py-3 border-b-2 border-gray-200 dark:border-gray-700 bg-gray-100 dark:bg-gray-800"></th>
            </tr>
          </thead>
          <tbody>
            {filteredOrders.map(order => (
              <tr key={order.id} className="hover:bg-gray-50 dark:hover:bg-gray-700">
                <td className="px-5 py-5 border-b border-gray-200 dark:border-gray-700 bg-transparent text-sm">
                  <p className="text-gray-900 dark:text-gray-300 whitespace-no-wrap font-semibold">{order.id}</p>
                </td>
                <td className="px-5 py-5 border-b border-gray-200 dark:border-gray-700 bg-transparent text-sm">
                  <p className="text-gray-900 dark:text-gray-100 whitespace-no-wrap">{order.customerName}</p>
                </td>
                <td className="px-5 py-5 border-b border-gray-200 dark:border-gray-700 bg-transparent text-sm">
                  <p className="text-gray-900 dark:text-gray-300 whitespace-no-wrap">{new Date(order.date).toLocaleDateString()}</p>
                </td>
                <td className="px-5 py-5 border-b border-gray-200 dark:border-gray-700 bg-transparent text-sm">
                  <p className="text-gray-900 dark:text-gray-300 whitespace-no-wrap">R$ {order.total.toFixed(2)}</p>
                </td>
                <td className="px-5 py-5 border-b border-gray-200 dark:border-gray-700 bg-transparent text-sm">
                  <div className="flex flex-col">
                      <p className="text-gray-900 dark:text-gray-300 whitespace-no-wrap">{order.paymentMethod}</p>
                      {order.installments && order.installments.length > 0 && (
                          <span className="text-xs text-indigo-500">
                              {order.installments.length}x parcelas
                          </span>
                      )}
                  </div>
                </td>
                <td className="px-5 py-5 border-b border-gray-200 dark:border-gray-700 bg-transparent text-sm">
                  <select
                    value={order.status}
                    onChange={(e) => handleStatusChange(order.id, e)}
                    className={`px-2 py-1 text-xs font-bold rounded-full border-0 focus:ring-2 focus:ring-primary ${getStatusColor(order.status)} appearance-none`}
                  >
                    {statusOptions.map(status => (
                        <option key={status} value={status} className="bg-white text-gray-800">
                            {status}
                        </option>
                    ))}
                  </select>
                </td>
                 <td className="px-5 py-5 border-b border-gray-200 dark:border-gray-700 bg-transparent text-sm text-right">
                  <button onClick={() => setSelectedOrder(order)} className="text-indigo-600 hover:text-indigo-900 dark:text-indigo-400 dark:hover:text-indigo-200">
                    Ver Recibo
                  </button>
                </td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>
      {selectedOrder && (
        <ReceiptModal 
          isOpen={!!selectedOrder}
          onClose={() => setSelectedOrder(null)}
          order={selectedOrder}
          companyInfo={companyInfo}
        />
      )}
    </div>
  );
};
