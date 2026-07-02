"use client";

import { Wallet, TrendingUp, History, Download, Calendar, Bus } from "lucide-react";
import { useState } from "react";

const DUMMY_TRANSACTIONS = [
  { id: "#TXN-9824", date: "Today", bus: "Ba 2 Kha 1231", passenger: "Ram Sharma", route: "KTM → PKR", price: 1000, fee: 50, earning: 950, timeframe: "today" },
  { id: "#TXN-8712", date: "Today", bus: "Ba 2 Kha 1232", passenger: "Sita Thapa", route: "KTM → CTW", price: 800, fee: 40, earning: 760, timeframe: "today" },
  { id: "#TXN-7654", date: "Yesterday", bus: "Ba 2 Kha 1231", passenger: "Hari Bahadur", route: "PKR → KTM", price: 1000, fee: 50, earning: 950, timeframe: "week" },
  { id: "#TXN-6543", date: "3 Days Ago", bus: "Ba 2 Kha 1233", passenger: "Gita Devi", route: "KTM → BRT", price: 1500, fee: 75, earning: 1425, timeframe: "week" },
  { id: "#TXN-5432", date: "Last Week", bus: "Ba 2 Kha 1232", passenger: "Nabin Shrestha", route: "CTW → KTM", price: 800, fee: 40, earning: 760, timeframe: "month" },
  { id: "#TXN-4321", date: "2 Weeks Ago", bus: "Ba 2 Kha 1231", passenger: "Kamal Thapa", route: "KTM → PKR", price: 1000, fee: 50, earning: 950, timeframe: "month" },
];

