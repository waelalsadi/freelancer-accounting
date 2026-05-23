import { NextResponse } from 'next/server';
import { isDemoMode } from '@/lib/db';

export async function GET() {
  const mode = isDemoMode();
  return NextResponse.json({ 
    success: true, 
    mode: mode ? 'demo' : 'live',
    message: mode 
      ? 'يعمل التطبيق في وضع العرض التجريبي — اربط قاعدة بيانات Neon للعمل بالوضع الحقيقي' 
      : 'قاعدة البيانات جاهزة'
  });
}