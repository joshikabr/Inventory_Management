'use client';

import { useEffect, useState } from 'react';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from '@/components/ui/select';

interface Product {
  id: string;
  name: string;
  sku: string;
}

interface Warehouse {
  id: string;
  name: string;
  location: string;
}

interface ReservationFormProps {
  onReservationCreated: () => void;
}

export default function ReservationForm({ onReservationCreated }: ReservationFormProps) {
  const [products, setProducts] = useState<Product[]>([]);
  const [warehouses, setWarehouses] = useState<Warehouse[]>([]);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [success, setSuccess] = useState<string | null>(null);

  const [formData, setFormData] = useState({
    product_id: '',
    warehouse_id: '',
    quantity: '1',
    duration_minutes: '30'
  });

  useEffect(() => {
    const fetchData = async () => {
      try {
        const [productsRes, warehousesRes] = await Promise.all([
          fetch('/api/products'),
          fetch('/api/warehouses')
        ]);
        
        if (!productsRes.ok || !warehousesRes.ok) {
          throw new Error('Failed to load form data');
        }
        
        const [products, warehouses] = await Promise.all([
          productsRes.json(),
          warehousesRes.json()
        ]);
        
        setProducts(products || []);
        setWarehouses(warehouses || []);
      } catch (err) {
        setError(err instanceof Error ? err.message : 'Failed to load form data');
      }
    };
    
    fetchData();
  }, []);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setLoading(true);
    setError(null);
    setSuccess(null);

    try {
      const response = await fetch('/api/reservations', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          product_id: formData.product_id,
          warehouse_id: formData.warehouse_id,
          quantity: parseInt(formData.quantity),
          duration_minutes: parseInt(formData.duration_minutes)
        })
      });

      if (!response.ok) {
        const data = await response.json();
        throw new Error(data.error || 'Failed to create reservation');
      }

      setSuccess('Reservation created successfully!');
      setFormData({
        product_id: '',
        warehouse_id: '',
        quantity: '1',
        duration_minutes: '30'
      });
      onReservationCreated();
    } catch (err) {
      setError(err instanceof Error ? err.message : 'An error occurred');
    } finally {
      setLoading(false);
    }
  };

  return (
    <Card>
      <CardHeader>
        <CardTitle>Create Reservation</CardTitle>
        <CardDescription>Reserve product inventory</CardDescription>
      </CardHeader>
      <CardContent>
        <form onSubmit={handleSubmit} className="space-y-4">
          {error && (
            <div className="p-3 bg-red-100 text-red-800 rounded text-sm">
              {error}
            </div>
          )}
          {success && (
            <div className="p-3 bg-green-100 text-green-800 rounded text-sm">
              {success}
            </div>
          )}

          <div>
            <Label htmlFor="product">Product</Label>
            <Select value={formData.product_id} onValueChange={(value) => 
              setFormData(prev => ({ ...prev, product_id: value }))
            }>
              <SelectTrigger id="product">
                <SelectValue placeholder="Select a product" />
              </SelectTrigger>
              <SelectContent>
                {products.map(p => (
                  <SelectItem key={p.id} value={p.id}>
                    {p.name} ({p.sku})
                  </SelectItem>
                ))}
              </SelectContent>
            </Select>
          </div>

          <div>
            <Label htmlFor="warehouse">Warehouse</Label>
            <Select value={formData.warehouse_id} onValueChange={(value) =>
              setFormData(prev => ({ ...prev, warehouse_id: value }))
            }>
              <SelectTrigger id="warehouse">
                <SelectValue placeholder="Select a warehouse" />
              </SelectTrigger>
              <SelectContent>
                {warehouses.map(w => (
                  <SelectItem key={w.id} value={w.id}>
                    {w.name} - {w.location}
                  </SelectItem>
                ))}
              </SelectContent>
            </Select>
          </div>

          <div>
            <Label htmlFor="quantity">Quantity</Label>
            <Input
              id="quantity"
              type="number"
              min="1"
              value={formData.quantity}
              onChange={(e) => setFormData(prev => ({ ...prev, quantity: e.target.value }))}
            />
          </div>

          <div>
            <Label htmlFor="duration">Duration (minutes)</Label>
            <Select value={formData.duration_minutes} onValueChange={(value) =>
              setFormData(prev => ({ ...prev, duration_minutes: value }))
            }>
              <SelectTrigger id="duration">
                <SelectValue />
              </SelectTrigger>
              <SelectContent>
                <SelectItem value="15">15 minutes</SelectItem>
                <SelectItem value="30">30 minutes</SelectItem>
                <SelectItem value="60">1 hour</SelectItem>
                <SelectItem value="240">4 hours</SelectItem>
                <SelectItem value="1440">24 hours</SelectItem>
              </SelectContent>
            </Select>
          </div>

          <Button type="submit" className="w-full" disabled={loading}>
            {loading ? 'Creating...' : 'Create Reservation'}
          </Button>
        </form>
      </CardContent>
    </Card>
  );
}
