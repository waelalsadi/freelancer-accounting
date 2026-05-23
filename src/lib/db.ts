import { neon } from '@neondatabase/serverless';

// Check if database URL is configured
const DB_URL = process.env.NEON_DATABASE_URL;
const isPlaceholder = !DB_URL || DB_URL.includes('placeholder');

export interface Income {
  id: number;
  description: string;
  amount: number;
  category: string;
  date: string;
  client_name: string;
  payment_method: string;
  notes: string;
  created_at: string;
}

export interface Expense {
  id: number;
  description: string;
  amount: number;
  category: string;
  date: string;
  vendor: string;
  payment_method: string;
  notes: string;
  created_at: string;
}

export interface Client {
  id: number;
  name: string;
  email: string;
  phone: string;
  company: string;
  notes: string;
  created_at: string;
}

export interface Invoice {
  id: number;
  invoice_number: string;
  client_id: number;
  client_name: string;
  amount: number;
  status: string;
  issue_date: string;
  due_date: string;
  notes: string;
  created_at: string;
}

let dbInitialized = false;

// Demo data for when Neon is not connected
const demoIncomes: Income[] = [
  { id: 1, description: 'تصميم موقع شركة الأفق', amount: 5000, category: 'تصميم', date: '2025-01-15', client_name: 'شركة الأفق', payment_method: 'تحويل بنكي', notes: '', created_at: '2025-01-15T10:00:00Z' },
  { id: 2, description: 'تطوير تطبيق موبايل', amount: 15000, category: 'برمجة', date: '2025-02-01', client_name: 'مؤسسة النور', payment_method: 'PayPal', notes: 'مشروع كامل', created_at: '2025-02-01T10:00:00Z' },
  { id: 3, description: 'كتابة محتوى تسويقي', amount: 2000, category: 'كتابة محتوى', date: '2025-02-10', client_name: 'وكالة الإبداع', payment_method: 'تحويل بنكي', notes: '', created_at: '2025-02-10T10:00:00Z' },
];

const demoExpenses: Expense[] = [
  { id: 1, description: 'اشتراك Figma', amount: 150, category: 'اشتراكات', date: '2025-01-01', vendor: 'Figma', payment_method: 'بطاقة ائتمانية', notes: 'اشتراك سنوي', created_at: '2025-01-01T10:00:00Z' },
  { id: 2, description: 'استضافة الموقع', amount: 200, category: 'برمجيات', date: '2025-01-05', vendor: 'DigitalOcean', payment_method: 'تحويل بنكي', notes: 'خطة أساسية', created_at: '2025-01-05T10:00:00Z' },
  { id: 3, description: 'إعلان إنستغرام', amount: 3000, category: 'تسويق', date: '2025-02-01', vendor: 'ميتا', payment_method: 'بطاقة ائتمانية', notes: 'حملة شهر فبراير', created_at: '2025-02-01T10:00:00Z' },
];

const demoClients: Client[] = [
  { id: 1, name: 'شركة الأفق', email: 'info@alofuq.com', phone: '+966501234567', company: 'الأفق للتسويق', notes: 'عميل دائم', created_at: '2025-01-10T10:00:00Z' },
  { id: 2, name: 'مؤسسة النور', email: 'contact@alnoor.sa', phone: '+966559876543', company: 'مؤسسة النور الرقمية', notes: '', created_at: '2025-01-15T10:00:00Z' },
  { id: 3, name: 'وكالة الإبداع', email: 'hello@ibdaa.com', phone: '+966500111222', company: 'إبداع للإعلام', notes: 'مدفوعات منتظمة', created_at: '2025-02-01T10:00:00Z' },
];

const demoInvoices: Invoice[] = [
  { id: 1, invoice_number: 'INV-0001', client_id: 1, client_name: 'شركة الأفق', amount: 5000, status: 'مدفوعة', issue_date: '2025-01-15', due_date: '2025-02-15', notes: '', created_at: '2025-01-15T10:00:00Z' },
  { id: 2, invoice_number: 'INV-0002', client_id: 2, client_name: 'مؤسسة النور', amount: 15000, status: 'معلقة', issue_date: '2025-02-01', due_date: '2025-03-01', notes: 'دفعة أولى', created_at: '2025-02-01T10:00:00Z' },
  { id: 3, invoice_number: 'INV-0003', client_id: 3, client_name: 'وكالة الإبداع', amount: 2000, status: 'متأخرة', issue_date: '2025-01-20', due_date: '2025-02-20', notes: '', created_at: '2025-01-20T10:00:00Z' },
];

export function isDemoMode(): boolean {
  return isPlaceholder;
}

