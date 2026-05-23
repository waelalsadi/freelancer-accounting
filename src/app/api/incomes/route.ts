import { NextResponse } from 'next/server';
import { getIncomes, createIncome, updateIncome, deleteIncome, isDemoMode } from '@/lib/db';

export async function GET() {
  try {
    if (!isDemoMode()) {
      const { initDatabase } = await import('@/lib/db');
      await initDatabase();
    }
    const incomes = await getIncomes();
    return NextResponse.json(incomes);
  } catch (error) {
    console.error('Fetch incomes error:', error);
    return NextResponse.json({ error: 'فشل في جلب الإيرادات' }, { status: 500 });
  }
}

export async function POST(request: Request) {
  try {
    if (!isDemoMode()) {
      const { initDatabase } = await import('@/lib/db');
      await initDatabase();
    }
    const body = await request.json();
    const result = await createIncome(body);
    return NextResponse.json(result, { status: 201 });
  } catch (error) {
    console.error('Create income error:', error);
    return NextResponse.json({ error: 'فشل في إضافة الإيراد' }, { status: 500 });
  }
}

export async function PUT(request: Request) {
  try {
    const body = await request.json();
    const result = await updateIncome(body);
    return NextResponse.json(result);
  } catch (error) {
    console.error('Update income error:', error);
    return NextResponse.json({ error: 'فشل في تحديث الإيراد' }, { status: 500 });
  }
}

export async function DELETE(request: Request) {
  try {
    const { searchParams } = new URL(request.url);
    const id = searchParams.get('id');
    if (!id) return NextResponse.json({ error: 'معرف الإيراد مطلوب' }, { status: 400 });
    await deleteIncome(Number(id));
    return NextResponse.json({ success: true });
  } catch (error) {
    console.error('Delete income error:', error);
    return NextResponse.json({ error: 'فشل في حذف الإيراد' }, { status: 500 });
  }
}