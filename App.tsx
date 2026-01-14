
import React, { useState, useEffect, useCallback } from 'react';
import { Product, Transaction, TransactionType } from './types';
import { Icons, APP_NAME } from './constants';
import Dashboard from './components/Dashboard';
import Inventory from './components/Inventory';
import Transactions from './components/Transactions';
import Auth from './components/Auth';

const App: React.FC = () => {
  const [isAuthenticated, setIsAuthenticated] = useState(false);
  const [activeTab, setActiveTab] = useState<'dashboard' | 'inventory' | 'transactions'>('dashboard');
  const [products, setProducts] = useState<Product[]>([]);
  const [transactions, setTransactions] = useState<Transaction[]>([]);

  // Load data on mount
  useEffect(() => {
    const savedProducts = localStorage.getItem('lj_products');
    const savedTransactions = localStorage.getItem('lj_transactions');
    if (savedProducts) setProducts(JSON.parse(savedProducts));
    if (savedTransactions) setTransactions(JSON.parse(savedTransactions));
  }, []);

  // Persistence
  useEffect(() => {
    localStorage.setItem('lj_products', JSON.stringify(products));
    localStorage.setItem('lj_transactions', JSON.stringify(transactions));
  }, [products, transactions]);

  const addProduct = (p: Omit<Product, 'id'>) => {
    const newProduct: Product = { ...p, id: Date.now().toString() };
    setProducts([...products, newProduct]);
  };

  const updateProduct = (p: Product) => {
    setProducts(products.map(item => item.id === p.id ? p : item));
  };

  const deleteProduct = (id: string) => {
    if (window.confirm('Tem certeza que deseja apagar este produto?')) {
      setProducts(products.filter(p => p.id !== id));
    }
  };

  const recordTransaction = (productId: string, type: TransactionType, quantity: number) => {
    const product = products.find(p => p.id === productId);
    if (!product) return;

    if (type === 'VENDA' && product.stock < quantity) {
      alert('Estoque insuficiente para esta venda!');
      return;
    }

    const price = type === 'VENDA' ? product.priceSell : product.priceBuy;
    const newTransaction: Transaction = {
      id: Date.now().toString(),
      productId,
      productName: product.name,
      type,
      quantity,
      price,
      total: price * quantity,
      date: new Date().toISOString(),
    };

    setTransactions([...transactions, newTransaction]);
    setProducts(products.map(p => {
      if (p.id === productId) {
        return {
          ...p,
          stock: type === 'VENDA' ? p.stock - quantity : p.stock + quantity
        };
      }
      return p;
    }));
  };

  if (!isAuthenticated) {
    return <Auth onAuthenticated={() => setIsAuthenticated(true)} />;
  }

  return (
    <div className="min-h-screen bg-gray-50 flex flex-col md:flex-row">
      {/* Mobile Header */}
      <div className="md:hidden bg-indigo-700 text-white p-4 flex justify-between items-center shadow-lg">
        <h1 className="font-bold text-lg">{APP_NAME}</h1>
        <button onClick={() => setIsAuthenticated(false)}><Icons.Logout /></button>
      </div>

      {/* Sidebar */}
      <aside className="hidden md:flex flex-col w-64 bg-indigo-900 text-white fixed h-full shadow-2xl z-10">
        <div className="p-8 border-b border-indigo-800">
          <h1 className="text-2xl font-black tracking-tight">{APP_NAME}</h1>
          <p className="text-indigo-400 text-xs mt-1 uppercase tracking-widest font-bold">Gestor de Inventário</p>
        </div>
        
        <nav className="flex-1 p-4 space-y-2 mt-4">
          <SidebarLink 
            active={activeTab === 'dashboard'} 
            onClick={() => setActiveTab('dashboard')} 
            icon={<Icons.Dashboard />} 
            label="Dashboard" 
          />
          <SidebarLink 
            active={activeTab === 'inventory'} 
            onClick={() => setActiveTab('inventory')} 
            icon={<Icons.Inventory />} 
            label="Estoque" 
          />
          <SidebarLink 
            active={activeTab === 'transactions'} 
            onClick={() => setActiveTab('transactions')} 
            icon={<Icons.Transaction />} 
            label="Movimentos" 
          />
        </nav>

        <div className="p-4 border-t border-indigo-800">
          <button 
            onClick={() => setIsAuthenticated(false)}
            className="flex items-center gap-3 w-full p-3 text-indigo-300 hover:bg-indigo-800 hover:text-white rounded-lg transition-all"
          >
            <Icons.Logout /> <span>Sair do Sistema</span>
          </button>
        </div>
      </aside>

      {/* Main Content */}
      <main className="flex-1 md:ml-64 p-4 md:p-8">
        <div className="max-w-6xl mx-auto">
          <header className="mb-8 hidden md:block">
            <h2 className="text-3xl font-bold text-gray-900 capitalize">
              {activeTab === 'dashboard' ? 'Bem-vindo de volta!' : activeTab === 'inventory' ? 'Gerir Inventário' : 'Histórico'}
            </h2>
            <p className="text-gray-500 mt-1">Veja o que está acontecendo na sua loja hoje.</p>
          </header>

          {activeTab === 'dashboard' && <Dashboard products={products} transactions={transactions} />}
          {activeTab === 'inventory' && (
            <Inventory 
              products={products} 
              onAddProduct={addProduct} 
              onUpdateProduct={updateProduct} 
              onDeleteProduct={deleteProduct}
              onTransaction={recordTransaction}
            />
          )}
          {activeTab === 'transactions' && <Transactions transactions={transactions} />}
        </div>
      </main>

      {/* Mobile Bottom Navigation */}
      <nav className="md:hidden fixed bottom-0 left-0 right-0 bg-white border-t flex justify-around p-3 shadow-inner z-50">
        <MobileNavLink active={activeTab === 'dashboard'} onClick={() => setActiveTab('dashboard')} icon={<Icons.Dashboard />} />
        <MobileNavLink active={activeTab === 'inventory'} onClick={() => setActiveTab('inventory')} icon={<Icons.Inventory />} />
        <MobileNavLink active={activeTab === 'transactions'} onClick={() => setActiveTab('transactions')} icon={<Icons.Transaction />} />
      </nav>
    </div>
  );
};

interface LinkProps {
  active: boolean;
  onClick: () => void;
  icon: React.ReactNode;
  label?: string;
}

const SidebarLink: React.FC<LinkProps> = ({ active, onClick, icon, label }) => (
  <button 
    onClick={onClick}
    className={`flex items-center gap-3 w-full p-3 rounded-lg transition-all ${active ? 'bg-indigo-600 text-white shadow-md' : 'text-indigo-300 hover:bg-indigo-800 hover:text-white'}`}
  >
    {icon} <span className="font-medium">{label}</span>
  </button>
);

const MobileNavLink: React.FC<LinkProps> = ({ active, onClick, icon }) => (
  <button 
    onClick={onClick}
    className={`p-2 rounded-xl transition-all ${active ? 'text-indigo-600 bg-indigo-50' : 'text-gray-400'}`}
  >
    {icon}
  </button>
);

export default App;
