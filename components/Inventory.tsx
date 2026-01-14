
import React, { useState } from 'react';
import { Product, TransactionType } from '../types';
import { formatCurrency, Icons } from '../constants';

interface InventoryProps {
  products: Product[];
  onAddProduct: (p: Omit<Product, 'id'>) => void;
  onUpdateProduct: (p: Product) => void;
  onDeleteProduct: (id: string) => void;
  onTransaction: (productId: string, type: TransactionType, quantity: number) => void;
}

const Inventory: React.FC<InventoryProps> = ({ 
  products, onAddProduct, onUpdateProduct, onDeleteProduct, onTransaction 
}) => {
  const [isModalOpen, setIsModalOpen] = useState(false);
  const [isTransactionModalOpen, setIsTransactionModalOpen] = useState(false);
  const [editingProduct, setEditingProduct] = useState<Product | null>(null);
  const [selectedProductId, setSelectedProductId] = useState<string>('');
  const [transactionType, setTransactionType] = useState<TransactionType>('VENDA');
  const [transactionQty, setTransactionQty] = useState(1);
  const [searchTerm, setSearchTerm] = useState('');

  const filteredProducts = products.filter(p => 
    p.name.toLowerCase().includes(searchTerm.toLowerCase()) || 
    p.sku.toLowerCase().includes(searchTerm.toLowerCase())
  );

  const handleSubmit = (e: React.FormEvent<HTMLFormElement>) => {
    e.preventDefault();
    const formData = new FormData(e.currentTarget);
    const productData = {
      name: formData.get('name') as string,
      sku: formData.get('sku') as string,
      category: formData.get('category') as string,
      priceBuy: Number(formData.get('priceBuy')),
      priceSell: Number(formData.get('priceSell')),
      stock: Number(formData.get('stock')),
      minStock: Number(formData.get('minStock')),
    };

    if (editingProduct) {
      onUpdateProduct({ ...productData, id: editingProduct.id });
    } else {
      onAddProduct(productData);
    }
    closeModal();
  };

  const handleTransactionSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    onTransaction(selectedProductId, transactionType, transactionQty);
    setIsTransactionModalOpen(false);
    setTransactionQty(1);
  };

  const closeModal = () => {
    setIsModalOpen(false);
    setEditingProduct(null);
  };

  const openEditModal = (p: Product) => {
    setEditingProduct(p);
    setIsModalOpen(true);
  };

  const openTransactionModal = (id: string, type: TransactionType) => {
    setSelectedProductId(id);
    setTransactionType(type);
    setIsTransactionModalOpen(true);
  };

  return (
    <div className="bg-white rounded-xl shadow-sm border border-gray-100 overflow-hidden">
      <div className="p-6 border-b border-gray-100 flex flex-col md:flex-row md:items-center justify-between gap-4">
        <div>
          <h2 className="text-xl font-bold text-gray-800">Catálogo de Produtos</h2>
          <p className="text-sm text-gray-500">Gerencie seu estoque e valores de mercado</p>
        </div>
        <div className="flex gap-2">
          <input 
            type="text" 
            placeholder="Pesquisar produto..." 
            className="px-4 py-2 border rounded-lg outline-none focus:ring-2 focus:ring-indigo-500 text-sm w-full md:w-64"
            value={searchTerm}
            onChange={(e) => setSearchTerm(e.target.value)}
          />
          <button 
            onClick={() => setIsModalOpen(true)}
            className="bg-indigo-600 text-white px-4 py-2 rounded-lg flex items-center gap-2 hover:bg-indigo-700 transition-colors"
          >
            <Icons.Plus /> <span>Novo</span>
          </button>
        </div>
      </div>

      <div className="overflow-x-auto">
        <table className="w-full text-left border-collapse">
          <thead>
            <tr className="bg-gray-50 text-gray-600 text-sm uppercase font-semibold">
              <th className="px-6 py-4">Produto</th>
              <th className="px-6 py-4">Categoria</th>
              <th className="px-6 py-4 text-center">Estoque</th>
              <th className="px-6 py-4 text-right">Compra</th>
              <th className="px-6 py-4 text-right">Venda</th>
              <th className="px-6 py-4 text-center">Ações</th>
            </tr>
          </thead>
          <tbody className="divide-y divide-gray-100">
            {filteredProducts.map(p => (
              <tr key={p.id} className="hover:bg-gray-50 transition-colors">
                <td className="px-6 py-4">
                  <div className="font-medium text-gray-900">{p.name}</div>
                  <div className="text-xs text-gray-500 font-mono">SKU: {p.sku}</div>
                </td>
                <td className="px-6 py-4 text-sm text-gray-600">{p.category}</td>
                <td className="px-6 py-4 text-center">
                  <span className={`px-2 py-1 rounded text-xs font-bold ${p.stock <= p.minStock ? 'bg-red-100 text-red-700' : 'bg-green-100 text-green-700'}`}>
                    {p.stock}
                  </span>
                </td>
                <td className="px-6 py-4 text-right text-sm">{formatCurrency(p.priceBuy)}</td>
                <td className="px-6 py-4 text-right text-sm font-semibold">{formatCurrency(p.priceSell)}</td>
                <td className="px-6 py-4">
                  <div className="flex justify-center gap-2">
                    <button 
                      onClick={() => openTransactionModal(p.id, 'VENDA')}
                      className="p-1.5 text-green-600 hover:bg-green-50 rounded transition-colors title='Registar Venda'"
                    >
                      <svg xmlns="http://www.w3.org/2000/svg" className="h-5 w-5" fill="none" viewBox="0 0 24 24" stroke="currentColor"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M12 8c-1.657 0-3 .895-3 2s1.343 2 3 2 3 .895 3 2-1.343 2-3 2m0-8c1.11 0 2.08.402 2.599 1M12 8V7m0 1v8m0 0v1m0-1c-1.11 0-2.08-.402-2.599-1M21 12a9 9 0 11-18 0 9 9 0 0118 0z" /></svg>
                    </button>
                    <button 
                      onClick={() => openTransactionModal(p.id, 'COMPRA')}
                      className="p-1.5 text-orange-600 hover:bg-orange-50 rounded transition-colors title='Registar Compra'"
                    >
                      <svg xmlns="http://www.w3.org/2000/svg" className="h-5 w-5" fill="none" viewBox="0 0 24 24" stroke="currentColor"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M16 11V7a4 4 0 00-8 0v4M5 9h14l1 12H4L5 9z" /></svg>
                    </button>
                    <button 
                      onClick={() => openEditModal(p)}
                      className="p-1.5 text-blue-600 hover:bg-blue-50 rounded transition-colors"
                    >
                      <svg xmlns="http://www.w3.org/2000/svg" className="h-5 w-5" fill="none" viewBox="0 0 24 24" stroke="currentColor"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M11 5H6a2 2 0 00-2 2v11a2 2 0 002 2h11a2 2 0 002-2v-5m-1.414-9.414a2 2 0 112.828 2.828L11.828 15H9v-2.828l8.586-8.586z" /></svg>
                    </button>
                    <button 
                      onClick={() => onDeleteProduct(p.id)}
                      className="p-1.5 text-red-600 hover:bg-red-50 rounded transition-colors"
                    >
                      <svg xmlns="http://www.w3.org/2000/svg" className="h-5 w-5" fill="none" viewBox="0 0 24 24" stroke="currentColor"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M19 7l-.867 12.142A2 2 0 0116.138 21H7.862a2 2 0 01-1.995-1.858L5 7m5 4v6m4-6v6m1-10V4a1 1 0 00-1-1h-4a1 1 0 00-1 1v3M4 7h16" /></svg>
                    </button>
                  </div>
                </td>
              </tr>
            ))}
            {filteredProducts.length === 0 && (
              <tr>
                <td colSpan={6} className="text-center py-12 text-gray-500">Nenhum produto encontrado.</td>
              </tr>
            )}
          </tbody>
        </table>
      </div>

      {/* Product Modal */}
      {isModalOpen && (
        <div className="fixed inset-0 bg-black/50 flex items-center justify-center z-50 p-4">
          <div className="bg-white rounded-xl max-w-lg w-full p-8 shadow-2xl animate-in fade-in zoom-in duration-200">
            <h3 className="text-xl font-bold mb-6">{editingProduct ? 'Editar Produto' : 'Novo Produto'}</h3>
            <form onSubmit={handleSubmit} className="space-y-4">
              <div className="grid grid-cols-2 gap-4">
                <div className="col-span-2">
                  <label className="block text-sm font-medium mb-1">Nome do Produto</label>
                  <input name="name" defaultValue={editingProduct?.name} className="w-full border rounded-lg px-3 py-2" required />
                </div>
                <div>
                  <label className="block text-sm font-medium mb-1">SKU / Código</label>
                  <input name="sku" defaultValue={editingProduct?.sku} className="w-full border rounded-lg px-3 py-2" required />
                </div>
                <div>
                  <label className="block text-sm font-medium mb-1">Categoria</label>
                  <input name="category" defaultValue={editingProduct?.category} className="w-full border rounded-lg px-3 py-2" required />
                </div>
                <div>
                  <label className="block text-sm font-medium mb-1">Preço de Compra ({formatCurrency(0).replace('0,00', '')})</label>
                  <input type="number" step="0.01" name="priceBuy" defaultValue={editingProduct?.priceBuy} className="w-full border rounded-lg px-3 py-2" required />
                </div>
                <div>
                  <label className="block text-sm font-medium mb-1">Preço de Venda ({formatCurrency(0).replace('0,00', '')})</label>
                  <input type="number" step="0.01" name="priceSell" defaultValue={editingProduct?.priceSell} className="w-full border rounded-lg px-3 py-2" required />
                </div>
                <div>
                  <label className="block text-sm font-medium mb-1">Estoque Inicial</label>
                  <input type="number" name="stock" defaultValue={editingProduct?.stock || 0} className="w-full border rounded-lg px-3 py-2" required />
                </div>
                <div>
                  <label className="block text-sm font-medium mb-1">Estoque Mínimo</label>
                  <input type="number" name="minStock" defaultValue={editingProduct?.minStock || 5} className="w-full border rounded-lg px-3 py-2" required />
                </div>
              </div>
              <div className="flex justify-end gap-3 mt-8">
                <button type="button" onClick={closeModal} className="px-4 py-2 text-gray-600 hover:bg-gray-100 rounded-lg">Cancelar</button>
                <button type="submit" className="bg-indigo-600 text-white px-6 py-2 rounded-lg hover:bg-indigo-700 transition-colors shadow-lg">Salvar</button>
              </div>
            </form>
          </div>
        </div>
      )}

      {/* Quick Transaction Modal */}
      {isTransactionModalOpen && (
        <div className="fixed inset-0 bg-black/50 flex items-center justify-center z-50 p-4">
          <div className="bg-white rounded-xl max-w-md w-full p-8 shadow-2xl">
            <h3 className="text-xl font-bold mb-4">{transactionType === 'VENDA' ? 'Registar Venda' : 'Registar Compra'}</h3>
            <p className="text-sm text-gray-500 mb-6">Insira a quantidade para atualizar o estoque automaticamente.</p>
            <form onSubmit={handleTransactionSubmit} className="space-y-4">
              <div>
                <label className="block text-sm font-medium mb-1">Quantidade</label>
                <input 
                  type="number" 
                  min="1" 
                  value={transactionQty} 
                  onChange={(e) => setTransactionQty(Number(e.target.value))}
                  className="w-full border rounded-lg px-3 py-2 text-lg font-bold" 
                  autoFocus
                  required 
                />
              </div>
              <div className="flex justify-end gap-3 mt-8">
                <button type="button" onClick={() => setIsTransactionModalOpen(false)} className="px-4 py-2 text-gray-600 hover:bg-gray-100 rounded-lg">Voltar</button>
                <button 
                  type="submit" 
                  className={`px-6 py-2 rounded-lg text-white font-bold transition-colors ${transactionType === 'VENDA' ? 'bg-green-600 hover:bg-green-700' : 'bg-orange-600 hover:bg-orange-700'}`}
                >
                  Confirmar {transactionType === 'VENDA' ? 'Venda' : 'Compra'}
                </button>
              </div>
            </form>
          </div>
        </div>
      )}
    </div>
  );
};

export default Inventory;