export default function OperatorFinancePage() {
  const [timeFilter, setTimeFilter] = useState("all");
  const [busFilter, setBusFilter] = useState("all");

  const filteredTransactions = DUMMY_TRANSACTIONS.filter((txn) => {
    let matchesTime = true;
    if (timeFilter === "today") matchesTime = txn.timeframe === "today";
    if (timeFilter === "week") matchesTime = ["today", "week"].includes(txn.timeframe);
    if (timeFilter === "month") matchesTime = ["today", "week", "month"].includes(txn.timeframe);

    let matchesBus = true;
    if (busFilter !== "all") matchesBus = txn.bus === busFilter;

    return matchesTime && matchesBus;
  });

  const totalEarnings = filteredTransactions.reduce((acc, curr) => acc + curr.earning, 0);
  const totalPending = Math.floor(totalEarnings * 0.1); // Just a dummy calculation for UI

  return (
    <div className="animate-fade-up">
      <div className="mb-8 flex flex-col md:flex-row md:items-end justify-between gap-4">
        <div>
          <h1 className="text-2xl font-extrabold text-gray-900 mb-1">Financial Overview</h1>
          <p className="text-sm font-medium text-gray-500">Track your earnings and payout history.</p>
        </div>

        {/* Filters */}
        <div className="flex flex-wrap items-center gap-3">
          <div className="relative">
            <Calendar className="absolute left-3 top-1/2 -translate-y-1/2 text-gray-400" size={16} />
            <select 
              value={timeFilter}
              onChange={(e) => setTimeFilter(e.target.value)}
              className="pl-9 pr-8 py-2 bg-white border border-gray-200 rounded-xl text-sm font-bold text-gray-700 focus:outline-none focus:border-brand appearance-none"
            >
              <option value="all">All Time</option>
              <option value="today">Today</option>
              <option value="week">This Week</option>
              <option value="month">This Month</option>
            </select>
          </div>
          
          <div className="relative">
            <Bus className="absolute left-3 top-1/2 -translate-y-1/2 text-gray-400" size={16} />
            <select 
              value={busFilter}
              onChange={(e) => setBusFilter(e.target.value)}
              className="pl-9 pr-8 py-2 bg-white border border-gray-200 rounded-xl text-sm font-bold text-gray-700 focus:outline-none focus:border-brand appearance-none"
            >
              <option value="all">All Vehicles</option>
              <option value="Ba 2 Kha 1231">Ba 2 Kha 1231</option>
              <option value="Ba 2 Kha 1232">Ba 2 Kha 1232</option>
              <option value="Ba 2 Kha 1233">Ba 2 Kha 1233</option>
            </select>
          </div>
        </div>
      </div>

      {/* Stats Cards */}
      <div className="grid grid-cols-1 md:grid-cols-2 gap-5 mb-10">
        <div className="bg-white p-6 rounded-2xl border border-gray-100 shadow-sm flex items-center gap-5 relative overflow-hidden group">
          <div className="absolute right-0 top-0 w-24 h-24 bg-brand/5 rounded-full blur-2xl group-hover:bg-brand/10 transition-all pointer-events-none"></div>
          <div className="w-14 h-14 rounded-xl bg-brand/10 text-brand flex items-center justify-center shrink-0 border border-brand/10">
            <Wallet size={24} />
          </div>
          <div>
            <div className="text-[11px] font-bold uppercase tracking-wider text-gray-400 mb-0.5">Filtered Earnings</div>
            <div className="text-2xl font-extrabold text-gray-900">Rs. {totalEarnings.toLocaleString()}</div>
            <div className="text-xs text-emerald-500 font-bold mt-1">After 5% commission</div>
          </div>
        </div>
        
        <div className="bg-white p-6 rounded-2xl border border-gray-100 shadow-sm flex items-center gap-5 relative overflow-hidden group">
          <div className="absolute right-0 top-0 w-24 h-24 bg-indigo-500/5 rounded-full blur-2xl group-hover:bg-indigo-500/10 transition-all pointer-events-none"></div>
          <div className="w-14 h-14 rounded-xl bg-indigo-500/10 text-indigo-600 flex items-center justify-center shrink-0 border border-indigo-500/10">
            <TrendingUp size={24} />
          </div>
          <div>
            <div className="text-[11px] font-bold uppercase tracking-wider text-gray-400 mb-0.5">Pending Payouts</div>
            <div className="text-2xl font-extrabold text-gray-900">Rs. {totalPending.toLocaleString()}</div>
            <div className="text-xs text-gray-500 font-bold mt-1">To be received</div>
          </div>
        </div>
      </div>

      {/* History */}
      <div className="bg-white rounded-2xl border border-gray-100 shadow-sm overflow-hidden">
        <div className="p-6 border-b border-gray-100 flex items-center justify-between">
          <h2 className="text-lg font-bold text-gray-900 flex items-center gap-2"><History size={18} className="text-brand"/> Transaction History</h2>
          <button className="inline-flex items-center gap-1.5 px-3 py-1.5 bg-gray-50 hover:bg-gray-100 text-gray-600 font-bold rounded-lg transition-colors text-xs border border-gray-200">
            <Download size={14} /> Export
          </button>
        </div>
        <div className="overflow-x-auto">
          <table className="w-full text-left text-sm">
            <thead className="bg-gray-50 text-gray-500 text-xs uppercase tracking-wider font-bold border-b border-gray-100">
              <tr>
                <th className="px-6 py-4">Transaction ID</th>
                <th className="px-6 py-4">Date</th>
                <th className="px-6 py-4">Passenger / Route</th>
                <th className="px-6 py-4">Vehicle</th>
                <th className="px-6 py-4 text-right">Your Earning</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-gray-50">
              {filteredTransactions.length === 0 ? (
                <tr>
                  <td colSpan={5} className="px-6 py-12 text-center text-gray-500 font-medium">
                    No transactions found for the selected filters.
                  </td>
                </tr>
              ) : (
                filteredTransactions.map((txn) => (
                  <tr key={txn.id} className="hover:bg-gray-50/50 transition-colors">
                    <td className="px-6 py-4 font-bold text-gray-900">{txn.id}</td>
                    <td className="px-6 py-4 text-gray-500">{txn.date}</td>
                    <td className="px-6 py-4">
                      <div className="font-bold text-gray-800">{txn.passenger}</div>
                      <div className="text-xs text-gray-500">{txn.route}</div>
                    </td>
                    <td className="px-6 py-4 text-gray-900 font-medium bg-gray-50/50">{txn.bus}</td>
                    <td className="px-6 py-4 text-right font-bold text-emerald-600">+ Rs. {txn.earning}</td>
                  </tr>
                ))
              )}
            </tbody>
          </table>
        </div>
      </div>
    </div>
  );
}
