
import React, { useRef } from 'react';
import { jsPDF } from 'jspdf';
import html2canvas from 'html2canvas';
import { Order, CompanyInfo } from '../types';

type ReceiptModalProps = {
  isOpen: boolean;
  onClose: () => void;
  order: Order;
  companyInfo: CompanyInfo;
};

export const ReceiptModal: React.FC<ReceiptModalProps> = ({ isOpen, onClose, order, companyInfo }) => {
  const receiptRef = useRef<HTMLDivElement>(null);

  if (!isOpen) return null;

  const handleDownloadPdf = () => {
    const input = receiptRef.current;
    if (input) {
      html2canvas(input, { scale: 2 }).then(canvas => {
        const imgData = canvas.toDataURL('image/png');
        const pdf = new jsPDF('p', 'mm', 'a4');
        const pdfWidth = pdf.internal.pageSize.getWidth();
        const pdfHeight = (canvas.height * pdfWidth) / canvas.width;
        pdf.addImage(imgData, 'PNG', 0, 0, pdfWidth, pdfHeight);
        pdf.save(`recibo-${order.id}.pdf`);
      });
    }
  };
  
  const handleSendEmail = () => {
      alert(`(Simulação) Recibo enviado para o cliente e para ${companyInfo.email}`);
  }

  return (
    <div className="fixed inset-0 bg-black bg-opacity-60 z-50 flex justify-center items-center p-4">
      <div className="bg-white dark:bg-dark-secondary rounded-lg shadow-xl w-full max-w-2xl max-h-full flex flex-col">
        <div className="p-6 overflow-y-auto" ref={receiptRef}>
          <div className="p-4 border-b dark:border-gray-700">
             <div className="flex justify-between items-start">
                <div>
                    {companyInfo.logo ? (
                        <img src={companyInfo.logo} alt="Logo" className="h-16 mb-4"/>
                    ) : (
                        <h1 className="text-2xl font-bold text-gray-800 dark:text-gray-100">{companyInfo.name}</h1>
                    )}
                    <p className="text-sm text-gray-600 dark:text-gray-400">{companyInfo.address}</p>
                    <p className="text-sm text-gray-600 dark:text-gray-400">CNPJ: {companyInfo.cnpj}</p>
                    <p className="text-sm text-gray-600 dark:text-gray-400">Telefone: {companyInfo.phone}</p>
                </div>
                <div className="text-right">
                    <h2 className="text-xl font-semibold text-gray-800 dark:text-gray-100">RECIBO</h2>
                    <p className="text-sm text-gray-600 dark:text-gray-400">Nº: {order.id}</p>
                    <p className="text-sm text-gray-600 dark:text-gray-400">Data: {new Date(order.date).toLocaleDateString()}</p>
                </div>
            </div>
          </div>
          <div className="p-4 border-b dark:border-gray-700">
            <h3 className="font-semibold text-gray-800 dark:text-gray-200">Cliente:</h3>
            <p className="text-gray-700 dark:text-gray-300">{order.customerName}</p>
          </div>
          <div className="p-4">
            <h3 className="font-semibold text-gray-800 dark:text-gray-200 mb-2">Itens do Pedido:</h3>
            <table className="w-full text-sm">
                <thead>
                    <tr className="border-b dark:border-gray-700">
                        <th className="text-left font-medium py-2 text-gray-700 dark:text-gray-300">Produto</th>
                        <th className="text-center font-medium py-2 text-gray-700 dark:text-gray-300">Qtd.</th>
                        <th className="text-right font-medium py-2 text-gray-700 dark:text-gray-300">Preço Unit.</th>
                        <th className="text-right font-medium py-2 text-gray-700 dark:text-gray-300">Subtotal</th>
                    </tr>
                </thead>
                <tbody>
                    {order.items.map(item => (
                        <tr key={item.productId}>
                            <td className="py-2 text-gray-700 dark:text-gray-300 flex items-center">
                                {item.imageUrl && (
                                    <img src={item.imageUrl} alt="" className="w-8 h-8 rounded object-cover mr-2 border border-gray-200 dark:border-gray-600" />
                                )}
                                {item.productName}
                            </td>
                            <td className="text-center py-2 text-gray-700 dark:text-gray-300">{item.quantity}</td>
                            <td className="text-right py-2 text-gray-700 dark:text-gray-300">R$ {item.price.toFixed(2)}</td>
                            <td className="text-right py-2 text-gray-700 dark:text-gray-300">R$ {(item.price * item.quantity).toFixed(2)}</td>
                        </tr>
                    ))}
                </tbody>
            </table>
          </div>
          <div className="p-4 mt-4 border-t dark:border-gray-700 flex justify-between items-center">
             <div>
                <p className="font-semibold text-gray-800 dark:text-gray-200">Forma de Pagamento:</p>
                <p className="text-gray-700 dark:text-gray-300">{order.paymentMethod}</p>
             </div>
             <div>
                <p className="font-semibold text-right text-gray-800 dark:text-gray-200">Total:</p>
                <p className="text-2xl font-bold text-right text-primary">R$ {order.total.toFixed(2)}</p>
             </div>
          </div>
           <div className="p-4 mt-16 text-center">
               <div className="w-48 h-px bg-gray-400 mx-auto"></div>
               <p className="text-sm text-gray-600 dark:text-gray-400 mt-2">Assinatura do Cliente</p>
           </div>
        </div>
        <div className="bg-gray-50 dark:bg-gray-900 px-6 py-4 flex justify-end space-x-3 rounded-b-lg border-t dark:border-gray-700">
          <button type="button" onClick={onClose} className="px-4 py-2 bg-white dark:bg-dark-secondary border border-gray-300 dark:border-gray-600 rounded-md text-sm font-medium text-gray-700 dark:text-gray-200 hover:bg-gray-50 dark:hover:bg-gray-600">Fechar</button>
          <button type="button" onClick={handleSendEmail} className="px-4 py-2 bg-blue-600 border border-transparent rounded-md text-sm font-medium text-white hover:bg-blue-700">Enviar por Email</button>
          <button type="button" onClick={handleDownloadPdf} className="px-4 py-2 bg-primary border border-transparent rounded-md text-sm font-medium text-white hover:bg-indigo-700">Baixar PDF</button>
        </div>
      </div>
    </div>
  );
};
