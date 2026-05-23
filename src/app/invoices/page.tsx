"use client";

import { useEffect, useState } from "react";
import Navbar from "@/components/Navbar";
import Modal from "@/components/Modal";

const invoiceStatuses = ["معلقة", "مدفوعة", "متأخرة", "ملغاة"];

export default function InvoicesPage() {
  const [invoices, setInvoices] = useState<any[]>([]);
  const [clients, setClients] = useState<any[]>([]);
  const [loading, setLoading] = useState(true);
  const [showModal, setShowModal] = useState(false);
  const [editing, setEditing] = useState<any>(null);
  const [filter, setFilter] = useState("");
  const [form, setForm] = useState({
    invoice_number: "",
    client_id: "",
    client_name: "",
    amount: "",
    status: "معلقة",
    issue_date: new Date().toISOString().split("T")[0],
    due_date: new Date(Date.now() + 30 * 24 * 60 * 60 * 1000).toISOString().split("T")[0],
    notes: "",
  });

  useEffect(() => {
    Promise.all([fetchInvoices(), fetchClients()]);
  }, []);

  async function fetchInvoices() {
    try {
      const res = await fetch("/api/invoices");
      const data = await res.json();
      setInvoices(Array.isArray(data) ? data : []);
    } catch (err) {
      console.error(err);
    } finally {
      setLoading(false);
    }
  }

  async function fetchClients() {
    try {
      const res = await fetch("/api/clients");
      const data = await res.json();
      setClients(Array.isArray(data) ? data : []);
    } catch (err) {
      console.error(err);
    }
  }

  async function handleSubmit(e: React.FormEvent) {
    e.preventDefault();
    try {
      const payload = {
        ...form,
        client_id: form.client_id ? Number(form.client_id) : null,
        amount: Number(form.amount),
      };
      if (editing) {
        await fetch("/api/invoices", {
          method: "PUT",
          headers: { "Content-Type": "application/json" },
          body: JSON.stringify({ ...payload, id: editing.id }),
        });
      } else {
        await fetch("/api/invoices", {
          method: "POST",
          headers: { "Content-Type": "application/json" },
          body: JSON.stringify(payload),
        });
      }
      setShowModal(false);
      setEditing(null);
      resetForm();
      fetchInvoices();
    } catch (err) {
      console.error(err);
    }
  }

  async function handleDelete(id: number) {
    if (!confirm("هل أنت متأكد من حذف هذه الفاتورة؟")) return;
    await fetch(`/api/invoices?id=${id}`, { method: "DELETE" });
    fetchInvoices();
  }

  function resetForm() {
    const nextNum = `INV-${String(invoices.length + 1).padStart(4, "0")}`;
    setForm({
      invoice_number: nextNum,
      client_id: "",
      client_name: "",
      amount: "",
      status: "معلقة",
      issue_date: new Date().toISOString().split("T")[0],
      due_date: new Date(Date.now() + 30 * 24 * 60 * 60 * 1000).toISOString().split("T")[0],
      notes: "",
    });
  }

  function openEdit(item: any) {
    setEditing(item);
    setForm({
      invoice_number: item.invoice_number,
      client_id: item.client_id ? String(item.client_id) : "",
      client_name: item.client_name || "",
      amount: String(item.amount),
      status: item.status,
      issue_date: item.issue_date,
      due_date: item.due_date,
      notes: item.notes || "",
    });
    setShowModal(true);
  }

  const filtered = invoices.filter(
    (inv) =>
      inv.invoice_number?.includes(filter) ||
      inv.client_name?.includes(filter) ||
      inv.status?.includes(filter)
  );

  const statusColors: Record<string, string> = {
    "معلقة": "bg-yellow-50 text-yellow-700 border-yellow-200",
    "مدفوعة": "bg-green-50 text-green-700 border-green-200",
    "متأخرة": "bg-red-50 text-red-700 border-red-200",
    "ملغاة": "bg-gray-50 text-gray-700 border-gray-200",
  };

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
            <h1 className="text-3xl font-bold text-gray-800">🧾 الفواتير</h1>
            <p className="text-gray-500 mt-1">{invoices.length} فاتورة</p>
          </div>
          <button
            onClick={() => { resetForm(); setEditing(null); setShowModal(true); }}
            className="bg-amber-600 text-white px-6 py-3 rounded-xl font-medium hover:bg-amber-700 transition-colors shadow-md"
          >
            + إنشاء فاتورة
          </button>
        </div>

        {/* Summary Cards */}
        <div className="grid grid-cols-2 md:grid-cols-4 gap-4 mb-6">
          {invoiceStatuses.map((status) => {
            const count = invoices.filter((i) => i.status === status).length;
            const total = invoices.filter((i) => i.status === status).reduce((sum, i) => sum + Number(i.amount), 0);
            return (
              <div key={status} className={`rounded-xl border p-4 ${statusColors[status] || "bg-gray-50"}`}>
                <p className="text-sm font-medium">{status}</p>
                <p className="text-2xl font-bold">{count}</p>
                <p className="text-xs mt-1">{total.toLocaleString()} ر.س</p>
              </div>
            );
          })}
        </div>

        <div className="mb-6">
          <input
            type="text"
            placeholder="🔍 بحث في الفواتير..."
            value={filter}
            onChange={(e) => setFilter(e.target.value)}
            className="w-full max-w-md px-4 py-3 border border-gray-200 rounded-xl focus:outline-none focus:ring-2 focus:ring-amber-400 bg-white"
          />
        </div>

        <div className="bg-white rounded-2xl shadow-sm border border-gray-100 overflow-hidden">
          <div className="overflow-x-auto">
            <table className="w-full">
              <thead className="bg-gray-50">
                <tr>
                  <th className="px-6 py-4 text-right text-sm font-semibold text-gray-600">رقم الفاتورة</th>
                  <th className="px-6 py-4 text-right text-sm font-semibold text-gray-600">العميل</th>
                  <th className="px-6 py-4 text-right text-sm font-semibold text-gray-600">المبلغ</th>
                  <th className="px-6 py-4 text-right text-sm font-semibold text-gray-600">الحالة</th>
                  <th className="px-6 py-4 text-right text-sm font-semibold text-gray-600">تاريخ الإصدار</th>
                  <th className="px-6 py-4 text-right text-sm font-semibold text-gray-600">تاريخ الاستحقاق</th>
                  <th className="px-6 py-4 text-right text-sm font-semibold text-gray-600">إجراءات</th>
                </tr>
              </thead>
              <tbody>
                {filtered.length === 0 ? (
                  <tr>
                    <td colSpan={7} className="text-center py-12 text-gray-400">
                      لا توجد فواتير بعد — أنشئ فاتورتك الأولى!
                    </td>
                  </tr>
                ) : (
                  filtered.map((item) => (
                    <tr key={item.id} className="border-t border-gray-50 hover:bg-gray-50 transition-colors">
                      <td className="px-6 py-4 font-mono font-bold text-gray-800">{item.invoice_number}</td>
                      <td className="px-6 py-4">{item.client_name || "—"}</td>
                      <td className="px-6 py-4 font-bold text-gray-800">{Number(item.amount).toLocaleString()} ر.س</td>
                      <td className="px-6 py-4">
                        <span className={`px-3 py-1 rounded-full text-sm border ${statusColors[item.status] || "bg-gray-50 text-gray-600"}`}>
                          {item.status}
                        </span>
                      </td>
                      <td className="px-6 py-4 text-gray-500">{item.issue_date}</td>
                      <td className="px-6 py-4 text-gray-500">{item.due_date}</td>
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

      <Modal isOpen={showModal} onClose={() => { setShowModal(false); setEditing(null); }} title={editing ? "تعديل الفاتورة" : "إنشاء فاتورة جديدة"}>
        <form onSubmit={handleSubmit} className="space-y-4">
          <div>
            <label className="block text-sm font-medium text-gray-700 mb-1">رقم الفاتورة *</label>
            <input type="text" required value={form.invoice_number} onChange={(e) => setForm({ ...form, invoice_number: e.target.value })} className="w-full px-4 py-3 border border-gray-200 rounded-xl focus:outline-none focus:ring-2 focus:ring-amber-400 font-mono" dir="ltr" />
          </div>
          <div>
            <label className="block text-sm font-medium text-gray-700 mb-1">العميل</label>
            <select value={form.client_id} onChange={(e) => {
              const client = clients.find((c) => c.id === Number(e.target.value));
              setForm({ ...form, client_id: e.target.value, client_name: client?.name || "" });
            }} className="w-full px-4 py-3 border border-gray-200 rounded-xl focus:outline-none focus:ring-2 focus:ring-amber-400">
              <option value="">— اختر عميل —</option>
              {clients.map((c) => <option key={c.id} value={c.id}>{c.name}{c.company ? ` (${c.company})` : ""}</option>)}
            </select>
          </div>
          <div>
            <label className="block text-sm font-medium text-gray-700 mb-1">اسم العميل (يدوي)</label>
            <input type="text" value={form.client_name} onChange={(e) => setForm({ ...form, client_name: e.target.value })} className="w-full px-4 py-3 border border-gray-200 rounded-xl focus:outline-none focus:ring-2 focus:ring-amber-400" />
          </div>
          <div>
            <label className="block text-sm font-medium text-gray-700 mb-1">المبلغ (ر.س) *</label>
            <input type="number" step="0.01" required value={form.amount} onChange={(e) => setForm({ ...form, amount: e.target.value })} className="w-full px-4 py-3 border border-gray-200 rounded-xl focus:outline-none focus:ring-2 focus:ring-amber-400" />
          </div>
          <div>
            <label className="block text-sm font-medium text-gray-700 mb-1">الحالة</label>
            <select value={form.status} onChange={(e) => setForm({ ...form, status: e.target.value })} className="w-full px-4 py-3 border border-gray-200 rounded-xl focus:outline-none focus:ring-2 focus:ring-amber-400">
              {invoiceStatuses.map((s) => <option key={s} value={s}>{s}</option>)}
            </select>
          </div>
          <div className="grid grid-cols-2 gap-4">
            <div>
              <label className="block text-sm font-medium text-gray-700 mb-1">تاريخ الإصدار</label>
              <input type="date" value={form.issue_date} onChange={(e) => setForm({ ...form, issue_date: e.target.value })} className="w-full px-4 py-3 border border-gray-200 rounded-xl focus:outline-none focus:ring-2 focus:ring-amber-400" />
            </div>
            <div>
              <label className="block text-sm font-medium text-gray-700 mb-1">تاريخ الاستحقاق</label>
              <input type="date" value={form.due_date} onChange={(e) => setForm({ ...form, due_date: e.target.value })} className="w-full px-4 py-3 border border-gray-200 rounded-xl focus:outline-none focus:ring-2 focus:ring-amber-400" />
            </div>
          </div>
          <div>
            <label className="block text-sm font-medium text-gray-700 mb-1">ملاحظات</label>
            <textarea value={form.notes} onChange={(e) => setForm({ ...form, notes: e.target.value })} rows={3} className="w-full px-4 py-3 border border-gray-200 rounded-xl focus:outline-none focus:ring-2 focus:ring-amber-400" />
          </div>
          <div className="flex gap-3 pt-2">
            <button type="submit" className="flex-1 bg-amber-600 text-white py-3 rounded-xl font-medium hover:bg-amber-700 transition-colors">
              {editing ? "حفظ التعديلات" : "إنشاء الفاتورة"}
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