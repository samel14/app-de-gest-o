
import React, { useState, useMemo } from 'react';
import { Customer, Order } from '../types';
import { CustomerModal } from './CustomerModal';
import { ConfirmationModal } from './ConfirmationModal';
import { CustomerDebtModal } from './CustomerDebtModal';

type CustomersProps = {
  customers: Customer[];
  addCustomer: (customer: Omit<Customer, 'id'>) => void;
  updateCustomer: (customer: Customer) => void;
  deleteCustomer: (customerId: string) => void;
  orders: Order[];
  payInstallment: (orderId: string, installmentNumber: number) => void;
  processCustomerPayment: (customerName: string, amount: number) => void;
};

export const Customers: React.FC<CustomersProps> = ({ 
    customers, 
    addCustomer, 
    updateCustomer, 
    deleteCustomer,
    orders,
    payInstallment,
    processCustomerPayment
}) => {
  const [isModalOpen, setIsModalOpen] = useState(false);
  const [isConfirmModalOpen, setIsConfirmModalOpen] = useState(false);
  const [isDebtModalOpen, setIsDebtModalOpen] = useState(false);
  
  const [customerToEdit, setCustomerToEdit] = useState<Customer | null>(null);
  const [customerToDelete, setCustomerToDelete] = useState<string | null>(null);
  const [customerForDebt, setCustomerForDebt] = useState<Customer | null>(null);
  
  const [searchQuery, setSearchQuery] = useState('');

  const handleAdd = () => {
    setCustomerToEdit(null);
    setIsModalOpen(true);
  };

  const handleEdit = (customer: Customer) => {
    setCustomerToEdit(customer);
    setIsModalOpen(true);
  };
  
  const handleDeleteRequest = (customerId: string) => {
    setCustomerToDelete(customerId);
    setIsConfirmModalOpen(true);
  };
  
  const handleDeleteConfirm = () => {
    if (customerToDelete) {
      deleteCustomer(customerToDelete);
    }
    setIsConfirmModalOpen(false);
    setCustomerToDelete(null);
  };

  const handleOpenDebt = (customer: Customer) => {
      setCustomerForDebt(customer);
      setIsDebtModalOpen(true);
  }

  const handleSave = (customer: Customer | Omit<Customer, 'id'>) => {
    if ('id' in customer) {
      updateCustomer(customer as Customer);
    } else {
      addCustomer(customer);
    }
  };

  const filteredCustomers = useMemo(() => {
      if (!customers) return [];
      return customers.filter(c => 
        c.name.toLowerCase().includes(searchQuery.toLowerCase()) ||
        c.cpf.includes(searchQuery) ||
        c.email.toLowerCase().includes(searchQuery.toLowerCase())
      );
  }, [customers, searchQuery]);

  return (
    <div className="p-8">
      <div className="flex justify-between items-center mb-6 flex-wrap gap-4">
        <h1 className="text-3xl font-bold text-gray-800 dark:text-gray-100">Clientes</h1>
        <div className="flex items-center gap-4 w-full md:w-auto">
            <div className="relative w-full md:w-64">
                <input 
                type="text"
                placeholder="Buscar cliente..."
                value={searchQuery}
                onChange={(e) => setSearchQuery(e.target.value)}
                className="pl-10 pr-4 py-2 border rounded-lg w-full bg-white dark:bg-gray-700 dark:border-gray-600 dark:text-white focus:ring-primary focus:border-primary"
                />
                <svg className="w-5 h-5 text-gray-400 absolute top-1/2 left-3 transform -translate-y-1/2" xmlns="http://www.w3.org/2000/svg" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                    <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M21 21l-6-6m2-5a7 7 0 11-14 0 7 7 0 0114 0z" />
                </svg>
            </div>
            <button onClick={handleAdd} className="bg-primary text-white px-4 py-2 rounded-lg shadow hover:bg-indigo-700 transition-colors whitespace-nowrap">
            Adicionar Cliente
            </button>
        </div>
      </div>
      
      <div className="bg-white dark:bg-dark-secondary shadow-md rounded-lg overflow-x-auto">
        <table className="min-w-full leading-normal">
          <thead>
            <tr>
              <th className="px-5 py-3 border-b-2 border-gray-200 dark:border-gray-700 bg-gray-100 dark:bg-gray-800 text-left text-xs font-semibold text-gray-600 dark:text-gray-300 uppercase tracking-wider">Nome</th>
              <th className="px-5 py-3 border-b-2 border-gray-200 dark:border-gray-700 bg-gray-100 dark:bg-gray-800 text-left text-xs font-semibold text-gray-600 dark:text-gray-300 uppercase tracking-wider">Contato</th>
              <th className="px-5 py-3 border-b-2 border-gray-200 dark:border-gray-700 bg-gray-100 dark:bg-gray-800 text-left text-xs font-semibold text-gray-600 dark:text-gray-300 uppercase tracking-wider">CPF</th>
              <th className="px-5 py-3 border-b-2 border-gray-200 dark:border-gray-700 bg-gray-100 dark:bg-gray-800 text-left text-xs font-semibold text-gray-600 dark:text-gray-300 uppercase tracking-wider">Endereço</th>
              <th className="px-5 py-3 border-b-2 border-gray-200 dark:border-gray-700 bg-gray-100 dark:bg-gray-800"></th>
            </tr>
          </thead>
          <tbody>
            {filteredCustomers.map(customer => (
              <tr key={customer.id} className="hover:bg-gray-50 dark:hover:bg-gray-700">
                <td className="px-5 py-5 border-b border-gray-200 dark:border-gray-700 bg-transparent text-sm">
                    <div className="flex items-center">
                        <div className="h-10 w-10 rounded-full bg-indigo-100 dark:bg-indigo-900 flex items-center justify-center text-indigo-600 dark:text-indigo-300 font-bold text-lg mr-3">
                            {customer.name.charAt(0).toUpperCase()}
                        </div>
                        <p className="text-gray-900 dark:text-gray-100 whitespace-no-wrap font-semibold">{customer.name}</p>
                    </div>
                </td>
                <td className="px-5 py-5 border-b border-gray-200 dark:border-gray-700 bg-transparent text-sm">
                  <p className="text-gray-900 dark:text-gray-300 whitespace-no-wrap">{customer.email}</p>
                  <p className="text-gray-500 dark:text-gray-400 text-xs">{customer.phone}</p>
                </td>
                <td className="px-5 py-5 border-b border-gray-200 dark:border-gray-700 bg-transparent text-sm">
                  <p className="text-gray-900 dark:text-gray-300 whitespace-no-wrap">{customer.cpf}</p>
                </td>
                <td className="px-5 py-5 border-b border-gray-200 dark:border-gray-700 bg-transparent text-sm">
                  <p className="text-gray-900 dark:text-gray-300 whitespace-no-wrap truncate max-w-xs" title={customer.address}>{customer.address}</p>
                </td>
                <td className="px-5 py-5 border-b border-gray-200 dark:border-gray-700 bg-transparent text-sm text-right">
                  <button onClick={() => handleOpenDebt(customer)} className="text-green-600 hover:text-green-900 dark:text-green-400 dark:hover:text-green-200 mr-4 font-medium">Crediário</button>
                  <button onClick={() => handleEdit(customer)} className="text-indigo-600 hover:text-indigo-900 dark:text-indigo-400 dark:hover:text-indigo-200 mr-4">Editar</button>
                  <button onClick={() => handleDeleteRequest(customer.id)} className="text-red-600 hover:text-red-900 dark:text-red-400 dark:hover:text-red-200">Excluir</button>
                </td>
              </tr>
            ))}
            {filteredCustomers.length === 0 && (
                <tr>
                    <td colSpan={5} className="px-5 py-5 text-center text-gray-500 dark:text-gray-400">
                        Nenhum cliente encontrado.
                    </td>
                </tr>
            )}
          </tbody>
        </table>
      </div>

      <CustomerModal
        isOpen={isModalOpen}
        onClose={() => setIsModalOpen(false)}
        onSave={handleSave}
        customerToEdit={customerToEdit}
      />
      
      {customerForDebt && (
          <CustomerDebtModal
            isOpen={isDebtModalOpen}
            onClose={() => setIsDebtModalOpen(false)}
            customer={customerForDebt}
            orders={orders}
            onProcessPayment={processCustomerPayment}
          />
      )}

      <ConfirmationModal
        isOpen={isConfirmModalOpen}
        onClose={() => setIsConfirmModalOpen(false)}
        onConfirm={handleDeleteConfirm}
        title="Excluir Cliente"
        message="Tem certeza de que deseja excluir este cliente? Esta ação não pode ser desfeita."
      />
    </div>
  );
};
