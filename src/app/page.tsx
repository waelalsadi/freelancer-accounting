"use client";

import { useEffect, useState } from "react";
import Navbar from "@/components/Navbar";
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

      // Monthly aggregation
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
        demoMode: initResult.mode === 'demo',
      });
    } catch (err) {
      setError("فشل في تحميل البيانات");
    } finally {
      setLoading(false);
    }
  }

  if (loading) {
    return (
      <div className="min-h-screen flex items-center justify-center">
        <div className="text-center">
          <div className="animate-spin rounded-full h-12 w-12 border-4 border-blue-600 border-t-transparent mx-auto mb-4"></div>
          <p className="text-gray-500">جاري تحميل البيانات...</p>
        </div>
      </div>
    );
  }

  if (error) {
    return (
      <div className="min-h-screen flex items-center justify-center">
        <div className="bg-red-50 border border-red-200 rounded-2xl p-8 max-w-md text-center">
          <span className="text-4xl mb-4 block">⚠️</span>
          <h2 className="text-xl font-bold text-red-700 mb-2">خطأ</h2>
          <p className="text-red-600">{error}</p>
        </div>
      </div>
    );
  }

  if (!data) return null;

  const maxBarValue = Math.max(...data.monthlyData.map(m => Math.max(m.income, m.expenses)), 1);

  return (
    <div className="min-h-screen bg-gray-50">
      <Navbar />
      <main className="max-w-7xl mx-auto px-4 py-8">
        {data.demoMode && (
          <div className="bg-amber-50 border border-amber-200 rounded-xl p-4 mb-6 flex items-center gap-3">
            <span className="text-2xl">🧪</span>
            <div>
              <p className="font-bold text-amber-800">وضع العرض التجريبي</p>
              <p className="text-sm text-amber-600">التطبيق يعمل ببيانات تجريبية. لربط قاعدة بيانات Neon حقيقية، أضف رابط الاتصال في ملف <code className="bg-amber-100 px-1 rounded">.env.local</code></p>
            </div>
          </div>
        )}

        <div className="mb-8">
          <h1 className="text-3xl font-bold text-gray-800">📊 لوحة التحكم</h1>
          <p className="text-gray-500 mt-1">نظرة عامة على وضعك المالي</p>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6 mb-8">
          <StatsCard title="إجمالي الإيرادات" value={`${data.totalIncome.toLocaleString()} ر.س`} icon="💰" color="#16a34a" />
          <StatsCard title="إجمالي المصروفات" value={`${data.totalExpenses.toLocaleString()} ر.س`} icon="💸" color="#dc2626" />
          <StatsCard title="صافي الربح" value={`${data.netProfit.toLocaleString()} ر.س`} icon="📈" color={data.netProfit >= 0 ? "#16a34a" : "#dc2626"} />
          <StatsCard title="فواتير معلقة" value={`${data.pendingInvoices}`} icon="🧾" color="#d97706" />
        </div>

        {/* Monthly Chart */}
        {data.monthlyData.length > 0 && (
          <div className="bg-white rounded-2xl shadow-sm border border-gray-100 p-6 mb-8">
            <h2 className="text-lg font-bold text-gray-800 mb-4">📊 الإيرادات والمصروفات الشهرية</h2>
            <div className="flex items-end gap-2 h-48">
              {data.monthlyData.map((m) => (
                <div key={m.month} className="flex-1 flex flex-col items-center gap-1">
                  <div className="w-full flex gap-1 items-end justify-center" style={{ height: "160px" }}>
                    <div
                      className="w-5 bg-green-400 rounded-t-md transition-all"
                      style={{ height: `${(m.income / maxBarValue) * 150}px` }}
                      title={`إيرادات: ${m.income.toLocaleString()} ر.س`}
                    ></div>
                    <div
                      className="w-5 bg-red-400 rounded-t-md transition-all"
                      style={{ height: `${(m.expenses / maxBarValue) * 150}px` }}
                      title={`مصروفات: ${m.expenses.toLocaleString()} ر.س`}
                    ></div>
                  </div>
                  <span className="text-xs text-gray-500 mt-1">{m.month}</span>
                </div>
              ))}
            </div>
            <div className="flex items-center gap-6 mt-4 justify-center">
              <div className="flex items-center gap-2">
                <div className="w-3 h-3 bg-green-400 rounded"></div>
                <span className="text-sm text-gray-600">إيرادات</span>
              </div>
              <div className="flex items-center gap-2">
                <div className="w-3 h-3 bg-red-400 rounded"></div>
                <span className="text-sm text-gray-600">مصروفات</span>
              </div>
            </div>
          </div>
        )}

        <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
          {/* Recent Incomes */}
          <div className="bg-white rounded-2xl shadow-sm border border-gray-100 p-6">
            <div className="flex items-center justify-between mb-4">
              <h2 className="text-lg font-bold text-gray-800">💰 آخر الإيرادات</h2>
              <Link href="/incomes" className="text-sm text-blue-600 hover:underline">عرض الكل</Link>
            </div>
            {data.recentIncomes.length === 0 ? (
              <p className="text-gray-400 text-center py-8">لا توجد إيرادات بعد</p>
            ) : (
              <div className="space-y-3">
                {data.recentIncomes.map((item: any) => (
                  <div key={item.id} className="flex items-center justify-between py-2 border-b border-gray-50">
                    <div>
                      <p className="font-medium text-gray-800">{item.description}</p>
                      <p className="text-xs text-gray-400">{item.date} • {item.category}</p>
                    </div>
                    <span className="text-green-600 font-bold">+{Number(item.amount).toLocaleString()} ر.س</span>
                  </div>
                ))}
              </div>
            )}
          </div>

          {/* Recent Expenses */}
          <div className="bg-white rounded-2xl shadow-sm border border-gray-100 p-6">
            <div className="flex items-center justify-between mb-4">
              <h2 className="text-lg font-bold text-gray-800">💸 آخر المصروفات</h2>
              <Link href="/expenses" className="text-sm text-blue-600 hover:underline">عرض الكل</Link>
            </div>
            {data.recentExpenses.length === 0 ? (
              <p className="text-gray-400 text-center py-8">لا توجد مصروفات بعد</p>
            ) : (
              <div className="space-y-3">
                {data.recentExpenses.map((item: any) => (
                  <div key={item.id} className="flex items-center justify-between py-2 border-b border-gray-50">
                    <div>
                      <p className="font-medium text-gray-800">{item.description}</p>
                      <p className="text-xs text-gray-400">{item.date} • {item.category}</p>
                    </div>
                    <span className="text-red-600 font-bold">-{Number(item.amount).toLocaleString()} ر.س</span>
                  </div>
                ))}
              </div>
            )}
          </div>
        </div>

        {/* Quick Actions */}
        <div className="mt-8 bg-white rounded-2xl shadow-sm border border-gray-100 p-6">
          <h2 className="text-lg font-bold text-gray-800 mb-4">⚡ إجراءات سريعة</h2>
          <div className="grid grid-cols-2 md:grid-cols-4 gap-3">
            <Link href="/incomes" className="bg-green-50 text-green-700 rounded-xl p-4 text-center hover:bg-green-100 transition-colors">
              <span className="text-2xl block mb-1">💰</span>
              <span className="text-sm font-medium">إضافة إيراد</span>
            </Link>
            <Link href="/expenses" className="bg-red-50 text-red-700 rounded-xl p-4 text-center hover:bg-red-100 transition-colors">
              <span className="text-2xl block mb-1">💸</span>
              <span className="text-sm font-medium">إضافة مصروف</span>
            </Link>
            <Link href="/clients" className="bg-blue-50 text-blue-700 rounded-xl p-4 text-center hover:bg-blue-100 transition-colors">
              <span className="text-2xl block mb-1">👤</span>
              <span className="text-sm font-medium">إضافة عميل</span>
            </Link>
            <Link href="/invoices" className="bg-yellow-50 text-yellow-700 rounded-xl p-4 text-center hover:bg-yellow-100 transition-colors">
              <span className="text-2xl block mb-1">🧾</span>
              <span className="text-sm font-medium">إنشاء فاتورة</span>
            </Link>
          </div>
        </div>
      </main>
    </div>
  );
}