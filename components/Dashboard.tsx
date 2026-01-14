
import React, { useMemo } from 'react';
import { Product, Transaction } from '../types';
import { formatCurrency } from '../constants';
import { BarChart, Bar, XAxis, YAxis, CartesianGrid, Tooltip, ResponsiveContainer, Cell } from 'recharts';

interface DashboardProps {
  products: Product[];
  transactions: Transaction[];
}

const Dashboard: React.FC<DashboardProps> = ({ products, transactions }) => {
  const stats = useMemo(() => {
    const totalInventoryValue = products.reduce((acc, p) => acc + p.stock * p.priceBuy, 0);
    const lowStockItems = products.filter(p => p.stock <= p.minStock).length;
    const totalSales = transactions.filter(t => t.type === 'VENDA').reduce((acc, t) => acc + t.total, 0);
    const totalPurchases = transactions.filter(t => t.type === 'COMPRA').reduce((acc, t) => acc + t.total, 0);
    const profit = totalSales - totalPurchases;

    return { totalInventoryValue, lowStockItems, totalSales, totalPurchases, profit };
  }, [products, transactions]);

  // Preparing data for the chart (last 7 transactions summary)
  const chartData = useMemo(() => {
    const last7Days = Array.from({ length: 7 }, (_, i) => {
      const date = new Date();
      date.setDate(date.getDate() - i);
      return date.toISOString().split('T')[0];
    }).reverse();

    return last7Days.map(date => {
      const dayVendas = transactions
        .filter(t => t.date.startsWith(date) && t.type === 'VENDA')
        .reduce((acc, t) => acc + t.total, 0);
      const dayCompras = transactions
        .filter(t => t.date.startsWith(date) && t.type === 'COMPRA')
        .reduce((acc, t) => acc + t.total, 0);
      
      return {
        name: new Date(date).toLocaleDateString('pt-AO', { weekday: 'short' }),
        vendas: dayVendas,
        compras: dayCompras
      };
    });
  }, [transactions]);

  return (
    <div className="space-y-6">
      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6">
        <StatCard title="Valor em Estoque" value={formatCurrency(stats.totalInventoryValue)} color="blue" />
        <StatCard title="Total Vendas" value={formatCurrency(stats.totalSales)} color="green" />
        <StatCard title="Total Compras" value={formatCurrency(stats.totalPurchases)} color="orange" />
        <StatCard title="Alertas de Estoque" value={stats.lowStockItems.toString()} color="red" />
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
        <div className="lg:col-span-2 bg-white p-6 rounded-xl shadow-sm border border-gray-100">
          <h3 className="text-lg font-semibold mb-4">Fluxo Financeiro (Últimos 7 dias)</h3>
          <div className="h-80">
            <ResponsiveContainer width="100%" height="100%">
              <BarChart data={chartData}>
                <CartesianGrid strokeDasharray="3 3" vertical={false} stroke="#f3f4f6" />
                <XAxis dataKey="name" axisLine={false} tickLine={false} />
                <YAxis axisLine={false} tickLine={false} />
                <Tooltip 
                  formatter={(value: number) => formatCurrency(value)}
                  contentStyle={{ borderRadius: '8px', border: 'none', boxShadow: '0 4px 6px -1px rgb(0 0 0 / 0.1)' }}
                />
                <Bar dataKey="vendas" fill="#10b981" radius={[4, 4, 0, 0]} />
                <Bar dataKey="compras" fill="#f59e0b" radius={[4, 4, 0, 0]} />
              </BarChart>
            </ResponsiveContainer>
          </div>
        </div>

        <div className="bg-white p-6 rounded-xl shadow-sm border border-gray-100">
          <h3 className="text-lg font-semibold mb-4">Produtos Críticos</h3>
          <div className="space-y-4 max-h-80 overflow-y-auto pr-2">
            {products.filter(p => p.stock <= p.minStock).length === 0 ? (
              <p className="text-gray-500 text-sm">Nenhum produto com estoque baixo.</p>
            ) : (
              products.filter(p => p.stock <= p.minStock).map(p => (
                <div key={p.id} className="flex justify-between items-center p-3 bg-red-50 rounded-lg border border-red-100">
                  <div>
                    <p className="font-medium text-gray-800">{p.name}</p>
                    <p className="text-xs text-gray-500">Mín: {p.minStock} | Atual: {p.stock}</p>
                  </div>
                  <span className="bg-red-200 text-red-800 text-xs px-2 py-1 rounded-full font-bold">CRÍTICO</span>
                </div>
              ))
            )}
          </div>
        </div>
      </div>
    </div>
  );
};

const StatCard = ({ title, value, color }: { title: string; value: string; color: 'blue' | 'green' | 'orange' | 'red' }) => {
  const colors = {
    blue: 'bg-blue-50 text-blue-600 border-blue-100',
    green: 'bg-emerald-50 text-emerald-600 border-emerald-100',
    orange: 'bg-orange-50 text-orange-600 border-orange-100',
    red: 'bg-rose-50 text-rose-600 border-rose-100'
  };
  
  return (
    <div className={`p-6 rounded-xl border shadow-sm ${colors[color]}`}>
      <p className="text-sm font-medium opacity-80">{title}</p>
      <p className="text-2xl font-bold mt-1">{value}</p>
    </div>
  );
};

export default Dashboard;
