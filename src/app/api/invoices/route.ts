import { NextResponse } from 'next/server';
import { getInvoices, createInvoice, updateInvoice, deleteInvoice, isDemoMode } from '@/lib/db';

export async function GET() {
  try {
    if (!isDemoMode()) {
      const { initDatabase } = await import('@/lib/db');
      await initDatabase();
    }
    const invoices = await getInvoices();
    return NextResponse.json(invoices);
  } catch (error) {
    console.error('Fetch invoices error:', error);
    return NextResponse.json({ error: 'فشل في جلب الفواتير' }, { status: 500 });
  }
}

export async function POST(request: Request) {
  try {
    if (!isDemoMode()) {
      const { initDatabase } = await import('@/lib/db');
      await initDatabase();
    }
    const body = await request.json();
    const result = await createInvoice(body);
    return NextResponse.json(result, { status: 201 });
  } catch (error) {
    console.error('Create invoice error:', error);
    return NextResponse.json({ error: 'فشل في إضافة الفاتورة' }, { status: 500 });
  }
}

export async function PUT(request: Request) {
  try {
    const body = await request.json();
    const result = await updateInvoice(body);
    return NextResponse.json(result);
  } catch (error) {
    console.error('Update invoice error:', error);
    return NextResponse.json({ error: 'فشل في تحديث الفاتورة' }, { status: 500 });
  }
}

export async function DELETE(request: Request) {
  try {
    const { searchParams } = new URL(request.url);
    const id = searchParams.get('id');
    if (!id) return NextResponse.json({ error: 'معرف الفاتورة مطلوب' }, { status: 400 });
    await deleteInvoice(Number(id));
    return NextResponse.json({ success: true });
  } catch (error) {
    console.error('Delete invoice error:', error);
    return NextResponse.json({ error: 'فشل في حذف الفاتورة' }, { status: 500 });
  }
}