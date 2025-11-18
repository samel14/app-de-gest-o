import React, { useState } from 'react';
import { CompanyInfo, AppSettings } from '../types';

type SettingsProps = {
  companyInfo: CompanyInfo;
  updateCompanyInfo: (info: CompanyInfo) => void;
  appSettings: AppSettings;
  updateAppSettings: (settings: Partial<AppSettings>) => void;
};

export const Settings: React.FC<SettingsProps> = ({ companyInfo, updateCompanyInfo, appSettings, updateAppSettings }) => {
  const [info, setInfo] = useState<CompanyInfo>(companyInfo);
  const [isGmailConnected, setIsGmailConnected] = useState(true); // Simulação

  const handleChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    setInfo({ ...info, [e.target.name]: e.target.value });
  };

  const handleLogoUpload = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (file) {
      const reader = new FileReader();
      reader.onloadend = () => {
        setInfo({ ...info, logo: reader.result as string });
      };
      reader.readAsDataURL(file);
    }
  };
  
  const handleToggleChange = (e: React.ChangeEvent<HTMLInputElement>) => {
      updateAppSettings({ [e.target.name]: e.target.checked })
  }

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    updateCompanyInfo(info);
    alert('Informações salvas com sucesso!');
  };

  const inputClass = "mt-1 block w-full border border-gray-300 rounded-md shadow-sm p-2 bg-white dark:bg-gray-700 dark:border-gray-600 dark:text-white focus:ring-primary focus:border-primary";
  const labelClass = "block text-sm font-medium text-gray-700 dark:text-gray-300";

  return (
    <div className="p-8">
      <h1 className="text-3xl font-bold text-gray-800 dark:text-gray-100 mb-6">Configurações</h1>
      <form onSubmit={handleSubmit}>
        <div className="grid grid-cols-1 lg:grid-cols-3 gap-8">
          <div className="lg:col-span-2 space-y-6">
            <div className="bg-white dark:bg-dark-secondary shadow-md rounded-lg p-6">
              <h2 className="text-xl font-semibold mb-4 text-gray-800 dark:text-gray-200">Dados da Empresa</h2>
              <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                <div>
                  <label className={labelClass}>Nome da Empresa</label>
                  <input type="text" name="name" value={info.name} onChange={handleChange} className={inputClass} />
                </div>
                <div>
                  <label className={labelClass}>CNPJ</label>
                  <input type="text" name="cnpj" value={info.cnpj} onChange={handleChange} className={inputClass} />
                </div>
                <div>
                  <label className={labelClass}>Endereço</label>
                  <input type="text" name="address" value={info.address} onChange={handleChange} className={inputClass} />
                </div>
                <div>
                  <label className={labelClass}>Telefone</label>
                  <input type="text" name="phone" value={info.phone} onChange={handleChange} className={inputClass} />
                </div>
                 <div className="md:col-span-2">
                  <label className={labelClass}>Email Oficial</label>
                  <input type="email" name="email" value={info.email} onChange={handleChange} className={inputClass} />
                </div>
              </div>
            </div>
             <div className="bg-white dark:bg-dark-secondary shadow-md rounded-lg p-6">
                 <h2 className="text-xl font-semibold mb-4 text-gray-800 dark:text-gray-200">Integração com Gmail</h2>
                 <div className="flex items-center justify-between">
                    <div>
                        <p className="font-medium text-gray-800 dark:text-gray-200">Status da Conexão</p>
                        <p className={`text-sm ${isGmailConnected ? 'text-green-600 dark:text-green-400' : 'text-red-600 dark:text-red-400'}`}>{isGmailConnected ? `Conectado como ${info.email}` : 'Desconectado'}</p>
                    </div>
                    <button type="button" onClick={() => setIsGmailConnected(!isGmailConnected)} className={`px-4 py-2 rounded-lg text-white font-semibold ${isGmailConnected ? 'bg-red-500 hover:bg-red-600' : 'bg-green-500 hover:bg-green-600'}`}>
                        {isGmailConnected ? 'Desconectar' : 'Conectar Gmail'}
                    </button>
                 </div>
                 <div className="mt-6 space-y-4">
                     <label className="flex items-center cursor-pointer">
                        <input type="checkbox" name="autoSendReceipt" checked={appSettings.autoSendReceipt} onChange={handleToggleChange} className="form-checkbox h-5 w-5 text-primary rounded focus:ring-primary" />
                        <span className="ml-3 text-gray-700 dark:text-gray-300">Enviar recibo automaticamente?</span>
                    </label>
                     <label className="flex items-center cursor-pointer">
                        <input type="checkbox" name="saveToDrive" checked={appSettings.saveToDrive} onChange={handleToggleChange} className="form-checkbox h-5 w-5 text-primary rounded focus:ring-primary" />
                        <span className="ml-3 text-gray-700 dark:text-gray-300">Salvar cópia em PDF no Google Drive?</span>
                    </label>
                 </div>
             </div>
          </div>
          <div className="space-y-6">
            <div className="bg-white dark:bg-dark-secondary shadow-md rounded-lg p-6">
              <h2 className="text-xl font-semibold mb-4 text-gray-800 dark:text-gray-200">Logo da Empresa</h2>
              <div className="flex flex-col items-center">
                <div className="w-32 h-32 rounded-full bg-gray-200 dark:bg-gray-700 mb-4 flex items-center justify-center overflow-hidden">
                  {info.logo ? <img src={info.logo} alt="Logo" className="object-cover w-full h-full" /> : <span className="text-gray-500">Sem Logo</span>}
                </div>
                <input type="file" id="logo-upload" className="hidden" onChange={handleLogoUpload} accept="image/*" />
                <label htmlFor="logo-upload" className="cursor-pointer bg-primary text-white px-4 py-2 rounded-lg shadow hover:bg-indigo-700">
                  Carregar Logo
                </label>
              </div>
            </div>
          </div>
        </div>
        <div className="mt-8 flex justify-end">
          <button type="submit" className="bg-primary text-white px-6 py-2 rounded-lg shadow hover:bg-indigo-700 transition-colors text-lg font-semibold">
            Salvar Alterações
          </button>
        </div>
      </form>
    </div>
  );
};