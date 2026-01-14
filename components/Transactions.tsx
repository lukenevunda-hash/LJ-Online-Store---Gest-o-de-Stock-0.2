
import React from 'react';
import { Transaction } from '../types';
import { formatCurrency } from '../constants';

interface TransactionsProps {
  transactions: Transaction[];
}

const Transactions: React.FC<TransactionsProps> = ({ transactions }) => {
  const sortedTransactions = [...transactions].sort((a, b) => 
    new Date(b.date).getTime() - new Date(a.date).getTime()
  );

  return (
    <div className="bg-white rounded-xl shadow-sm border border-gray-100 overflow-hidden">
      <div className="p-6 border-b border-gray-100">
        <h2 className="text-xl font-bold text-gray-800">Histórico de Movimentações</h2>
        <p className="text-sm text-gray-500">Registo completo de todas as vendas e compras realizadas</p>
      </div>

      <div className="overflow-x-auto">
        <table className="w-full text-left border-collapse">
          <thead>
            <tr className="bg-gray-50 text-gray-600 text-sm uppercase font-semibold">
              <th className="px-6 py-4">Data/Hora</th>
              <th className="px-6 py-4">Produto</th>
              <th className="px-6 py-4">Tipo</th>
              <th className="px-6 py-4 text-center">Quant.</th>
              <th className="px-6 py-4 text-right">Unitário</th>
              <th className="px-6 py-4 text-right">Total</th>
            </tr>
          </thead>
          <tbody className="divide-y divide-gray-100">
            {sortedTransactions.map(t => (
              <tr key={t.id} className="hover:bg-gray-50 transition-colors">
                <td className="px-6 py-4 text-sm text-gray-600">
                  {new Date(t.date).toLocaleDateString('pt-AO')} <br/>
                  <span className="text-xs opacity-60">{new Date(t.date).toLocaleTimeString('pt-AO')}</span>
                </td>
                <td className="px-6 py-4 font-medium text-gray-900">{t.productName}</td>
                <td className="px-6 py-4">
                  <span className={`px-2 py-1 rounded-full text-xs font-bold ${t.type === 'VENDA' ? 'bg-emerald-100 text-emerald-700' : 'bg-orange-100 text-orange-700'}`}>
                    {t.type}
                  </span>
                </td>
                <td className="px-6 py-4 text-center font-medium">{t.quantity}</td>
                <td className="px-6 py-4 text-right text-sm">{formatCurrency(t.price)}</td>
                <td className="px-6 py-4 text-right font-bold text-gray-900">{formatCurrency(t.total)}</td>
              </tr>
            ))}
            {sortedTransactions.length === 0 && (
              <tr>
                <td colSpan={6} className="text-center py-12 text-gray-500">Nenhuma transação registada ainda.</td>
              </tr>
            )}
          </tbody>
        </table>
      </div>
    </div>
  );
};

export default Transactions;
