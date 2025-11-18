
import React, { useState, useEffect } from 'react';
import { Product } from '../types';
import { generateProductDescription } from '../services/geminiService';

type ProductModalProps = {
  isOpen: boolean;
  onClose: () => void;
  onSave: (product: Product | Omit<Product, 'id'>) => void;
  productToEdit: Product | null;
};

export const ProductModal: React.FC<ProductModalProps> = ({
  isOpen,
  onClose,
  onSave,
  productToEdit,
}) => {
  const [product, setProduct] = useState<Omit<Product, 'id'> & { id?: string }>({
    name: '',
    description: '',
    price: 0,
    stock: 0,
    imageUrl: ''
  });
  const [keywords, setKeywords] = useState('');
  const [isGenerating, setIsGenerating] = useState(false);

  useEffect(() => {
    if (productToEdit) {
      setProduct(productToEdit);
    } else {
      setProduct({
        name: '',
        description: '',
        price: 0,
        stock: 0,
        imageUrl: `https://picsum.photos/seed/${Date.now()}/400/400`
      });
    }
  }, [productToEdit, isOpen]);

  if (!isOpen) return null;

  const handleChange = (e: React.ChangeEvent<HTMLInputElement | HTMLTextAreaElement>) => {
    const { name, value } = e.target;
    setProduct(prev => ({ ...prev, [name]: name === 'price' || name === 'stock' ? Number(value) : value }));
  };

  const handleImageUpload = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (file) {
      const reader = new FileReader();
      reader.onloadend = () => {
        setProduct(prev => ({ ...prev, imageUrl: reader.result as string }));
      };
      reader.readAsDataURL(file);
    }
  };

  const handleGenerateDescription = async () => {
    if (!product.name) {
      alert("Por favor, insira o nome do produto primeiro.");
      return;
    }
    setIsGenerating(true);
    const description = await generateProductDescription(product.name, keywords);
    setProduct(prev => ({ ...prev, description }));
    setIsGenerating(false);
  };
  
  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    onSave(product as Product);
    onClose();
  };
  
  const inputClass = "mt-1 block w-full border border-gray-300 rounded-md shadow-sm p-2 bg-white dark:bg-gray-700 dark:border-gray-600 dark:text-white focus:ring-primary focus:border-primary";
  const labelClass = "block text-sm font-medium text-gray-700 dark:text-gray-300";

  return (
    <div className="fixed inset-0 bg-black bg-opacity-60 z-50 flex justify-center items-center p-4">
      <div className="bg-white dark:bg-dark-secondary rounded-lg shadow-xl w-full max-w-2xl max-h-full overflow-y-auto">
        <form onSubmit={handleSubmit}>
          <div className="p-6">
            <h2 className="text-2xl font-bold text-gray-800 dark:text-gray-100 mb-4">
              {productToEdit ? 'Editar Produto' : 'Adicionar Novo Produto'}
            </h2>
            
            <div className="mb-6 flex flex-col items-center justify-center">
                 <div className="relative w-32 h-32 mb-2 group">
                    <img 
                        src={product.imageUrl} 
                        alt="Preview" 
                        className="w-full h-full object-cover rounded-lg border-2 border-gray-200 dark:border-gray-600" 
                    />
                    <div className="absolute inset-0 bg-black bg-opacity-40 flex items-center justify-center opacity-0 group-hover:opacity-100 transition-opacity rounded-lg cursor-pointer">
                         <svg xmlns="http://www.w3.org/2000/svg" className="h-8 w-8 text-white" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                            <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M3 9a2 2 0 012-2h.93a2 2 0 001.664-.89l.812-1.22A2 2 0 0110.07 4h3.86a2 2 0 011.664.89l.812 1.22A2 2 0 0018.07 7H19a2 2 0 012 2v9a2 2 0 01-2 2H5a2 2 0 01-2-2V9z" />
                            <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M15 13a3 3 0 11-6 0 3 3 0 016 0z" />
                        </svg>
                    </div>
                    <input 
                        type="file" 
                        accept="image/*" 
                        onChange={handleImageUpload} 
                        className="absolute inset-0 w-full h-full opacity-0 cursor-pointer" 
                        title="Alterar imagem"
                    />
                 </div>
                 <p className="text-xs text-gray-500 dark:text-gray-400">Clique na imagem para alterar</p>
            </div>

            <div className="space-y-4">
              <div>
                <label className={labelClass}>Nome do Produto</label>
                <input type="text" name="name" value={product.name} onChange={handleChange} className={inputClass} required />
              </div>
              <div>
                <label className={labelClass}>Palavras-chave (para IA)</label>
                <input type="text" value={keywords} onChange={e => setKeywords(e.target.value)} placeholder="Ex: rápido, leve, bateria longa" className={inputClass} />
              </div>
              <div>
                <label className={labelClass}>Descrição</label>
                <textarea name="description" value={product.description} onChange={handleChange} rows={4} className={inputClass}></textarea>
                <button type="button" onClick={handleGenerateDescription} disabled={isGenerating} className="mt-2 text-sm inline-flex items-center text-primary hover:text-indigo-800 dark:hover:text-indigo-400 font-semibold disabled:opacity-50 disabled:cursor-not-allowed">
                  {isGenerating ? (
                    <>
                      <svg className="animate-spin -ml-1 mr-3 h-5 w-5" xmlns="http://www.w3.org/2000/svg" fill="none" viewBox="0 0 24 24"><circle className="opacity-25" cx="12" cy="12" r="10" stroke="currentColor" strokeWidth="4"></circle><path className="opacity-75" fill="currentColor" d="M4 12a8 8 0 018-8V0C5.373 0 0 5.373 0 12h4zm2 5.291A7.962 7.962 0 014 12H0c0 3.042 1.135 5.824 3 7.938l3-2.647z"></path></svg>
                      Gerando...
                    </>
                  ) : 'Gerar com IA ✨'}
                </button>
              </div>
              <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                <div>
                  <label className={labelClass}>Preço</label>
                  <input type="number" step="0.01" name="price" value={product.price} onChange={handleChange} className={inputClass} required />
                </div>
                <div>
                  <label className={labelClass}>Estoque</label>
                  <input type="number" name="stock" value={product.stock} onChange={handleChange} className={inputClass} required />
                </div>
              </div>
            </div>
          </div>
          <div className="bg-gray-50 dark:bg-gray-900 px-6 py-3 flex justify-end space-x-3 rounded-b-lg">
            <button type="button" onClick={onClose} className="px-4 py-2 bg-white dark:bg-dark-secondary border border-gray-300 dark:border-gray-600 rounded-md text-sm font-medium text-gray-700 dark:text-gray-200 hover:bg-gray-50 dark:hover:bg-gray-600">Cancelar</button>
            <button type="submit" className="px-4 py-2 bg-primary border border-transparent rounded-md text-sm font-medium text-white hover:bg-indigo-700">Salvar Produto</button>
          </div>
        </form>
      </div>
    </div>
  );
};
