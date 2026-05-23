import { NextResponse } from 'next/server';
import { getExpenses, createExpense, updateExpense, deleteExpense, isDemoMode } from '@/lib/db';

export async function GET() {
  try {
    if (!isDemoMode()) {
      const { initDatabase } = await import('@/lib/db');
      await initDatabase();
    }
    const expenses = await getExpenses();
    return NextResponse.json(expenses);
  } catch (error) {
    console.error('Fetch expenses error:', error);
    return NextResponse.json({ error: 'فشل في جلب المصروفات' }, { status: 500 });
  }
}

export async function POST(request: Request) {
  try {
    if (!isDemoMode()) {
      const { initDatabase } = await import('@/lib/db');
      await initDatabase();
    }
    const body = await request.json();
    const result = await createExpense(body);
    return NextResponse.json(result, { status: 201 });
  } catch (error) {
    console.error('Create expense error:', error);
    return NextResponse.json({ error: 'فشل في إضافة المصروف' }, { status: 500 });
  }
}

export async function PUT(request: Request) {
  try {
    const body = await request.json();
    const result = await updateExpense(body);
    return NextResponse.json(result);
  } catch (error) {
    console.error('Update expense error:', error);
    return NextResponse.json({ error: 'فشل في تحديث المصروف' }, { status: 500 });
  }
}

export async function DELETE(request: Request) {
  try {
    const { searchParams } = new URL(request.url);
    const id = searchParams.get('id');
    if (!id) return NextResponse.json({ error: 'معرف المصروف مطلوب' }, { status: 400 });
    await deleteExpense(Number(id));
    return NextResponse.json({ success: true });
  } catch (error) {
    console.error('Delete expense error:', error);
    return NextResponse.json({ error: 'فشل في حذف المصروف' }, { status: 500 });
  }
}