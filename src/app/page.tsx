"use client";

import { useEffect, useState } from "react";
import StatsCard from "@/components/StatsCard";
import Link from "next/link";

interface DashboardData {
  totalIncome: number;
  totalExpenses: number;
  netProfit: number;
  pendingInvoices: number;
  recentIncomes: any[];
  recentExpenses: any[];
  monthlyData: { month: string; income: number; expenses: number }[];
  demoMode: boolean;
}

export default function Dashboard() {
  const [data, setData] = useState<DashboardData | null>(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");

  useEffect(() => {
    fetchDashboard();
  }, []);

  async function fetchDashboard() {
    try {
      const [initRes, incomesRes, expensesRes, invoicesRes] = await Promise.all([
        fetch("/api/init"),
        fetch("/api/incomes"),
        fetch("/api/expenses"),
        fetch("/api/invoices"),
      ]);

      const initResult = await initRes.json();
      const incomes = await incomesRes.json();
      const expenses = await expensesRes.json();
      const invoices = await invoicesRes.json();

      const incomesArr = Array.isArray(incomes) ? incomes : [];
      const expensesArr = Array.isArray(expenses) ? expenses : [];
      const invoicesArr = Array.isArray(invoices) ? invoices : [];

      const totalIncome = incomesArr.reduce((sum: number, i: any) => sum + Number(i.amount), 0);
      const totalExpenses = expensesArr.reduce((sum: number, e: any) => sum + Number(e.amount), 0);
      const pendingInvoices = invoicesArr.filter((inv: any) => inv.status === "معلقة").length;

      const recentIncomes = incomesArr.slice(0, 5);
      const recentExpenses = expensesArr.slice(0, 5);

      const monthlyMap: Record<string, { income: number; expenses: number }> = {};
      incomesArr.forEach((i: any) => {
        const m = i.date?.substring(0, 7) || "غير محدد";
        monthlyMap[m] = monthlyMap[m] || { income: 0, expenses: 0 };
        monthlyMap[m].income += Number(i.amount);
      });
      expensesArr.forEach((e: any) => {
        const m = e.date?.substring(0, 7) || "غير محدد";
        monthlyMap[m] = monthlyMap[m] || { income: 0, expenses: 0 };
        monthlyMap[m].expenses += Number(e.amount);
      });

      const monthlyData = Object.entries(monthlyMap)
        .sort(([a], [b]) => a.localeCompare(b))
        .map(([month, val]) => ({ month, ...val }));

      setData({
        totalIncome,
        totalExpenses,
        netProfit: totalIncome - totalExpenses,
        pendingInvoices,
        recentIncomes,
        recentExpenses,
        monthlyData,
        demoMode: initResult.mode === "demo",
      });
    } catch (err) {
      setError("فشل في تحميل البيانات");
    } finally {
      setLoading(false);
    }
  }

  if (loading) {
    return (
      <div className="min-h-screen flex items-center justify-center" style={{ background: '#f9fafc' }}>
        <div className="text-center">
          <div className="w-10 h-10 border-3 border-gray-200 border-t-[#175dfb] rounded-full animate-spin mx-auto mb-4" style={{ borderWidth: '3px' }}></div>
          <p className="text-gray-400 text-sm">جاري تحميل البيانات...</p>
        </div>
      </div>
    );
  }

  if (error) {
    return (
      <div className="min-h-screen flex items-center justify-center" style={{ background: '#f9fafc' }}>
        <div className="bg-white rounded-2xl shadow-sm p-8 max-w-md text-center">
          <div className="w-14 h-14 rounded-full bg-red-50 flex items-center justify-center mx-auto mb-4">
            <svg width="28" height="28" viewBox="0 0 24 24" fill="none" stroke="#ef4444" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"><circle cx="12" cy="12" r="10"/><line x1="15" y1="9" x2="9" y2="15"/><line x1="9" y1="9" x2="15" y2="15"/></svg>
          </div>
          <h2 className="text-lg font-bold text-gray-900 mb-2">خطأ</h2>
          <p className="text-gray-500">{error}</p>
        </div>
      </div>
    );
  }

  if (!data) return null;

  const maxBarValue = Math.max(...data.monthlyData.map(m => Math.max(m.income, m.expenses)), 1);

  return (
    <div style={{ background: '#f9fafc' }} className="min-h-screen">
      {/* Header */}
      <div className="bg-white border-b border-gray-100 px-8 py-5" style={{ minHeight: '64px' }}>
        <div className="flex items-center justify-between">
          <div>
            <h1 className="text-xl font-bold text-gray-900">لوحة التحكم</h1>
            <p className="text-sm text-gray-400 mt-0.5">نظرة عامة على وضعك المالي</p>
          </div>
          {data.demoMode && (
            <div className="flex items-center gap-2 bg-amber-50 border border-amber-200 rounded-lg px-3 py-1.5">
              <svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="#d97706" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"><path d="M10.29 3.86L1.82 18a2 2 0 0 0 1.71 3h16.94a2 2 0 0 0 1.71-3L13.71 3.86a2 2 0 0 0-3.42 0z"/><line x1="12" y1="9" x2="12" y2="13"/><line x1="12" y1="17" x2="12.01" y2="17"/></svg>
              <span className="text-xs font-medium text-amber-700">وضع تجريبي</span>
            </div>
          )}
        </div>
      </div>

      <div className="p-8">
        {/* Stats Cards */}
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-5 mb-8 animate-fade-in">
          <StatsCard
            title="إجمالي الإيرادات"
            value={`${data.totalIncome.toLocaleString()} ر.س`}
            icon={<svg width="22" height="22" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"><line x1="12" y1="19" x2="12" y2="5"/><polyline points="5 12 12 5 19 12"/></svg>}
            color="#22c55e"
            bgColor="#f2fcf4"
            borderColor="#22c55e"
            trend="+12.5%"
          />
          <StatsCard
            title="إجمالي المصروفات"
            value={`${data.totalExpenses.toLocaleString()} ر.س`}
            icon={<svg width="22" height="22" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"><line x1="12" y1="5" x2="12" y2="19"/><polyline points="19 12 12 19 5 12"/></svg>}
            color="#ef4444"
            bgColor="#fdf3f2"
            borderColor="#ef4444"
            trend="-3.2%"
          />
          <StatsCard
            title="صافي الربح"
            value={`${data.netProfit.toLocaleString()} ر.س`}
            icon={<svg width="22" height="22" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"><polyline points="23 6 13.5 15.5 8.5 10.5 1 18"/><polyline points="17 6 23 6 23 12"/></svg>}
            color={data.netProfit >= 0 ? "#22c55e" : "#ef4444"}
            bgColor={data.netProfit >= 0 ? "#f2fcf4" : "#fdf3f2"}
            borderColor={data.netProfit >= 0 ? "#22c55e" : "#ef4444"}
          />
          <StatsCard
            title="فواتير معلقة"
            value={`${data.pendingInvoices}`}
            icon={<svg width="22" height="22" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"><path d="M14 2H6a2 2 0 0 0-2 2v16a2 2 0 0 0 2 2h12a2 2 0 0 0 2-2V8z"/><polyline points="14 2 14 8 20 8"/></svg>}
            color="#175dfb"
            bgColor="#eff6ff"
            borderColor="#175dfb"
          />
        </div>

        {/* Monthly Chart */}
        {data.monthlyData.length > 0 && (
          <div className="bg-white rounded-2xl shadow-sm p-6 mb-8 card-hover">
            <div className="flex items-center justify-between mb-6">
              <h2 className="text-base font-bold text-gray-900">الإيرادات والمصروفات الشهرية</h2>
              <div className="flex items-center gap-5">
                <div className="flex items-center gap-2">
                  <div className="w-3 h-3 rounded-full" style={{ background: '#22c55e' }}></div>
                  <span className="text-xs text-gray-500">إيرادات</span>
                </div>
                <div className="flex items-center gap-2">
                  <div className="w-3 h-3 rounded-full" style={{ background: '#ef4444' }}></div>
                  <span className="text-xs text-gray-500">مصروفات</span>
                </div>
              </div>
            </div>
            <div className="flex items-end gap-3" style={{ height: '180px' }}>
              {data.monthlyData.map((m) => (
                <div key={m.month} className="flex-1 flex flex-col items-center gap-1">
                  <div className="w-full flex gap-1 items-end justify-center" style={{ height: "150px" }}>
                    <div
                      className="w-4 rounded-t-md transition-all"
                      style={{ height: `${(m.income / maxBarValue) * 140}px`, background: '#22c55e', minHeight: '4px' }}
                      title={`إيرادات: ${m.income.toLocaleString()} ر.س`}
                    ></div>
                    <div
                      className="w-4 rounded-t-md transition-all"
                      style={{ height: `${(m.expenses / maxBarValue) * 140}px`, background: '#ef4444', minHeight: '4px' }}
                      title={`مصروفات: ${m.expenses.toLocaleString()} ر.س`}
                    ></div>
                  </div>
                  <span className="text-[11px] text-gray-400 mt-1">{m.month}</span>
                </div>
              ))}
            </div>
          </div>
        )}

        {/* Two-column: Recent Incomes & Expenses */}
        <div className="grid grid-cols-1 lg:grid-cols-2 gap-6 mb-8">
          {/* Recent Incomes */}
          <div className="bg-white rounded-2xl shadow-sm p-6 card-hover">
            <div className="flex items-center justify-between mb-5">
              <h2 className="text-base font-bold text-gray-900">آخر الإيرادات</h2>
              <Link href="/incomes" className="text-xs font-medium hover:underline" style={{ color: '#175dfb' }}>عرض الكل ←</Link>
            </div>
            {data.recentIncomes.length === 0 ? (
              <div className="text-center py-8">
                <div className="w-12 h-12 rounded-full bg-green-50 flex items-center justify-center mx-auto mb-3">
                  <svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="#22c55e" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"><line x1="12" y1="19" x2="12" y2="5"/><polyline points="5 12 12 5 19 12"/></svg>
                </div>
                <p className="text-gray-400 text-sm">لا توجد إيرادات بعد</p>
              </div>
            ) : (
              <div className="space-y-0">
                {data.recentIncomes.map((item: any) => (
                  <div key={item.id} className="flex items-center justify-between py-3 border-b border-gray-50 last:border-0 table-row-hover rounded-lg px-2 -mx-2">
                    <div className="flex items-center gap-3">
                      <div className="w-9 h-9 rounded-lg bg-green-50 flex items-center justify-center">
                        <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="#22c55e" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"><line x1="12" y1="19" x2="12" y2="5"/><polyline points="5 12 12 5 19 12"/></svg>
                      </div>
                      <div>
                        <p className="text-sm font-medium text-gray-800">{item.description}</p>
                        <p className="text-[11px] text-gray-400">{item.date} · {item.category}</p>
                      </div>
                    </div>
                    <span className="text-sm font-bold text-green-600">+{Number(item.amount).toLocaleString()} ر.س</span>
                  </div>
                ))}
              </div>
            )}
          </div>

          {/* Recent Expenses */}
          <div className="bg-white rounded-2xl shadow-sm p-6 card-hover">
            <div className="flex items-center justify-between mb-5">
              <h2 className="text-base font-bold text-gray-900">آخر المصروفات</h2>
              <Link href="/expenses" className="text-xs font-medium hover:underline" style={{ color: '#175dfb' }}>عرض الكل ←</Link>
            </div>
            {data.recentExpenses.length === 0 ? (
              <div className="text-center py-8">
                <div className="w-12 h-12 rounded-full bg-red-50 flex items-center justify-center mx-auto mb-3">
                  <svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="#ef4444" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"><line x1="12" y1="5" x2="12" y2="19"/><polyline points="19 12 12 19 5 12"/></svg>
                </div>
                <p className="text-gray-400 text-sm">لا توجد مصروفات بعد</p>
              </div>
            ) : (
              <div className="space-y-0">
                {data.recentExpenses.map((item: any) => (
                  <div key={item.id} className="flex items-center justify-between py-3 border-b border-gray-50 last:border-0 table-row-hover rounded-lg px-2 -mx-2">
                    <div className="flex items-center gap-3">
                      <div className="w-9 h-9 rounded-lg bg-red-50 flex items-center justify-center">
                        <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="#ef4444" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"><line x1="12" y1="5" x2="12" y2="19"/><polyline points="19 12 12 19 5 12"/></svg>
                      </div>
                      <div>
                        <p className="text-sm font-medium text-gray-800">{item.description}</p>
                        <p className="text-[11px] text-gray-400">{item.date} · {item.category}</p>
                      </div>
                    </div>
                    <span className="text-sm font-bold text-red-500">-{Number(item.amount).toLocaleString()} ر.س</span>
                  </div>
                ))}
              </div>
            )}
          </div>
        </div>

        {/* Bottom metrics */}
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-5">
          <Link href="/incomes" className="card-hover bg-white rounded-2xl shadow-sm p-5 text-center group" style={{ borderRight: '4px solid #22c55e' }}>
            <div className="w-12 h-12 rounded-xl mx-auto mb-3 flex items-center justify-center bg-green-50 text-green-600">
              <svg width="22" height="22" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"><line x1="12" y1="19" x2="12" y2="5"/><polyline points="5 12 12 5 19 12"/></svg>
            </div>
            <p className="text-sm font-medium text-gray-700 group-hover:text-green-600 transition-colors">إضافة إيراد</p>
          </Link>
          <Link href="/expenses" className="card-hover bg-white rounded-2xl shadow-sm p-5 text-center group" style={{ borderRight: '4px solid #ef4444' }}>
            <div className="w-12 h-12 rounded-xl mx-auto mb-3 flex items-center justify-center bg-red-50 text-red-500">
              <svg width="22" height="22" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"><line x1="12" y1="5" x2="12" y2="19"/><polyline points="19 12 12 19 5 12"/></svg>
            </div>
            <p className="text-sm font-medium text-gray-700 group-hover:text-red-500 transition-colors">إضافة مصروف</p>
          </Link>
          <Link href="/clients" className="card-hover bg-white rounded-2xl shadow-sm p-5 text-center group" style={{ borderRight: '4px solid #175dfb' }}>
            <div className="w-12 h-12 rounded-xl mx-auto mb-3 flex items-center justify-center bg-blue-50" style={{ color: '#175dfb' }}>
              <svg width="22" height="22" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"><path d="M17 21v-2a4 4 0 0 0-4-4H5a4 4 0 0 0-4-4v2"/><circle cx="9" cy="7" r="4"/><path d="M23 21v-2a4 4 0 0 0-3-3.87"/><path d="M16 3.13a4 4 0 0 1 0 7.75"/></svg>
            </div>
            <p className="text-sm font-medium text-gray-700 group-hover:text-blue-600 transition-colors">إضافة عميل</p>
          </Link>
          <Link href="/invoices" className="card-hover bg-white rounded-2xl shadow-sm p-5 text-center group" style={{ borderRight: '4px solid #f59e0b' }}>
            <div className="w-12 h-12 rounded-xl mx-auto mb-3 flex items-center justify-center bg-amber-50 text-amber-600">
              <svg width="22" height="22" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"><path d="M14 2H6a2 2 0 0 0-2 2v16a2 2 0 0 0 2 2h12a2 2 0 0 0 2-2V8z"/><polyline points="14 2 14 8 20 8"/><line x1="16" y1="13" x2="8" y2="13"/><line x1="16" y1="17" x2="8" y2="17"/></svg>
            </div>
            <p className="text-sm font-medium text-gray-700 group-hover:text-amber-600 transition-colors">إنشاء فاتورة</p>
          </Link>
        </div>
      </div>
    </div>
  );
}