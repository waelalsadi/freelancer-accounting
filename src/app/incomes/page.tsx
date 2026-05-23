"use client";

import { useEffect, useState } from "react";
import Modal from "@/components/Modal";

const incomeCategories = ["تصميم", "برمجة", "استشارات", "كتابة محتوى", "تسويق", "أخرى"];
const paymentMethods = ["تحويل بنكي", "PayPal", "بطاقة ائتمانية", "نقدي", "أخرى"];

export default function IncomesPage() {
  const [incomes, setIncomes] = useState<any[]>([]);
  const [loading, setLoading] = useState(true);
  const [showModal, setShowModal] = useState(false);
  const [editing, setEditing] = useState<any>(null);
  const [filter, setFilter] = useState("");
  const [form, setForm] = useState({
    description: "",
    amount: "",
    category: "تصميم",
    date: new Date().toISOString().split("T")[0],
    client_name: "",
    payment_method: "تحويل بنكي",
    notes: "",
  });

  useEffect(() => { fetchIncomes(); }, []);

  async function fetchIncomes() {
    try {
      const res = await fetch("/api/incomes");
      const data = await res.json();
      setIncomes(Array.isArray(data) ? data : []);
    } catch (err) {
      console.error(err);
    } finally {
      setLoading(false);
    }
  }

  async function handleSubmit(e: React.FormEvent) {
    e.preventDefault();
    try {
      if (editing) {
        await fetch("/api/incomes", {
          method: "PUT",
          headers: { "Content-Type": "application/json" },
          body: JSON.stringify({ ...form, id: editing.id, amount: Number(form.amount) }),
        });
      } else {
        await fetch("/api/incomes", {
          method: "POST",
          headers: { "Content-Type": "application/json" },
          body: JSON.stringify({ ...form, amount: Number(form.amount) }),
        });
      }
      setShowModal(false);
      setEditing(null);
      resetForm();
      fetchIncomes();
    } catch (err) {
      console.error(err);
    }
  }

  async function handleDelete(id: number) {
    if (!confirm("هل أنت متأكد من حذف هذا الإيراد؟")) return;
    await fetch(`/api/incomes?id=${id}`, { method: "DELETE" });
    fetchIncomes();
  }

  function resetForm() {
    setForm({
      description: "",
      amount: "",
      category: "تصميم",
      date: new Date().toISOString().split("T")[0],
      client_name: "",
      payment_method: "تحويل بنكي",
      notes: "",
    });
  }

  function openEdit(item: any) {
    setEditing(item);
    setForm({
      description: item.description,
      amount: String(item.amount),
      category: item.category,
      date: item.date,
      client_name: item.client_name || "",
      payment_method: item.payment_method || "تحويل بنكي",
      notes: item.notes || "",
    });
    setShowModal(true);
  }

  const filtered = incomes.filter(
    (i) =>
      i.description?.includes(filter) ||
      i.category?.includes(filter) ||
      i.client_name?.includes(filter)
  );

  const total = filtered.reduce((sum, i) => sum + Number(i.amount), 0);

  if (loading) {
    return (
      <div className="min-h-screen flex items-center justify-center" style={{ background: '#f9fafc' }}>
        <div className="w-10 h-10 border-3 border-gray-200 border-t-[#175dfb] rounded-full animate-spin" style={{ borderWidth: '3px' }}></div>
      </div>
    );
  }

  return (
    <div style={{ background: '#f9fafc' }} className="min-h-screen">
      {/* Header */}
      <div className="bg-white border-b border-gray-100 px-8 py-5">
        <div className="flex items-center justify-between">
          <div>
            <h1 className="text-xl font-bold text-gray-900">الإيرادات</h1>
            <p className="text-sm text-gray-400 mt-0.5">إجمالي: {total.toLocaleString()} ر.س</p>
          </div>
          <button
            onClick={() => { resetForm(); setEditing(null); setShowModal(true); }}
            className="fab-btn"
          >
            <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.5" strokeLinecap="round" strokeLinejoin="round"><line x1="12" y1="5" x2="12" y2="19"/><line x1="5" y1="12" x2="19" y2="12"/></svg>
            إضافة إيراد
          </button>
        </div>
      </div>

      <div className="p-8">
        {/* Stats summary */}
        <div className="grid grid-cols-1 md:grid-cols-3 gap-5 mb-6">
          <div className="bg-white rounded-2xl shadow-sm p-5" style={{ borderRight: '4px solid #22c55e' }}>
            <p className="text-sm text-gray-500">إجمالي الإيرادات</p>
            <p className="text-2xl font-bold text-green-600 mt-1">{total.toLocaleString()} ر.س</p>
          </div>
          <div className="bg-white rounded-2xl shadow-sm p-5" style={{ borderRight: '4px solid #175dfb' }}>
            <p className="text-sm text-gray-500">عدد الإيرادات</p>
            <p className="text-2xl font-bold mt-1" style={{ color: '#175dfb' }}>{filtered.length}</p>
          </div>
          <div className="bg-white rounded-2xl shadow-sm p-5" style={{ borderRight: '4px solid #f59e0b' }}>
            <p className="text-sm text-gray-500">متوسط الإيراد</p>
            <p className="text-2xl font-bold text-amber-600 mt-1">{filtered.length > 0 ? Math.round(total / filtered.length).toLocaleString() : 0} ر.س</p>
          </div>
        </div>

        {/* Search */}
        <div className="mb-6">
          <div className="relative max-w-sm">
            <svg className="absolute right-3 top-1/2 -translate-y-1/2 text-gray-400" width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"><circle cx="11" cy="11" r="8"/><line x1="21" y1="21" x2="16.65" y2="16.65"/></svg>
            <input
              type="text"
              placeholder="بحث في الإيرادات..."
              value={filter}
              onChange={(e) => setFilter(e.target.value)}
              className="w-full pr-10 pl-4 py-2.5 border border-gray-200 rounded-xl text-sm focus:outline-none bg-white"
            />
          </div>
        </div>

        {/* Table */}
        <div className="bg-white rounded-2xl shadow-sm overflow-hidden">
          <div className="overflow-x-auto">
            <table className="w-full">
              <thead>
                <tr className="border-b border-gray-100">
                  <th className="px-5 py-3.5 text-right text-xs font-semibold text-gray-500 uppercase tracking-wide">الوصف</th>
                  <th className="px-5 py-3.5 text-right text-xs font-semibold text-gray-500 uppercase tracking-wide">المبلغ</th>
                  <th className="px-5 py-3.5 text-right text-xs font-semibold text-gray-500 uppercase tracking-wide">التصنيف</th>
                  <th className="px-5 py-3.5 text-right text-xs font-semibold text-gray-500 uppercase tracking-wide">العميل</th>
                  <th className="px-5 py-3.5 text-right text-xs font-semibold text-gray-500 uppercase tracking-wide">التاريخ</th>
                  <th className="px-5 py-3.5 text-right text-xs font-semibold text-gray-500 uppercase tracking-wide">إجراءات</th>
                </tr>
              </thead>
              <tbody>
                {filtered.length === 0 ? (
                  <tr>
                    <td colSpan={6} className="text-center py-16">
                      <div className="flex flex-col items-center">
                        <div className="w-14 h-14 rounded-full bg-green-50 flex items-center justify-center mb-3">
                          <svg width="24" height="24" viewBox="0 0 24 24" fill="none" stroke="#22c55e" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"><line x1="12" y1="19" x2="12" y2="5"/><polyline points="5 12 12 5 19 12"/></svg>
                        </div>
                        <p className="text-gray-400 text-sm">لا توجد إيرادات بعد</p>
                        <p className="text-gray-300 text-xs mt-1">أضف إيرادك الأول من الزر أعلاه</p>
                      </div>
                    </td>
                  </tr>
                ) : (
                  filtered.map((item) => (
                    <tr key={item.id} className="border-b border-gray-50 table-row-hover transition-colors">
                      <td className="px-5 py-3.5">
                        <div className="font-medium text-gray-900 text-sm">{item.description}</div>
                      </td>
                      <td className="px-5 py-3.5">
                        <span className="text-sm font-bold text-green-600">{Number(item.amount).toLocaleString()} ر.س</span>
                      </td>
                      <td className="px-5 py-3.5">
                        <span className="status-badge" style={{ background: '#f2fcf4', color: '#16a34a', border: '1px solid #bbf7d0' }}>{item.category}</span>
                      </td>
                      <td className="px-5 py-3.5 text-sm text-gray-500">{item.client_name || "—"}</td>
                      <td className="px-5 py-3.5 text-sm text-gray-400">{item.date}</td>
                      <td className="px-5 py-3.5">
                        <div className="flex items-center gap-1">
                          <button onClick={() => openEdit(item)} className="w-8 h-8 rounded-lg hover:bg-blue-50 flex items-center justify-center text-gray-400 hover:text-blue-600 transition-colors">
                            <svg width="15" height="15" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"><path d="M11 4H4a2 2 0 0 0-2 2v14a2 2 0 0 0 2 2h14a2 2 0 0 0 2-2v-7"/><path d="M18.5 2.5a2.121 2.121 0 0 1 3 3L12 15l-4 1 1-4 9.5-9.5z"/></svg>
                          </button>
                          <button onClick={() => handleDelete(item.id)} className="w-8 h-8 rounded-lg hover:bg-red-50 flex items-center justify-center text-gray-400 hover:text-red-500 transition-colors">
                            <svg width="15" height="15" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"><polyline points="3 6 5 6 21 6"/><path d="M19 6v14a2 2 0 0 1-2 2H7a2 2 0 0 1-2-2V6m3 0V4a2 2 0 0 1 2-2h4a2 2 0 0 1 2 2v2"/></svg>
                          </button>
                        </div>
                      </td>
                    </tr>
                  ))
                )}
              </tbody>
            </table>
          </div>
        </div>
      </div>

      {/* Modal */}
      <Modal isOpen={showModal} onClose={() => { setShowModal(false); setEditing(null); }} title={editing ? "تعديل الإيراد" : "إضافة إيراد جديد"}>
        <form onSubmit={handleSubmit} className="space-y-4">
          <div>
            <label className="block text-sm font-medium text-gray-700 mb-1.5">الوصف *</label>
            <input type="text" required value={form.description} onChange={(e) => setForm({ ...form, description: e.target.value })} className="w-full px-4 py-2.5 border border-gray-200 rounded-xl text-sm focus:outline-none" />
          </div>
          <div>
            <label className="block text-sm font-medium text-gray-700 mb-1.5">المبلغ (ر.س) *</label>
            <input type="number" step="0.01" required value={form.amount} onChange={(e) => setForm({ ...form, amount: e.target.value })} className="w-full px-4 py-2.5 border border-gray-200 rounded-xl text-sm focus:outline-none" />
          </div>
          <div className="grid grid-cols-2 gap-4">
            <div>
              <label className="block text-sm font-medium text-gray-700 mb-1.5">التصنيف</label>
              <select value={form.category} onChange={(e) => setForm({ ...form, category: e.target.value })} className="w-full px-4 py-2.5 border border-gray-200 rounded-xl text-sm focus:outline-none bg-white">
                {incomeCategories.map((c) => <option key={c} value={c}>{c}</option>)}
              </select>
            </div>
            <div>
              <label className="block text-sm font-medium text-gray-700 mb-1.5">التاريخ</label>
              <input type="date" value={form.date} onChange={(e) => setForm({ ...form, date: e.target.value })} className="w-full px-4 py-2.5 border border-gray-200 rounded-xl text-sm focus:outline-none" />
            </div>
          </div>
          <div>
            <label className="block text-sm font-medium text-gray-700 mb-1.5">اسم العميل</label>
            <input type="text" value={form.client_name} onChange={(e) => setForm({ ...form, client_name: e.target.value })} className="w-full px-4 py-2.5 border border-gray-200 rounded-xl text-sm focus:outline-none" />
          </div>
          <div>
            <label className="block text-sm font-medium text-gray-700 mb-1.5">طريقة الدفع</label>
            <select value={form.payment_method} onChange={(e) => setForm({ ...form, payment_method: e.target.value })} className="w-full px-4 py-2.5 border border-gray-200 rounded-xl text-sm focus:outline-none bg-white">
              {paymentMethods.map((m) => <option key={m} value={m}>{m}</option>)}
            </select>
          </div>
          <div>
            <label className="block text-sm font-medium text-gray-700 mb-1.5">ملاحظات</label>
            <textarea value={form.notes} onChange={(e) => setForm({ ...form, notes: e.target.value })} rows={3} className="w-full px-4 py-2.5 border border-gray-200 rounded-xl text-sm focus:outline-none resize-none" />
          </div>
          <div className="flex gap-3 pt-2">
            <button type="submit" className="flex-1 text-white py-2.5 rounded-xl font-medium text-sm transition-colors" style={{ background: '#22c55e' }}>
              {editing ? "حفظ التعديلات" : "إضافة الإيراد"}
            </button>
            <button type="button" onClick={() => { setShowModal(false); setEditing(null); }} className="px-6 py-2.5 border border-gray-200 rounded-xl text-gray-500 text-sm hover:bg-gray-50 transition-colors">
              إلغاء
            </button>
          </div>
        </form>
      </Modal>
    </div>
  );
}