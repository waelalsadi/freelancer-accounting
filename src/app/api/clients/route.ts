import { NextResponse } from 'next/server';
import { getClients, createClient, updateClient, deleteClient, isDemoMode } from '@/lib/db';

export async function GET() {
  try {
    if (!isDemoMode()) {
      const { initDatabase } = await import('@/lib/db');
      await initDatabase();
    }
    const clients = await getClients();
    return NextResponse.json(clients);
  } catch (error) {
    console.error('Fetch clients error:', error);
    return NextResponse.json({ error: 'فشل في جلب العملاء' }, { status: 500 });
  }
}

export async function POST(request: Request) {
  try {
    if (!isDemoMode()) {
      const { initDatabase } = await import('@/lib/db');
      await initDatabase();
    }
    const body = await request.json();
    const result = await createClient(body);
    return NextResponse.json(result, { status: 201 });
  } catch (error) {
    console.error('Create client error:', error);
    return NextResponse.json({ error: 'فشل في إضافة العميل' }, { status: 500 });
  }
}

export async function PUT(request: Request) {
  try {
    const body = await request.json();
    const result = await updateClient(body);
    return NextResponse.json(result);
  } catch (error) {
    console.error('Update client error:', error);
    return NextResponse.json({ error: 'فشل في تحديث العميل' }, { status: 500 });
  }
}

export async function DELETE(request: Request) {
  try {
    const { searchParams } = new URL(request.url);
    const id = searchParams.get('id');
    if (!id) return NextResponse.json({ error: 'معرف العميل مطلوب' }, { status: 400 });
    await deleteClient(Number(id));
    return NextResponse.json({ success: true });
  } catch (error) {
    console.error('Delete client error:', error);
    return NextResponse.json({ error: 'فشل في حذف العميل' }, { status: 500 });
  }
}