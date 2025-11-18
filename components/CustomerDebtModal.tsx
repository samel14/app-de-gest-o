
import React, { useState, useMemo, useEffect } from 'react';
import { Customer, Order, PaymentMethod } from '../types';

type CustomerDebtModalProps = {
  isOpen: boolean;
  onClose: () => void;
  customer: Customer;
  orders: Order[];
  onProcessPayment: (customerName: string, amount: number) => void;
};

export const CustomerDebtModal: React.FC<CustomerDebtModalProps> = ({
  isOpen,
  onClose,
  customer,
  orders,
  onProcessPayment,
}) => {
  const [paymentAmount, setPaymentAmount] = useState<string>('');

  // Reset input when modal opens/changes customer
  useEffect(() => {
      setPaymentAmount('');
  }, [isOpen, customer]);

  if (!isOpen) return null;

  // Filtra pedidos do cliente que foram pagos com Crediário
  const creditOrders = useMemo(() => {
    return orders.filter(
      (o) =>
        o.customerName === customer.name &&
        o.paymentMethod === PaymentMethod.Credit &&
        o.installments &&
        o.installments.length > 0
    );
  }, [orders, customer]);

  const totalDebt = creditOrders.reduce((total, order) => {
    const pending = order.installments
      ?.filter((i) => i.status === 'Pending')
      .reduce((sum, i) => sum + (i.value - i.amountPaid), 0) || 0;
    return total + pending;
  }, 0);

  const handlePayment = (e: React.FormEvent) => {
      e.preventDefault();
      const amount = parseFloat(paymentAmount);
      if (isNaN(amount) || amount <= 0) {
          alert("Por favor, insira um valor válido.");
          return;
      }
      if (amount > totalDebt + 0.01) { // margem de erro float
          alert(`Valor superior à dívida total (R$ ${totalDebt.toFixed(2)}).`);
          return;
      }
      
      onProcessPayment(customer.name, amount);
      setPaymentAmount(''); // Limpa o campo após pagar
      alert("Pagamento processado com sucesso!");
  };

  return (
    <div className="fixed inset-0 bg-black bg-opacity-60 z-50 flex justify-center items-center p-4">
      <div className="bg-white dark:bg-dark-secondary rounded-lg shadow-xl w-full max-w-3xl max-h-[90vh] overflow-y-auto flex flex-col">
        <div className="p-6 border-b dark:border-gray-700 flex flex-col md:flex-row justify-between items-center sticky top-0 bg-white dark:bg-dark-secondary z-10">
            <div>
                <h2 className="text-2xl font-bold text-gray-800 dark:text-gray-100">Gestão de Crediário</h2>
                <p className="text-gray-600 dark:text-gray-400 text-sm">Cliente: {customer.name}</p>
            </div>
            <div className="text-right mt-4 md:mt-0 bg-red-50 dark:bg-red-900/20 p-3 rounded-lg border border-red-100 dark:border-red-900/50">
                <p className="text-xs text-red-500 dark:text-red-400 font-medium uppercase tracking-wide">Dívida Total</p>
                <p className="text-3xl font-bold text-red-600 dark:text-red-400">R$ {totalDebt.toFixed(2)}</p>
            </div>
        </div>

        <div className="p-6 bg-gray-50 dark:bg-gray-900/50 border-b dark:border-gray-700">
             <form onSubmit={handlePayment} className="flex flex-col md:flex-row gap-4 items-end">
                 <div className="flex-1 w-full">
                     <label className="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-2">
                         Valor a Receber (R$)
                     </label>
                     <div className="relative">
                         <div className="absolute inset-y-0 left-0 pl-3 flex items-center pointer-events-none">
                             <span className="text-gray-500 sm:text-sm">R$</span>
                         </div>
                         <input
                             type="number"
                             step="0.01"
                             min="0.01"
                             max={totalDebt}
                             value={paymentAmount}
                             onChange={(e) => setPaymentAmount(e.target.value)}
                             className="block w-full pl-10 pr-12 py-3 border-gray-300 dark:border-gray-600 rounded-md focus:ring-green-500 focus:border-green-500 bg-white dark:bg-gray-800 dark:text-white text-lg"
                             placeholder="0.00"
                         />
                     </div>
                 </div>
                 <button
                     type="submit"
                     disabled={!paymentAmount || parseFloat(paymentAmount) <= 0 || totalDebt === 0}
                     className="w-full md:w-auto px-6 py-3 border border-transparent text-base font-medium rounded-md shadow-sm text-white bg-green-600 hover:bg-green-700 focus:outline-none focus:ring-2 focus:ring-offset-2 focus:ring-green-500 disabled:opacity-50 disabled:cursor-not-allowed transition-colors"
                 >
                     Confirmar Recebimento
                 </button>
             </form>
             <p className="text-xs text-gray-500 dark:text-gray-400 mt-2">
                 O valor será abatido automaticamente das parcelas mais antigas para as mais novas.
             </p>
        </div>

        <div className="p-6 space-y-6 flex-1">
            <h3 className="text-lg font-semibold text-gray-800 dark:text-gray-200 mb-4">Detalhamento das Dívidas</h3>
            {creditOrders.length === 0 ? (
                <div className="text-center py-10 text-gray-400">
                    <svg xmlns="http://www.w3.org/2000/svg" className="h-16 w-16 mx-auto mb-4 opacity-20" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                        <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M9 12l2 2 4-4m6 2a9 9 0 11-18 0 9 9 0 0118 0z" />
                    </svg>
                    <p>Cliente sem débitos pendentes.</p>
                </div>
            ) : (
                creditOrders.map((order) => (
                    <div key={order.id} className="border dark:border-gray-700 rounded-lg overflow-hidden bg-white dark:bg-dark-secondary shadow-sm">
                        <div className="bg-gray-100 dark:bg-gray-800 px-4 py-3 flex justify-between items-center border-b dark:border-gray-700">
                            <span className="font-medium text-gray-700 dark:text-gray-200 text-sm">
                                Pedido <span className="font-mono">{order.id}</span> • {new Date(order.date).toLocaleDateString()}
                            </span>
                            <span className="text-sm font-bold text-gray-600 dark:text-gray-400">Total: R$ {order.total.toFixed(2)}</span>
                        </div>
                        <div className="p-0">
                            <table className="w-full text-sm">
                                <thead className="bg-gray-50 dark:bg-gray-900">
                                    <tr className="text-left text-gray-500 dark:text-gray-400">
                                        <th className="py-2 px-4 font-medium">Vencimento</th>
                                        <th className="py-2 px-4 font-medium">Parcela</th>
                                        <th className="py-2 px-4 font-medium">Progresso</th>
                                        <th className="py-2 px-4 font-medium text-right">Restante</th>
                                    </tr>
                                </thead>
                                <tbody className="divide-y dark:divide-gray-700">
                                    {order.installments?.map((inst) => {
                                        const isLate = new Date(inst.dueDate) < new Date() && inst.status === 'Pending';
                                        const progress = (inst.amountPaid / inst.value) * 100;
                                        const remaining = inst.value - inst.amountPaid;

                                        return (
                                            <tr key={inst.number} className="dark:bg-dark-secondary">
                                                <td className={`py-3 px-4 ${isLate ? 'text-red-500 font-bold' : 'text-gray-700 dark:text-gray-300'}`}>
                                                    {new Date(inst.dueDate).toLocaleDateString()}
                                                    {isLate && <span className="text-xs block font-normal text-red-400">Atrasado</span>}
                                                </td>
                                                <td className="py-3 px-4 text-gray-700 dark:text-gray-300">
                                                    {inst.number}ª
                                                </td>
                                                <td className="py-3 px-4 w-1/3">
                                                    <div className="flex items-center">
                                                        <div className="flex-1 h-2 bg-gray-200 dark:bg-gray-700 rounded-full overflow-hidden mr-2">
                                                            <div 
                                                                className={`h-full rounded-full ${inst.status === 'Paid' ? 'bg-green-500' : 'bg-yellow-400'}`} 
                                                                style={{ width: `${progress}%` }}
                                                            ></div>
                                                        </div>
                                                        <span className="text-xs text-gray-500 dark:text-gray-400 whitespace-nowrap">
                                                            {progress.toFixed(0)}%
                                                        </span>
                                                    </div>
                                                    <div className="text-xs text-gray-400 mt-1">
                                                        Pago: R$ {inst.amountPaid.toFixed(2)}
                                                    </div>
                                                </td>
                                                <td className="py-3 px-4 text-right font-medium text-gray-700 dark:text-gray-300">
                                                    {remaining <= 0 ? (
                                                        <span className="text-green-500 flex items-center justify-end">
                                                            <svg className="w-4 h-4 mr-1" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M5 13l4 4L19 7"></path></svg>
                                                            Pago
                                                        </span>
                                                    ) : (
                                                        `R$ ${remaining.toFixed(2)}`
                                                    )}
                                                </td>
                                            </tr>
                                        );
                                    })}
                                </tbody>
                            </table>
                        </div>
                    </div>
                ))
            )}
        </div>

        <div className="bg-gray-50 dark:bg-gray-900 px-6 py-4 flex justify-end rounded-b-lg border-t dark:border-gray-700">
          <button type="button" onClick={onClose} className="px-4 py-2 bg-white dark:bg-dark-secondary border border-gray-300 dark:border-gray-600 rounded-md text-sm font-medium text-gray-700 dark:text-gray-200 hover:bg-gray-50 dark:hover:bg-gray-600 shadow-sm">
            Fechar
          </button>
        </div>
      </div>
    </div>
  );
};
