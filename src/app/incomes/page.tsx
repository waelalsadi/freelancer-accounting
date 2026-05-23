"use client";

import { useEffect, useState } from "react";
import Navbar from "@/components/Navbar";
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
      <div className="min-h-screen flex items-center justify-center">
        <div className="animate-spin rounded-full h-12 w-12 border-4 border-blue-600 border-t-transparent"></div>
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-gray-50">
      <Navbar />
      <main className="max-w-7xl mx-auto px-4 py-8">
        <div className="flex items-center justify-between mb-8">
          <div>
            <h1 className="text-3xl font-bold text-gray-800">💰 الإيرادات</h1>
            <p className="text-gray-500 mt-1">إجمالي: {total.toLocaleString()} ر.س</p>
          </div>
          <button
            onClick={() => { resetForm(); setEditing(null); setShowModal(true); }}
            className="bg-green-600 text-white px-6 py-3 rounded-xl font-medium hover:bg-green-700 transition-colors shadow-md"
          >
            + إضافة إيراد
          </button>
        </div>

        <div className="mb-6">
          <input
            type="text"
            placeholder="🔍 بحث في الإيرادات..."
            value={filter}
            onChange={(e) => setFilter(e.target.value)}
            className="w-full max-w-md px-4 py-3 border border-gray-200 rounded-xl focus:outline-none focus:ring-2 focus:ring-green-400 bg-white"
          />
        </div>

        <div className="bg-white rounded-2xl shadow-sm border border-gray-100 overflow-hidden">
          <div className="overflow-x-auto">
            <table className="w-full">
              <thead className="bg-gray-50">
                <tr>
                  <th className="px-6 py-4 text-right text-sm font-semibold text-gray-600">الوصف</th>
                  <th className="px-6 py-4 text-right text-sm font-semibold text-gray-600">المبلغ</th>
                  <th className="px-6 py-4 text-right text-sm font-semibold text-gray-600">التصنيف</th>
                  <th className="px-6 py-4 text-right text-sm font-semibold text-gray-600">العميل</th>
                  <th className="px-6 py-4 text-right text-sm font-semibold text-gray-600">التاريخ</th>
                  <th className="px-6 py-4 text-right text-sm font-semibold text-gray-600">إجراءات</th>
                </tr>
              </thead>
              <tbody>
                {filtered.length === 0 ? (
                  <tr>
                    <td colSpan={6} className="text-center py-12 text-gray-400">
                      لا توجد إيرادات بعد — أضف إيرادك الأول!
                    </td>
                  </tr>
                ) : (
                  filtered.map((item) => (
                    <tr key={item.id} className="border-t border-gray-50 hover:bg-gray-50 transition-colors">
                      <td className="px-6 py-4 font-medium">{item.description}</td>
                      <td className="px-6 py-4 text-green-600 font-bold">{Number(item.amount).toLocaleString()} ر.س</td>
                      <td className="px-6 py-4">
                        <span className="bg-green-50 text-green-700 px-3 py-1 rounded-full text-sm">{item.category}</span>
                      </td>
                      <td className="px-6 py-4 text-gray-600">{item.client_name || "—"}</td>
                      <td className="px-6 py-4 text-gray-500">{item.date}</td>
                      <td className="px-6 py-4">
                        <div className="flex gap-2">
                          <button onClick={() => openEdit(item)} className="text-blue-600 hover:text-blue-800 text-sm">✏️ تعديل</button>
                          <button onClick={() => handleDelete(item.id)} className="text-red-600 hover:text-red-800 text-sm">🗑️ حذف</button>
                        </div>
                      </td>
                    </tr>
                  ))
                )}
              </tbody>
            </table>
          </div>
        </div>
      </main>

      <Modal isOpen={showModal} onClose={() => { setShowModal(false); setEditing(null); }} title={editing ? "تعديل الإيراد" : "إضافة إيراد جديد"}>
        <form onSubmit={handleSubmit} className="space-y-4">
          <div>
            <label className="block text-sm font-medium text-gray-700 mb-1">الوصف *</label>
            <input type="text" required value={form.description} onChange={(e) => setForm({ ...form, description: e.target.value })} className="w-full px-4 py-3 border border-gray-200 rounded-xl focus:outline-none focus:ring-2 focus:ring-green-400" />
          </div>
          <div>
            <label className="block text-sm font-medium text-gray-700 mb-1">المبلغ (ر.س) *</label>
            <input type="number" step="0.01" required value={form.amount} onChange={(e) => setForm({ ...form, amount: e.target.value })} className="w-full px-4 py-3 border border-gray-200 rounded-xl focus:outline-none focus:ring-2 focus:ring-green-400" />
          </div>
          <div>
            <label className="block text-sm font-medium text-gray-700 mb-1">التصنيف</label>
            <select value={form.category} onChange={(e) => setForm({ ...form, category: e.target.value })} className="w-full px-4 py-3 border border-gray-200 rounded-xl focus:outline-none focus:ring-2 focus:ring-green-400">
              {incomeCategories.map((c) => <option key={c} value={c}>{c}</option>)}
            </select>
          </div>
          <div>
            <label className="block text-sm font-medium text-gray-700 mb-1">التاريخ</label>
            <input type="date" value={form.date} onChange={(e) => setForm({ ...form, date: e.target.value })} className="w-full px-4 py-3 border border-gray-200 rounded-xl focus:outline-none focus:ring-2 focus:ring-green-400" />
          </div>
          <div>
            <label className="block text-sm font-medium text-gray-700 mb-1">اسم العميل</label>
            <input type="text" value={form.client_name} onChange={(e) => setForm({ ...form, client_name: e.target.value })} className="w-full px-4 py-3 border border-gray-200 rounded-xl focus:outline-none focus:ring-2 focus:ring-green-400" />
          </div>
          <div>
            <label className="block text-sm font-medium text-gray-700 mb-1">طريقة الدفع</label>
            <select value={form.payment_method} onChange={(e) => setForm({ ...form, payment_method: e.target.value })} className="w-full px-4 py-3 border border-gray-200 rounded-xl focus:outline-none focus:ring-2 focus:ring-green-400">
              {paymentMethods.map((m) => <option key={m} value={m}>{m}</option>)}
            </select>
          </div>
          <div>
            <label className="block text-sm font-medium text-gray-700 mb-1">ملاحظات</label>
            <textarea value={form.notes} onChange={(e) => setForm({ ...form, notes: e.target.value })} rows={3} className="w-full px-4 py-3 border border-gray-200 rounded-xl focus:outline-none focus:ring-2 focus:ring-green-400" />
          </div>
          <div className="flex gap-3 pt-2">
            <button type="submit" className="flex-1 bg-green-600 text-white py-3 rounded-xl font-medium hover:bg-green-700 transition-colors">
              {editing ? "حفظ التعديلات" : "إضافة الإيراد"}
            </button>
            <button type="button" onClick={() => { setShowModal(false); setEditing(null); }} className="px-6 py-3 border border-gray-200 rounded-xl text-gray-600 hover:bg-gray-50 transition-colors">
              إلغاء
            </button>
          </div>
        </form>
      </Modal>
    </div>
  );
}