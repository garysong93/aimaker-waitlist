import { NextRequest, NextResponse } from 'next/server';
import pool from '@/lib/db';

export async function POST(request: NextRequest) {
  try {
    const { email } = await request.json();

    // 验证邮箱格式
    const emailRegex = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
    if (!email || !emailRegex.test(email)) {
      return NextResponse.json(
        { error: '请输入有效的邮箱地址' },
        { status: 400 }
      );
    }

    // 检查邮箱是否已存在
    const checkResult = await pool.query(
      'SELECT id FROM waitlist WHERE email = $1',
      [email.toLowerCase().trim()]
    );

    if (checkResult.rows.length > 0) {
      return NextResponse.json(
        { error: '该邮箱已加入等待列表' },
        { status: 409 }
      );
    }

    // 插入新邮箱
    const result = await pool.query(
      'INSERT INTO waitlist (email, created_at) VALUES ($1, NOW()) RETURNING id',
      [email.toLowerCase().trim()]
    );

    return NextResponse.json(
      { 
        success: true, 
        message: '成功加入等待列表！',
        id: result.rows[0].id 
      },
      { status: 201 }
    );
  } catch (error) {
    console.error('Database error:', error);
    const errorMessage = error instanceof Error ? error.message : 'Unknown error';
    
    // 开发环境显示详细错误，生产环境只显示通用错误
    const isDevelopment = process.env.NODE_ENV === 'development';
    
    return NextResponse.json(
      { 
        error: isDevelopment 
          ? `数据库连接错误: ${errorMessage}` 
          : '服务器错误，请稍后重试',
        details: isDevelopment ? errorMessage : undefined
      },
      { status: 500 }
    );
  }
}