export async function initDatabase() {
  if (isPlaceholder) return; // Skip in demo mode
  const sql = neon(DB_URL!);
  if (dbInitialized) return;
  
  await sql`
    CREATE TABLE IF NOT EXISTS incomes (
      id SERIAL PRIMARY KEY,
      description TEXT NOT NULL,
      amount DECIMAL(10,2) NOT NULL,
      category TEXT NOT NULL DEFAULT 'أخرى',
      date DATE NOT NULL DEFAULT CURRENT_DATE,
      client_name TEXT DEFAULT '',
      payment_method TEXT DEFAULT 'تحويل بنكي',
      notes TEXT DEFAULT '',
      created_at TIMESTAMP DEFAULT NOW()
    );

    CREATE TABLE IF NOT EXISTS expenses (
      id SERIAL PRIMARY KEY,
      description TEXT NOT NULL,
      amount DECIMAL(10,2) NOT NULL,
      category TEXT NOT NULL DEFAULT 'أخرى',
      date DATE NOT NULL DEFAULT CURRENT_DATE,
      vendor TEXT DEFAULT '',
      payment_method TEXT DEFAULT 'تحويل بنكي',
      notes TEXT DEFAULT '',
      created_at TIMESTAMP DEFAULT NOW()
    );

    CREATE TABLE IF NOT EXISTS clients (
      id SERIAL PRIMARY KEY,
      name TEXT NOT NULL,
      email TEXT DEFAULT '',
      phone TEXT DEFAULT '',
      company TEXT DEFAULT '',
      notes TEXT DEFAULT '',
      created_at TIMESTAMP DEFAULT NOW()
    );

    CREATE TABLE IF NOT EXISTS invoices (
      id SERIAL PRIMARY KEY,
      invoice_number TEXT NOT NULL UNIQUE,
      client_id INTEGER REFERENCES clients(id) ON DELETE SET NULL,
      client_name TEXT DEFAULT '',
      amount DECIMAL(10,2) NOT NULL,
      status TEXT DEFAULT 'معلقة',
      issue_date DATE NOT NULL DEFAULT CURRENT_DATE,
      due_date DATE NOT NULL DEFAULT CURRENT_DATE + INTERVAL '30 days',
      notes TEXT DEFAULT '',
      created_at TIMESTAMP DEFAULT NOW()
    );
  `;
  dbInitialized = true;
}

// Get the SQL client (only call when not in demo mode)
function getSql() {
  return neon(DB_URL!);
}

// ============ INCOMES ============
export async function getIncomes(): Promise<Income[]> {
  if (isPlaceholder) return demoIncomes;
  const sql = getSql();
  return await sql`SELECT * FROM incomes ORDER BY date DESC, created_at DESC` as Income[];
}

export async function createIncome(data: Omit<Income, 'id' | 'created_at'>): Promise<Income> {
  if (isPlaceholder) {
    const newItem = { ...data, id: demoIncomes.length + 1, created_at: new Date().toISOString() } as Income;
    demoIncomes.unshift(newItem);
    return newItem;
  }
  const sql = getSql();
  const result = await sql`
    INSERT INTO incomes (description, amount, category, date, client_name, payment_method, notes)
    VALUES (${data.description}, ${data.amount}, ${data.category || 'أخرى'}, ${data.date}, ${data.client_name || ''}, ${data.payment_method || 'تحويل بنكي'}, ${data.notes || ''})
    RETURNING *
  `;
  return result[0] as Income;
}

export async function updateIncome(data: Income): Promise<Income> {
  if (isPlaceholder) {
    const idx = demoIncomes.findIndex(i => i.id === data.id);
    if (idx >= 0) demoIncomes[idx] = data;
    return data;
  }
  const sql = getSql();
  const result = await sql`
    UPDATE incomes SET
      description = ${data.description}, amount = ${data.amount}, category = ${data.category},
      date = ${data.date}, client_name = ${data.client_name}, payment_method = ${data.payment_method},
      notes = ${data.notes}
    WHERE id = ${data.id}
    RETURNING *
  `;
  return result[0] as Income;
}

export async function deleteIncome(id: number): Promise<void> {
  if (isPlaceholder) {
    const idx = demoIncomes.findIndex(i => i.id === id);
    if (idx >= 0) demoIncomes.splice(idx, 1);
    return;
  }
  const sql = getSql();
  await sql`DELETE FROM incomes WHERE id = ${id}`;
}

// ============ EXPENSES ============
export async function getExpenses(): Promise<Expense[]> {
  if (isPlaceholder) return demoExpenses;
  const sql = getSql();
  return await sql`SELECT * FROM expenses ORDER BY date DESC, created_at DESC` as Expense[];
}

export async function createExpense(data: Omit<Expense, 'id' | 'created_at'>): Promise<Expense> {
  if (isPlaceholder) {
    const newItem = { ...data, id: demoExpenses.length + 1, created_at: new Date().toISOString() } as Expense;
    demoExpenses.unshift(newItem);
    return newItem;
  }
  const sql = getSql();
  const result = await sql`
    INSERT INTO expenses (description, amount, category, date, vendor, payment_method, notes)
    VALUES (${data.description}, ${data.amount}, ${data.category || 'أخرى'}, ${data.date}, ${data.vendor || ''}, ${data.payment_method || 'تحويل بنكي'}, ${data.notes || ''})
    RETURNING *
  `;
  return result[0] as Expense;
}

