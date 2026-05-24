import { NextResponse } from 'next/server';

const SUPABASE_URL = process.env.NEXT_PUBLIC_SUPABASE_URL;
const SUPABASE_KEY = process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY;

async function supabaseCall(endpoint: string, method: string = 'GET', body?: unknown) {
  const headers: Record<string, string> = {
    'Content-Type': 'application/json',
    apikey: SUPABASE_KEY!,
    Authorization: `Bearer ${SUPABASE_KEY}`,
  };

  if (method === 'POST') {
    headers['Prefer'] = 'return=representation';
  }

  const response = await fetch(`${SUPABASE_URL}/rest/v1/${endpoint}`, {
    method,
    headers,
    body: body ? JSON.stringify(body) : undefined,
  });

  if (!response.ok) {
    const error = await response.text();
    throw new Error(error);
  }

  const text = await response.text();
  return text ? JSON.parse(text) : null;
}

export async function GET() {
  try {
    const data = await supabaseCall('reservations?select=*,product:products(*),warehouse:warehouses(*)&order=created_at.desc');
    return NextResponse.json(data);
  } catch (err) {
    return NextResponse.json(
      { error: err instanceof Error ? err.message : 'An error occurred' },
      { status: 500 }
    );
  }
}

export async function POST(request: Request) {
  try {
    const { product_id, warehouse_id, quantity, duration_minutes } = await request.json();
    
    if (!product_id || !warehouse_id || !quantity) {
      return NextResponse.json({ error: 'Missing required fields' }, { status: 400 });
    }

    const expiresAt = new Date(Date.now() + duration_minutes * 60 * 1000);

    let inventories;
    try {
      inventories = await supabaseCall(`inventory?product_id=eq.${product_id}&warehouse_id=eq.${warehouse_id}`);
    } catch (err) {
      return NextResponse.json({ error: 'Product not found in warehouse' }, { status: 404 });
    }

    if (!inventories || inventories.length === 0) {
      return NextResponse.json({ error: 'Product not found in warehouse' }, { status: 404 });
    }

    const inv = inventories[0];
    let reservations = [];
    try {
      reservations = await supabaseCall(`reservations?product_id=eq.${product_id}&warehouse_id=eq.${warehouse_id}&status=eq.pending`);
    } catch (err) {
      reservations = [];
    }
    
    const reservedQty = Array.isArray(reservations) ? reservations.reduce((sum: number, r: any) => sum + r.quantity, 0) : 0;

    if (inv.quantity_available - reservedQty < quantity) {
      return NextResponse.json({ error: 'Not enough inventory available' }, { status: 409 });
    }

    const data = await supabaseCall('reservations', 'POST', [
      {
        product_id,
        warehouse_id,
        quantity,
        status: 'pending',
        expires_at: expiresAt.toISOString()
      }
    ]);

    return NextResponse.json(data[0], { status: 201 });
  } catch (err) {
    return NextResponse.json(
      { error: err instanceof Error ? err.message : 'An error occurred' },
      { status: 500 }
    );
  }
}
