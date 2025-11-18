import React from 'react';
import { ResponsiveContainer, BarChart, CartesianGrid, XAxis, YAxis, Tooltip, Legend, Bar } from 'recharts';
import { Product, Order, OrderStatus, SalesData } from '../types';
import { StatCard } from './StatCard';

type DashboardProps = {
  products: Product[];
  orders: Order[];
  salesData: SalesData[];
  getProductById: (id: string) => Product | undefined;
};

const getStatusColor = (status: OrderStatus) => {
  switch (status) {
    case OrderStatus.Pending: return 'bg-yellow-100 text-yellow-800';
    case OrderStatus.Shipped: return 'bg-blue-100 text-blue-800';
    case OrderStatus.Delivered: return 'bg-green-100 text-green-800';
    case OrderStatus.Canceled: return 'bg-red-100 text-red-800';
    default: return 'bg-gray-100 text-gray-800';
  }
};

export const Dashboard: React.FC<DashboardProps> = ({ products, orders, salesData }) => {
  const totalSales = orders
    .filter(o => o.status === OrderStatus.Delivered)
    .reduce((sum, order) => sum + order.total, 0);

  const recentOrders = [...orders].sort((a, b) => new Date(b.date).getTime() - new Date(a.date).getTime()).slice(0, 5);
  
  const iconClass = "w-8 h-8 text-white";

  return (
    <div className="p-8">
      <h1 className="text-3xl font-bold text-gray-800 dark:text-gray-100 mb-6">Dashboard</h1>
      
      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6 mb-8">
        <StatCard title="Vendas Totais" value={`R$ ${totalSales.toFixed(2)}`} color="bg-green-500" icon={<svg xmlns="http://www.w3.org/2000/svg" className={iconClass} fill="none" viewBox="0 0 24 24" stroke="currentColor"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M12 8c-1.657 0-3 .895-3 2s1.343 2 3 2 3 .895 3 2-1.343 2-3 2m0-8c1.11 0 2.08.402 2.599 1M12 8V7m0 1v.01" /></svg>} />
        <StatCard title="Total de Pedidos" value={orders.length.toString()} color="bg-blue-500" icon={<svg xmlns="http://www.w3.org/2000/svg" className={iconClass} fill="none" viewBox="0 0 24 24" stroke="currentColor"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M3 3h2l.4 2M7 13h10l4-8H5.4M7 13L5.4 5M7 13l-2.293 2.293c-.63.63-.184 1.707.707 1.707H17m0 0a2 2 0 100 4 2 2 0 000-4z" /></svg>} />
        <StatCard title="Produtos em Estoque" value={products.length.toString()} color="bg-purple-500" icon={<svg xmlns="http://www.w3.org/2000/svg" className={iconClass} fill="none" viewBox="0 0 24 24" stroke="currentColor"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M5 8h14M5 8a2 2 0 110-4h14a2 2 0 110 4M5 8v10a2 2 0 002 2h10a2 2 0 002-2V8m-9 4h4" /></svg>} />
        <StatCard title="Pedidos Pendentes" value={orders.filter(o => o.status === OrderStatus.Pending).length.toString()} color="bg-yellow-500" icon={<svg xmlns="http://www.w3.org/2000/svg" className={iconClass} fill="none" viewBox="0 0 24 24" stroke="currentColor"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M12 8v4l3 3m6-3a9 9 0 11-18 0 9 9 0 0118 0z" /></svg>} />
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-3 gap-8">
        <div className="lg:col-span-2 bg-white dark:bg-dark-secondary p-6 rounded-lg shadow-md">
          <h2 className="text-xl font-semibold text-gray-700 dark:text-gray-200 mb-4">Vendas na Semana</h2>
          <ResponsiveContainer width="100%" height={300}>
            <BarChart data={salesData}>
              <CartesianGrid strokeDasharray="3 3" strokeOpacity={0.2}/>
              <XAxis dataKey="name" tick={{ fill: 'rgb(156 163 175)' }} />
              <YAxis tick={{ fill: 'rgb(156 163 175)' }} />
              <Tooltip
                contentStyle={{ backgroundColor: '#374151', border: 'none', color: '#fff' }}
                formatter={(value: number) => `R$ ${value.toFixed(2)}`}
              />
              <Legend wrapperStyle={{color: 'rgb(156 163 175)'}} />
              <Bar dataKey="vendas" fill="#4f46e5" />
            </BarChart>
          </ResponsiveContainer>
        </div>
        
        <div className="bg-white dark:bg-dark-secondary p-6 rounded-lg shadow-md">
          <h2 className="text-xl font-semibold text-gray-700 dark:text-gray-200 mb-4">Pedidos Recentes</h2>
          <ul className="space-y-4">
            {recentOrders.map(order => (
              <li key={order.id} className="flex items-center justify-between">
                <div>
                  <p className="font-semibold text-gray-800 dark:text-gray-100">{order.customerName}</p>
                  <p className="text-sm text-gray-500 dark:text-gray-400">{order.id}</p>
                </div>
                <span className={`px-2 py-1 text-xs font-bold rounded-full ${getStatusColor(order.status)}`}>
                  {order.status}
                </span>
              </li>
            ))}
          </ul>
        </div>
      </div>
    </div>
  );
};