import React, { useState, useEffect } from 'react';
import { Customer } from '../types';

type CustomerModalProps = {
  isOpen: boolean;
  onClose: () => void;
  onSave: (customer: Customer | Omit<Customer, 'id'>) => void;
  customerToEdit: Customer | null;
};

export const CustomerModal: React.FC<CustomerModalProps> = ({
  isOpen,
  onClose,
  onSave,
  customerToEdit,
}) => {
  const [customer, setCustomer] = useState<Omit<Customer, 'id'> & { id?: string }>({
    name: '',
    email: '',
    phone: '',
    cpf: '',
    address: ''
  });

  useEffect(() => {
    if (customerToEdit) {
      setCustomer(customerToEdit);
    } else {
      setCustomer({
        name: '',
        email: '',
        phone: '',
        cpf: '',
        address: ''
      });
    }
  }, [customerToEdit, isOpen]);

  if (!isOpen) return null;

  const handleChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    const { name, value } = e.target;
    setCustomer(prev => ({ ...prev, [name]: value }));
  };
  
  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    onSave(customer as Customer);
    onClose();
  };
  
  const inputClass = "mt-1 block w-full border border-gray-300 rounded-md shadow-sm p-2 bg-white dark:bg-gray-700 dark:border-gray-600 dark:text-white focus:ring-primary focus:border-primary";
  const labelClass = "block text-sm font-medium text-gray-700 dark:text-gray-300";

  return (
    <div className="fixed inset-0 bg-black bg-opacity-60 z-50 flex justify-center items-center p-4">
      <div className="bg-white dark:bg-dark-secondary rounded-lg shadow-xl w-full max-w-xl max-h-full overflow-y-auto">
        <form onSubmit={handleSubmit}>
          <div className="p-6">
            <h2 className="text-2xl font-bold text-gray-800 dark:text-gray-100 mb-4">
              {customerToEdit ? 'Editar Cliente' : 'Adicionar Novo Cliente'}
            </h2>
            <div className="space-y-4">
              <div>
                <label className={labelClass}>Nome Completo</label>
                <input type="text" name="name" value={customer.name} onChange={handleChange} className={inputClass} required />
              </div>
              <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                <div>
                    <label className={labelClass}>CPF</label>
                    <input type="text" name="cpf" value={customer.cpf} onChange={handleChange} className={inputClass} placeholder="000.000.000-00" />
                </div>
                <div>
                    <label className={labelClass}>Telefone</label>
                    <input type="text" name="phone" value={customer.phone} onChange={handleChange} className={inputClass} placeholder="(00) 00000-0000" />
                </div>
              </div>
              <div>
                <label className={labelClass}>Email</label>
                <input type="email" name="email" value={customer.email} onChange={handleChange} className={inputClass} />
              </div>
              <div>
                <label className={labelClass}>Endereço</label>
                <input type="text" name="address" value={customer.address} onChange={handleChange} className={inputClass} />
              </div>
            </div>
          </div>
          <div className="bg-gray-50 dark:bg-gray-900 px-6 py-3 flex justify-end space-x-3 rounded-b-lg">
            <button type="button" onClick={onClose} className="px-4 py-2 bg-white dark:bg-dark-secondary border border-gray-300 dark:border-gray-600 rounded-md text-sm font-medium text-gray-700 dark:text-gray-200 hover:bg-gray-50 dark:hover:bg-gray-600">Cancelar</button>
            <button type="submit" className="px-4 py-2 bg-primary border border-transparent rounded-md text-sm font-medium text-white hover:bg-indigo-700">Salvar Cliente</button>
          </div>
        </form>
      </div>
    </div>
  );
};