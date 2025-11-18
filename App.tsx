
import React, { useState, useEffect } from 'react';
import { Sidebar } from './components/Sidebar';
import { Dashboard } from './components/Dashboard';
import { Products } from './components/Products';
import { Orders } from './components/Orders';
import { Customers } from './components/Customers';
import { Settings } from './components/Settings';
import { PDV } from './components/PDV';
import { ThemeToggle } from './components/ThemeToggle';
import { useStoreData } from './hooks/useStoreData';

const App: React.FC = () => {
  const [currentPage, setCurrentPage] = useState('dashboard');
  const storeData = useStoreData();
  const { appSettings, updateAppSettings } = storeData;

  useEffect(() => {
    const root = window.document.documentElement;
    root.classList.remove(appSettings.theme === 'light' ? 'dark' : 'light');
    root.classList.add(appSettings.theme);
  }, [appSettings.theme]);

  const handleThemeToggle = () => {
    updateAppSettings({ theme: appSettings.theme === 'light' ? 'dark' : 'light' });
  };

  const renderPage = () => {
    switch (currentPage) {
      case 'dashboard':
        return <Dashboard products={storeData.products} orders={storeData.orders} salesData={storeData.salesData} getProductById={storeData.getProductById} />;
      case 'pdv':
        return <PDV products={storeData.products} customers={storeData.customers} addOrder={storeData.addOrder} />;
      case 'products':
        return <Products products={storeData.products} addProduct={storeData.addProduct} updateProduct={storeData.updateProduct} deleteProduct={storeData.deleteProduct} />;
      case 'customers':
        return (
            <Customers 
                customers={storeData.customers} 
                addCustomer={storeData.addCustomer} 
                updateCustomer={storeData.updateCustomer} 
                deleteCustomer={storeData.deleteCustomer}
                orders={storeData.orders}
                payInstallment={storeData.payInstallment}
                processCustomerPayment={storeData.processCustomerPayment}
            />
        );
      case 'orders':
        return <Orders orders={storeData.orders} updateOrderStatus={storeData.updateOrderStatus} companyInfo={storeData.companyInfo} />;
      case 'settings':
        return <Settings companyInfo={storeData.companyInfo} updateCompanyInfo={storeData.updateCompanyInfo} appSettings={storeData.appSettings} updateAppSettings={storeData.updateAppSettings} />;
      default:
        return <Dashboard products={storeData.products} orders={storeData.orders} salesData={storeData.salesData} getProductById={storeData.getProductById} />;
    }
  };

  return (
    <div className="flex h-screen bg-light dark:bg-dark overflow-hidden">
      <Sidebar currentPage={currentPage} setCurrentPage={setCurrentPage} />
      <main className="flex-1 md:ml-64 h-full overflow-y-auto relative">
        <div className="absolute top-4 right-8 z-10">
          <ThemeToggle theme={appSettings.theme} onToggle={handleThemeToggle} />
        </div>
        {renderPage()}
      </main>
    </div>
  );
};

export default App;
