
import React, { useState, useEffect } from 'react';
import { AppState, DepartmentName, Transaction, Pledge } from './types';
import { INITIAL_DEPARTMENTS, TARGET_GOAL, ICONS, TILL_NUMBER, CURRENCY } from './constants';
import { Dashboard } from './components/Dashboard';
import { TransactionReconciler } from './components/TransactionReconciler';
import { InsightsPanel } from './components/InsightsPanel';
import { PledgeManager } from './components/PledgeManager';

const App: React.FC = () => {
  const [activeTab, setActiveTab] = useState<'dashboard' | 'transactions' | 'pledges' | 'departments'>('dashboard');
  const [state, setState] = useState<AppState>({
    transactions: [],
    pledges: [],
    targetGoal: TARGET_GOAL,
    departments: INITIAL_DEPARTMENTS
  });

  // Load state from local storage on mount
  useEffect(() => {
    const saved = localStorage.getItem('landQuest_state_v2');
    if (saved) {
      setState(JSON.parse(saved));
    }
  }, []);

  // Save state to local storage on change
  useEffect(() => {
    localStorage.setItem('landQuest_state_v2', JSON.stringify(state));
  }, [state]);

  const handleAddReconciledTransactions = (data: { transaction: Transaction, linkedPledgeId?: string }[]) => {
    setState(prev => {
      let updatedPledges = [...prev.pledges];
      const newTransactions = data.map(item => item.transaction);

      data.forEach(item => {
        if (item.linkedPledgeId) {
          updatedPledges = updatedPledges.map(p => {
            if (p.id === item.linkedPledgeId) {
              const newRedeemed = Math.min(p.redeemedAmount + item.transaction.amount, p.amount);
              return {
                ...p,
                redeemedAmount: newRedeemed,
                status: newRedeemed >= p.amount ? 'redeemed' : 'partially_redeemed'
              };
            }
            return p;
          });
        }
      });

      return {
        ...prev,
        transactions: [...newTransactions, ...prev.transactions],
        pledges: updatedPledges
      };
    });
  };

  const handleAddPledge = (pledge: Pledge) => {
    setState(prev => ({
      ...prev,
      pledges: [pledge, ...prev.pledges]
    }));
  };

  const handleRedeemPledge = (pledgeId: string, amount: number) => {
    setState(prev => {
      const pledge = prev.pledges.find(p => p.id === pledgeId);
      if (!pledge) return prev;

      const newRedeemed = Math.min(pledge.redeemedAmount + amount, pledge.amount);
      const isRedeemed = newRedeemed >= pledge.amount;

      const newTransaction: Transaction = {
        id: Math.random().toString(36).substr(2, 9),
        amount: amount,
        contributor: pledge.contributor,
        department: pledge.department,
        date: new Date().toLocaleDateString(),
        reference: `MANUAL-${pledgeId.substr(0,4)}`,
        status: 'verified',
        isPledgeRedemption: true
      };

      return {
        ...prev,
        transactions: [newTransaction, ...prev.transactions],
        pledges: prev.pledges.map(p => p.id === pledgeId ? {
          ...p,
          redeemedAmount: newRedeemed,
          status: isRedeemed ? 'redeemed' : 'partially_redeemed'
        } : p)
      };
    });
  };

  const NavItem = ({ id, label, icon: Icon }: any) => (
    <button
      onClick={() => setActiveTab(id)}
      className={`flex items-center gap-4 px-6 py-4 rounded-[1.5rem] transition-all duration-300 ${
        activeTab === id 
        ? 'bg-slate-900 text-white shadow-2xl shadow-slate-300 scale-105' 
        : 'text-slate-400 hover:bg-slate-50 hover:text-slate-600'
      }`}
    >
      <Icon className={`w-5 h-5 ${activeTab === id ? 'animate-pulse' : ''}`} />
      <span className="font-black text-xs uppercase tracking-widest">{label}</span>
    </button>
  );

  return (
    <div className="min-h-screen flex bg-[#fbfcfd] text-slate-900 selection:bg-emerald-100 selection:text-emerald-900">
      <aside className="w-72 border-r border-slate-50 bg-white/50 backdrop-blur-xl flex flex-col p-8 hidden lg:flex fixed h-full z-10 shadow-[20px_0_40px_rgba(0,0,0,0.01)]">
        <div className="flex items-center gap-4 mb-16 px-2">
          <div className="bg-emerald-600 text-white p-3 rounded-2xl shadow-lg shadow-emerald-200">
            <ICONS.Trophy className="w-6 h-6" />
          </div>
          <div>
            <h1 className="text-xl font-black tracking-tighter leading-tight">LANDQUEST</h1>
            <p className="text-[10px] font-black text-slate-400 uppercase tracking-widest">Collective Wealth</p>
          </div>
        </div>

        <nav className="flex-1 space-y-3">
          <NavItem id="dashboard" label="Home" icon={ICONS.Dashboard} />
          <NavItem id="pledges" label="Pledges" icon={ICONS.Pledge} />
          <NavItem id="transactions" label="Ledger" icon={ICONS.Transactions} />
          <NavItem id="departments" label="Tribes" icon={ICONS.Trophy} />
        </nav>

        <div className="mt-auto pt-8 border-t border-slate-50">
          <div className="bg-slate-900 p-6 rounded-[2rem] text-white relative overflow-hidden shadow-2xl">
             <div className="absolute top-0 right-0 p-2 opacity-20">
               <ICONS.Check className="w-12 h-12" />
             </div>
             <p className="text-[10px] font-black text-slate-400 uppercase tracking-[0.2em] mb-4">Official Till</p>
             <p className="text-xl font-black tracking-tighter text-emerald-400">{TILL_NUMBER}</p>
             <p className="text-[10px] text-slate-400 font-bold mt-2 uppercase">Lipa na M-Pesa</p>
          </div>
        </div>
      </aside>

      <main className="flex-1 lg:ml-72 p-6 lg:p-12">
        <header className="flex flex-col md:flex-row md:items-center justify-between gap-8 mb-16">
          <div>
            <h2 className="text-4xl font-black text-slate-900 tracking-tighter mb-2">
              {activeTab === 'dashboard' && 'Status Board'}
              {activeTab === 'pledges' && 'Commitment Pool'}
              {activeTab === 'transactions' && 'Reconciliation Hub'}
              {activeTab === 'departments' && 'Tribal Ranks'}
            </h2>
            <div className="flex items-center gap-2">
              <span className="w-2 h-2 rounded-full bg-emerald-500 animate-ping"></span>
              <p className="text-slate-400 text-sm font-bold uppercase tracking-widest">Live Campaign Management</p>
            </div>
          </div>
          
          <div className="flex items-center gap-4">
             <div className="bg-white px-5 py-3 rounded-2xl shadow-sm border border-slate-50 flex items-center gap-3">
                <ICONS.Bot className="w-5 h-5 text-indigo-500" />
                <span className="text-xs font-black text-slate-600 uppercase tracking-widest">AI Audit Active</span>
             </div>
             <button onClick={() => setActiveTab('transactions')} className="bg-slate-900 hover:scale-105 active:scale-95 text-white px-8 py-4 rounded-2xl font-black text-xs uppercase tracking-[0.2em] shadow-2xl shadow-slate-300 transition-all flex items-center gap-3">
               <ICONS.Plus className="w-4 h-4" />
               New Income
             </button>
          </div>
        </header>

        <div className="grid grid-cols-1 xl:grid-cols-12 gap-12">
          <div className="xl:col-span-8 space-y-12">
            {activeTab === 'dashboard' && <Dashboard state={state} />}
            
            {activeTab === 'pledges' && (
              <PledgeManager 
                pledges={state.pledges} 
                onAddPledge={handleAddPledge} 
                onRedeem={handleRedeemPledge} 
              />
            )}

            {activeTab === 'transactions' && (
              <div className="space-y-12 animate-in slide-in-from-bottom-6 duration-700">
                <TransactionReconciler 
                  pledges={state.pledges}
                  onAddReconciledTransactions={handleAddReconciledTransactions} 
                />
                <div className="bg-white rounded-[2.5rem] shadow-[0_30px_60px_rgba(0,0,0,0.02)] border border-slate-100 overflow-hidden">
                  <div className="p-8 border-b border-slate-50 flex items-center justify-between">
                    <div>
                      <h3 className="text-lg font-black text-slate-900 tracking-tight">Financial Ledger</h3>
                      <p className="text-xs font-bold text-slate-400 uppercase tracking-widest mt-1">Audit Trail</p>
                    </div>
                    <span className="text-[10px] bg-slate-100 text-slate-500 font-black px-4 py-2 rounded-full uppercase tracking-widest">
                      {state.transactions.length} Verified Records
                    </span>
                  </div>
                  <div className="overflow-x-auto">
                    <table className="w-full">
                      <thead>
                        <tr className="bg-slate-50/30 text-left text-[10px] text-slate-400 font-black uppercase tracking-[0.2em]">
                          <th className="px-8 py-6">Contributor</th>
                          <th className="px-8 py-6">Department</th>
                          <th className="px-8 py-6">Reference</th>
                          <th className="px-8 py-6 text-right">Credit</th>
                        </tr>
                      </thead>
                      <tbody className="divide-y divide-slate-50">
                        {state.transactions.length === 0 ? (
                          <tr>
                            <td colSpan={4} className="px-8 py-20 text-center text-slate-300 font-black uppercase tracking-widest text-xs">Ledger is empty</td>
                          </tr>
                        ) : (
                          state.transactions.map((t) => (
                            <tr key={t.id} className="hover:bg-slate-50/50 transition-all group">
                              <td className="px-8 py-6">
                                <div className="flex items-center gap-4">
                                  <div className="w-10 h-10 rounded-2xl bg-slate-900 text-white flex items-center justify-center text-xs font-black shadow-lg transition-transform group-hover:rotate-12">
                                    {t.contributor[0]}
                                  </div>
                                  <div>
                                    <p className="text-sm font-black text-slate-900">{t.contributor}</p>
                                    <p className="text-[10px] font-bold text-slate-400 uppercase mt-0.5">{t.date}</p>
                                  </div>
                                </div>
                              </td>
                              <td className="px-8 py-6">
                                <span className="px-3 py-1.5 bg-slate-100 text-slate-600 rounded-xl text-[10px] font-black uppercase tracking-widest">{t.department}</span>
                              </td>
                              <td className="px-8 py-6">
                                <span className={`text-[10px] font-bold tracking-widest px-2 py-1 rounded-lg ${t.isPledgeRedemption ? 'bg-emerald-50 text-emerald-600' : 'text-slate-400'}`}>
                                  {t.reference}
                                </span>
                              </td>
                              <td className="px-8 py-6 text-right font-black text-slate-900 text-sm">{t.amount.toLocaleString()}</td>
                            </tr>
                          ))
                        )}
                      </tbody>
                    </table>
                  </div>
                </div>
              </div>
            )}

            {activeTab === 'departments' && (
              <div className="space-y-8 animate-in slide-in-from-right-8 duration-700">
                <div className="grid grid-cols-1 md:grid-cols-2 gap-8">
                   {state.departments.map(dept => {
                     const raised = state.transactions
                       .filter(t => t.department === dept.name)
                       .reduce((a, b) => a + b.amount, 0);
                     const progress = (raised / dept.target) * 100;
                     
                     return (
                       <div key={dept.name} className="bg-white p-10 rounded-[2.5rem] shadow-sm border border-slate-100 group hover:shadow-2xl hover:shadow-slate-200/50 transition-all duration-500">
                          <div className="flex justify-between items-start mb-10">
                            <div>
                               <h4 className="text-xl font-black text-slate-900 tracking-tight">{dept.name}</h4>
                               <p className="text-[10px] font-black text-slate-400 uppercase tracking-widest mt-1">{dept.memberCount} Members</p>
                            </div>
                            <span className="text-emerald-600 bg-emerald-50 px-4 py-2 rounded-2xl text-[10px] font-black uppercase tracking-widest">
                              Rank #{Math.ceil(Math.random() * 5)}
                            </span>
                          </div>
                          <div className="space-y-6">
                             <div className="flex justify-between items-end">
                               <div className="space-y-1">
                                 <p className="text-[10px] font-black text-slate-400 uppercase tracking-widest">Secured</p>
                                 <p className="text-2xl font-black text-slate-900 leading-none">{raised.toLocaleString()}</p>
                               </div>
                               <div className="text-right">
                                 <p className="text-[10px] font-black text-slate-400 uppercase tracking-widest">Progress</p>
                                 <p className="text-lg font-black text-emerald-600">{progress.toFixed(0)}%</p>
                               </div>
                             </div>
                             <div className="w-full bg-slate-50 h-3 rounded-full overflow-hidden">
                               <div className="bg-emerald-500 h-full transition-all duration-1000 shadow-[0_0_20px_rgba(16,185,129,0.2)]" style={{ width: `${Math.min(progress, 100)}%` }}></div>
                             </div>
                             <div className="flex justify-between text-[10px] font-black text-slate-400 uppercase tracking-widest">
                               <span>Goal: {dept.target.toLocaleString()}</span>
                               <span>{CURRENCY}</span>
                             </div>
                          </div>
                       </div>
                     )
                   })}
                </div>
              </div>
            )}
          </div>

          <aside className="xl:col-span-4 space-y-12">
            <InsightsPanel state={state} />
            
            <div className="bg-white p-8 rounded-[2.5rem] shadow-[0_20px_50px_rgba(0,0,0,0.03)] border border-slate-50">
              <h3 className="text-sm font-black text-slate-900 uppercase tracking-widest mb-8">System Health</h3>
              <div className="space-y-6">
                <div className="p-6 bg-slate-50/50 rounded-3xl border border-slate-100 flex items-center justify-between group hover:bg-slate-900 hover:text-white transition-all duration-300">
                   <div className="flex items-center gap-4">
                     <div className="w-12 h-12 rounded-2xl bg-emerald-500/10 text-emerald-600 flex items-center justify-center group-hover:bg-emerald-500 group-hover:text-white transition-colors">
                       <ICONS.Trophy className="w-6 h-6" />
                     </div>
                     <div>
                       <p className="text-[10px] font-black uppercase tracking-widest opacity-60">Peak Team</p>
                       <p className="text-sm font-black tracking-tight">Engineering</p>
                     </div>
                   </div>
                   <ICONS.Check className="w-4 h-4 opacity-40" />
                </div>
                
                <div className="p-6 bg-slate-50/50 rounded-3xl border border-slate-100 flex items-center justify-between group hover:bg-indigo-600 hover:text-white transition-all duration-300">
                   <div className="flex items-center gap-4">
                     <div className="w-12 h-12 rounded-2xl bg-indigo-500/10 text-indigo-600 flex items-center justify-center group-hover:bg-indigo-500 group-hover:text-white transition-colors">
                       <ICONS.Pledge className="w-6 h-6" />
                     </div>
                     <div>
                       <p className="text-[10px] font-black uppercase tracking-widest opacity-60">Active Pledges</p>
                       <p className="text-sm font-black tracking-tight">
                         {state.pledges.filter(p => p.status !== 'redeemed').length} Unmatched
                       </p>
                     </div>
                   </div>
                   <div className="w-2 h-2 rounded-full bg-indigo-400 group-hover:bg-white animate-pulse"></div>
                </div>
              </div>
              <button className="w-full mt-10 py-5 bg-slate-50 rounded-2xl text-[10px] font-black text-slate-500 uppercase tracking-[0.3em] hover:bg-slate-100 transition-all active:scale-95">
                Generate Full Audit
              </button>
            </div>
          </aside>
        </div>
      </main>

      <nav className="lg:hidden fixed bottom-0 left-0 right-0 bg-white/80 backdrop-blur-2xl border-t border-slate-100 flex items-center justify-around p-4 z-50">
        {[
          { id: 'dashboard', icon: ICONS.Dashboard },
          { id: 'pledges', icon: ICONS.Pledge },
          { id: 'transactions', icon: ICONS.Transactions },
          { id: 'departments', icon: ICONS.Trophy }
        ].map(tab => (
          <button 
            key={tab.id}
            onClick={() => setActiveTab(tab.id as any)} 
            className={`p-4 rounded-2xl transition-all ${activeTab === tab.id ? 'bg-slate-900 text-white shadow-xl scale-110 -translate-y-2' : 'text-slate-400'}`}
          >
            <tab.icon className="w-6 h-6" />
          </button>
        ))}
      </nav>
    </div>
  );
};

export default App;