export async function updateExpense(data: Expense): Promise<Expense> {
  if (isPlaceholder) {
    const idx = demoExpenses.findIndex(i => i.id === data.id);
    if (idx >= 0) demoExpenses[idx] = data;
    return data;
  }
  const sql = getSql();
  const result = await sql`
    UPDATE expenses SET
      description = ${data.description}, amount = ${data.amount}, category = ${data.category},
      date = ${data.date}, vendor = ${data.vendor}, payment_method = ${data.payment_method},
      notes = ${data.notes}
    WHERE id = ${data.id}
    RETURNING *
  `;
  return result[0] as Expense;
}

export async function deleteExpense(id: number): Promise<void> {
  if (isPlaceholder) {
    const idx = demoExpenses.findIndex(i => i.id === id);
    if (idx >= 0) demoExpenses.splice(idx, 1);
    return;
  }
  const sql = getSql();
  await sql`DELETE FROM expenses WHERE id = ${id}`;
}

// ============ CLIENTS ============
export async function getClients(): Promise<Client[]> {
  if (isPlaceholder) return demoClients;
  const sql = getSql();
  return await sql`SELECT * FROM clients ORDER BY created_at DESC` as Client[];
}

export async function createClient(data: Omit<Client, 'id' | 'created_at'>): Promise<Client> {
  if (isPlaceholder) {
    const newItem = { ...data, id: demoClients.length + 1, created_at: new Date().toISOString() } as Client;
    demoClients.unshift(newItem);
    return newItem;
  }
  const sql = getSql();
  const result = await sql`
    INSERT INTO clients (name, email, phone, company, notes)
    VALUES (${data.name}, ${data.email || ''}, ${data.phone || ''}, ${data.company || ''}, ${data.notes || ''})
    RETURNING *
  `;
  return result[0] as Client;
}

export async function updateClient(data: Client): Promise<Client> {
  if (isPlaceholder) {
    const idx = demoClients.findIndex(i => i.id === data.id);
    if (idx >= 0) demoClients[idx] = data;
    return data;
  }
  const sql = getSql();
  const result = await sql`
    UPDATE clients SET
      name = ${data.name}, email = ${data.email}, phone = ${data.phone},
      company = ${data.company}, notes = ${data.notes}
    WHERE id = ${data.id}
    RETURNING *
  `;
  return result[0] as Client;
}

export async function deleteClient(id: number): Promise<void> {
  if (isPlaceholder) {
    const idx = demoClients.findIndex(i => i.id === id);
    if (idx >= 0) demoClients.splice(idx, 1);
    return;
  }
  const sql = getSql();
  await sql`DELETE FROM clients WHERE id = ${id}`;
}

// ============ INVOICES ============
export async function getInvoices(): Promise<Invoice[]> {
  if (isPlaceholder) return demoInvoices;
  const sql = getSql();
  return await sql`
    SELECT i.*, c.name as client_name, c.email as client_email
    FROM invoices i
    LEFT JOIN clients c ON i.client_id = c.id
    ORDER BY i.created_at DESC
  ` as Invoice[];
}

export async function createInvoice(data: Omit<Invoice, 'id' | 'created_at'>): Promise<Invoice> {
  if (isPlaceholder) {
    const newItem = { ...data, id: demoInvoices.length + 1, created_at: new Date().toISOString() } as Invoice;
    demoInvoices.unshift(newItem);
    return newItem;
  }
  const sql = getSql();
  const result = await sql`
    INSERT INTO invoices (invoice_number, client_id, client_name, amount, status, issue_date, due_date, notes)
    VALUES (${data.invoice_number}, ${data.client_id || null}, ${data.client_name || ''}, ${data.amount}, ${data.status || 'معلقة'}, ${data.issue_date}, ${data.due_date}, ${data.notes || ''})
    RETURNING *
  `;
  return result[0] as Invoice;
}

export async function updateInvoice(data: Invoice): Promise<Invoice> {
  if (isPlaceholder) {
    const idx = demoInvoices.findIndex(i => i.id === data.id);
    if (idx >= 0) demoInvoices[idx] = data;
    return data;
  }
  const sql = getSql();
  const result = await sql`
    UPDATE invoices SET
      client_id = ${data.client_id || null}, client_name = ${data.client_name},
      amount = ${data.amount}, status = ${data.status},
      issue_date = ${data.issue_date}, due_date = ${data.due_date}, notes = ${data.notes}
    WHERE id = ${data.id}
    RETURNING *
  `;
  return result[0] as Invoice;
}

export async function deleteInvoice(id: number): Promise<void> {
  if (isPlaceholder) {
    const idx = demoInvoices.findIndex(i => i.id === id);
    if (idx >= 0) demoInvoices.splice(idx, 1);
    return;
  }
  const sql = getSql();
  await sql`DELETE FROM invoices WHERE id = ${id}`;
}