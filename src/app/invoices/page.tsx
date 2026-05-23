"use client";

import { useEffect, useState } from "react";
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

  const getStatusStyle = (status: string) => {
    switch (status) {
      case "مدفوعة": return "status-paid";
      case "معلقة": return "status-pending";
      case "متأخرة": return "status-overdue";
      case "ملغاة": return "status-cancelled";
      default: return "status-pending";
    }
  };

  const getStatusIcon = (status: string) => {
    switch (status) {
      case "مدفوعة": return <svg width="12" height="12" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="3" strokeLinecap="round" strokeLinejoin="round"><polyline points="20 6 9 17 4 12"/></svg>;
      case "معلقة": return <svg width="12" height="12" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="3" strokeLinecap="round" strokeLinejoin="round"><circle cx="12" cy="12" r="10"/><polyline points="12 6 12 12 16 14"/></svg>;
      case "متأخرة": return <svg width="12" height="12" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="3" strokeLinecap="round" strokeLinejoin="round"><path d="M10.29 3.86L1.82 18a2 2 0 0 0 1.71 3h16.94a2 2 0 0 0 1.71-3L13.71 3.86a2 2 0 0 0-3.42 0z"/><line x1="12" y1="9" x2="12" y2="13"/><line x1="12" y1="17" x2="12.01" y2="17"/></svg>;
      default: return <svg width="12" height="12" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="3" strokeLinecap="round" strokeLinejoin="round"><circle cx="12" cy="12" r="10"/><line x1="15" y1="9" x2="9" y2="15"/><line x1="9" y1="9" x2="15" y2="15"/></svg>;
    }
  };

  // Summary cards data
  const paidCount = invoices.filter(i => i.status === "مدفوعة").length;
  const paidTotal = invoices.filter(i => i.status === "مدفوعة").reduce((s, i) => s + Number(i.amount), 0);
  const pendingCount = invoices.filter(i => i.status === "معلقة").length;
  const pendingTotal = invoices.filter(i => i.status === "معلقة").reduce((s, i) => s + Number(i.amount), 0);
  const overdueCount = invoices.filter(i => i.status === "متأخرة").length;
  const overdueTotal = invoices.filter(i => i.status === "متأخرة").reduce((s, i) => s + Number(i.amount), 0);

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
            <h1 className="text-xl font-bold text-gray-900">الفواتير</h1>
            <p className="text-sm text-gray-400 mt-0.5">{invoices.length} فاتورة</p>
          </div>
          <button
            onClick={() => { resetForm(); setEditing(null); setShowModal(true); }}
            className="fab-btn"
          >
            <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.5" strokeLinecap="round" strokeLinejoin="round"><line x1="12" y1="5" x2="12" y2="19"/><line x1="5" y1="12" x2="19" y2="12"/></svg>
            إنشاء فاتورة
          </button>
        </div>
      </div>

      <div className="p-8">
        {/* Summary Cards */}
        <div className="grid grid-cols-1 md:grid-cols-3 gap-5 mb-6">
          <div className="bg-white rounded-2xl shadow-sm p-5" style={{ borderRight: '4px solid #22c55e' }}>
            <div className="flex items-center justify-between">
              <div>
                <p className="text-sm text-gray-500">فواتير مدفوعة</p>
                <p className="text-2xl font-bold text-green-600 mt-1">{paidCount}</p>
                <p className="text-xs text-gray-400 mt-0.5">{paidTotal.toLocaleString()} ر.س</p>
              </div>
              <div className="w-10 h-10 rounded-xl flex items-center justify-center bg-green-50 text-green-600">
                <svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"><polyline points="20 6 9 17 4 12"/></svg>
              </div>
            </div>
          </div>
          <div className="bg-white rounded-2xl shadow-sm p-5" style={{ borderRight: '4px solid #f59e0b' }}>
            <div className="flex items-center justify-between">
              <div>
                <p className="text-sm text-gray-500">فواتير معلقة</p>
                <p className="text-2xl font-bold text-amber-600 mt-1">{pendingCount}</p>
                <p className="text-xs text-gray-400 mt-0.5">{pendingTotal.toLocaleString()} ر.س</p>
              </div>
              <div className="w-10 h-10 rounded-xl flex items-center justify-center bg-amber-50 text-amber-600">
                <svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"><circle cx="12" cy="12" r="10"/><polyline points="12 6 12 12 16 14"/></svg>
              </div>
            </div>
          </div>
          <div className="bg-white rounded-2xl shadow-sm p-5" style={{ borderRight: '4px solid #ef4444' }}>
            <div className="flex items-center justify-between">
              <div>
                <p className="text-sm text-gray-500">فواتير متأخرة</p>
                <p className="text-2xl font-bold text-red-500 mt-1">{overdueCount}</p>
                <p className="text-xs text-gray-400 mt-0.5">{overdueTotal.toLocaleString()} ر.س</p>
              </div>
              <div className="w-10 h-10 rounded-xl flex items-center justify-center bg-red-50 text-red-500">
                <svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"><path d="M10.29 3.86L1.82 18a2 2 0 0 0 1.71 3h16.94a2 2 0 0 0 1.71-3L13.71 3.86a2 2 0 0 0-3.42 0z"/><line x1="12" y1="9" x2="12" y2="13"/><line x1="12" y1="17" x2="12.01" y2="17"/></svg>
              </div>
            </div>
          </div>
        </div>

        {/* Search */}
        <div className="mb-6">
          <div className="relative max-w-sm">
            <svg className="absolute right-3 top-1/2 -translate-y-1/2 text-gray-400" width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"><circle cx="11" cy="11" r="8"/><line x1="21" y1="21" x2="16.65" y2="16.65"/></svg>
            <input
              type="text"
              placeholder="بحث في الفواتير..."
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
                  <th className="px-5 py-3.5 text-right text-xs font-semibold text-gray-500 uppercase tracking-wide">رقم الفاتورة</th>
                  <th className="px-5 py-3.5 text-right text-xs font-semibold text-gray-500 uppercase tracking-wide">العميل</th>
                  <th className="px-5 py-3.5 text-right text-xs font-semibold text-gray-500 uppercase tracking-wide">المبلغ</th>
                  <th className="px-5 py-3.5 text-right text-xs font-semibold text-gray-500 uppercase tracking-wide">الحالة</th>
                  <th className="px-5 py-3.5 text-right text-xs font-semibold text-gray-500 uppercase tracking-wide">تاريخ الإصدار</th>
                  <th className="px-5 py-3.5 text-right text-xs font-semibold text-gray-500 uppercase tracking-wide">تاريخ الاستحقاق</th>
                  <th className="px-5 py-3.5 text-right text-xs font-semibold text-gray-500 uppercase tracking-wide">إجراءات</th>
                </tr>
              </thead>
              <tbody>
                {filtered.length === 0 ? (
                  <tr>
                    <td colSpan={7} className="text-center py-16">
                      <div className="flex flex-col items-center">
                        <div className="w-14 h-14 rounded-full bg-amber-50 flex items-center justify-center mb-3">
                          <svg width="24" height="24" viewBox="0 0 24 24" fill="none" stroke="#f59e0b" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"><path d="M14 2H6a2 2 0 0 0-2 2v16a2 2 0 0 0 2 2h12a2 2 0 0 0 2-2V8z"/><polyline points="14 2 14 8 20 8"/></svg>
                        </div>
                        <p className="text-gray-400 text-sm">لا توجد فواتير بعد</p>
                        <p className="text-gray-300 text-xs mt-1">أنشئ فاتورتك الأولى من الزر أعلاه</p>
                      </div>
                    </td>
                  </tr>
                ) : (
                  filtered.map((item) => (
                    <tr key={item.id} className="border-b border-gray-50 table-row-hover transition-colors">
                      <td className="px-5 py-3.5">
                        <span className="font-mono font-bold text-sm" style={{ color: '#175dfb' }}>{item.invoice_number}</span>
                      </td>
                      <td className="px-5 py-3.5 text-sm text-gray-700">{item.client_name || "—"}</td>
                      <td className="px-5 py-3.5">
                        <span className="text-sm font-bold text-gray-900">{Number(item.amount).toLocaleString()} ر.س</span>
                      </td>
                      <td className="px-5 py-3.5">
                        <span className={`status-badge ${getStatusStyle(item.status)}`}>
                          <span className="ml-1">{getStatusIcon(item.status)}</span>
                          {item.status}
                        </span>
                      </td>
                      <td className="px-5 py-3.5 text-sm text-gray-400">{item.issue_date}</td>
                      <td className="px-5 py-3.5 text-sm text-gray-400">{item.due_date}</td>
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
      <Modal isOpen={showModal} onClose={() => { setShowModal(false); setEditing(null); }} title={editing ? "تعديل الفاتورة" : "إنشاء فاتورة جديدة"}>
        <form onSubmit={handleSubmit} className="space-y-4">
          <div>
            <label className="block text-sm font-medium text-gray-700 mb-1.5">رقم الفاتورة *</label>
            <input type="text" required value={form.invoice_number} onChange={(e) => setForm({ ...form, invoice_number: e.target.value })} className="w-full px-4 py-2.5 border border-gray-200 rounded-xl text-sm focus:outline-none font-mono" dir="ltr" />
          </div>
          <div>
            <label className="block text-sm font-medium text-gray-700 mb-1.5">العميل</label>
            <select value={form.client_id} onChange={(e) => {
              const client = clients.find((c) => c.id === Number(e.target.value));
              setForm({ ...form, client_id: e.target.value, client_name: client?.name || "" });
            }} className="w-full px-4 py-2.5 border border-gray-200 rounded-xl text-sm focus:outline-none bg-white">
              <option value="">— اختر عميل —</option>
              {clients.map((c) => <option key={c.id} value={c.id}>{c.name}{c.company ? ` (${c.company})` : ""}</option>)}
            </select>
          </div>
          <div>
            <label className="block text-sm font-medium text-gray-700 mb-1.5">اسم العميل (يدوي)</label>
            <input type="text" value={form.client_name} onChange={(e) => setForm({ ...form, client_name: e.target.value })} className="w-full px-4 py-2.5 border border-gray-200 rounded-xl text-sm focus:outline-none" />
          </div>
          <div className="grid grid-cols-2 gap-4">
            <div>
              <label className="block text-sm font-medium text-gray-700 mb-1.5">المبلغ (ر.س) *</label>
              <input type="number" step="0.01" required value={form.amount} onChange={(e) => setForm({ ...form, amount: e.target.value })} className="w-full px-4 py-2.5 border border-gray-200 rounded-xl text-sm focus:outline-none" />
            </div>
            <div>
              <label className="block text-sm font-medium text-gray-700 mb-1.5">الحالة</label>
              <select value={form.status} onChange={(e) => setForm({ ...form, status: e.target.value })} className="w-full px-4 py-2.5 border border-gray-200 rounded-xl text-sm focus:outline-none bg-white">
                {invoiceStatuses.map((s) => <option key={s} value={s}>{s}</option>)}
              </select>
            </div>
          </div>
          <div className="grid grid-cols-2 gap-4">
            <div>
              <label className="block text-sm font-medium text-gray-700 mb-1.5">تاريخ الإصدار</label>
              <input type="date" value={form.issue_date} onChange={(e) => setForm({ ...form, issue_date: e.target.value })} className="w-full px-4 py-2.5 border border-gray-200 rounded-xl text-sm focus:outline-none" />
            </div>
            <div>
              <label className="block text-sm font-medium text-gray-700 mb-1.5">تاريخ الاستحقاق</label>
              <input type="date" value={form.due_date} onChange={(e) => setForm({ ...form, due_date: e.target.value })} className="w-full px-4 py-2.5 border border-gray-200 rounded-xl text-sm focus:outline-none" />
            </div>
          </div>
          <div>
            <label className="block text-sm font-medium text-gray-700 mb-1.5">ملاحظات</label>
            <textarea value={form.notes} onChange={(e) => setForm({ ...form, notes: e.target.value })} rows={3} className="w-full px-4 py-2.5 border border-gray-200 rounded-xl text-sm focus:outline-none resize-none" />
          </div>
          <div className="flex gap-3 pt-2">
            <button type="submit" className="flex-1 text-white py-2.5 rounded-xl font-medium text-sm transition-colors" style={{ background: '#175dfb' }}>
              {editing ? "حفظ التعديلات" : "إنشاء الفاتورة"}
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