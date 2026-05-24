'use client';

import { useEffect, useState } from 'react';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card';
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from '@/components/ui/table';
import { Button } from '@/components/ui/button';
import { Badge } from '@/components/ui/badge';
import ReservationDetail from './reservation-detail';

interface Reservation {
  id: string;
  status: 'pending' | 'confirmed' | 'released';
  quantity: number;
  expires_at: string;
  confirmed_at: string | null;
  released_at: string | null;
  created_at: string;
  product: {
    name: string;
    sku: string;
  };
  warehouse: {
    name: string;
    location: string;
  };
}

export default function ReservationsList() {
  const [reservations, setReservations] = useState<Reservation[]>([]);
  const [loading, setLoading] = useState(true);
  const [selectedId, setSelectedId] = useState<string | null>(null);
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    fetchReservations();
    const interval = setInterval(fetchReservations, 5000);
    return () => clearInterval(interval);
  }, []);

  const fetchReservations = async () => {
    try {
      const response = await fetch('/api/reservations');
      if (!response.ok) throw new Error('Failed to fetch reservations');
      const data = await response.json();
      setReservations(data);
      setError(null);
    } catch (err) {
      setError(err instanceof Error ? err.message : 'An error occurred');
    } finally {
      setLoading(false);
    }
  };

  const getStatusColor = (status: string) => {
    switch (status) {
      case 'pending':
        return 'bg-yellow-100 text-yellow-800';
      case 'confirmed':
        return 'bg-green-100 text-green-800';
      case 'released':
        return 'bg-slate-100 text-slate-800';
      default:
        return 'bg-slate-100 text-slate-800';
    }
  };

  const formatDate = (dateString: string) => {
    return new Date(dateString).toLocaleString();
  };

  const getTimeRemaining = (expiresAt: string) => {
    const now = new Date();
    const expires = new Date(expiresAt);
    const diff = expires.getTime() - now.getTime();

    if (diff < 0) return 'Expired';
    
    const minutes = Math.floor((diff / 1000) / 60);
    const seconds = Math.floor((diff / 1000) % 60);

    if (minutes > 60) {
      const hours = Math.floor(minutes / 60);
      return `${hours}h ${minutes % 60}m`;
    }

    return `${minutes}m ${seconds}s`;
  };

  if (loading) {
    return <div className="text-center py-8">Loading reservations...</div>;
  }

  return (
    <div className="space-y-6">
      {selectedId && (
        <ReservationDetail
          reservationId={selectedId}
          onClose={() => setSelectedId(null)}
          onUpdate={fetchReservations}
        />
      )}

      <Card>
        <CardHeader>
          <CardTitle>Reservation History</CardTitle>
          <CardDescription>All reservations with current status</CardDescription>
        </CardHeader>
        <CardContent>
          {error && (
            <div className="mb-4 p-3 bg-red-100 text-red-800 rounded text-sm">
              {error}
            </div>
          )}
          <div className="overflow-x-auto">
            <Table>
              <TableHeader>
                <TableRow>
                  <TableHead>Product</TableHead>
                  <TableHead>Warehouse</TableHead>
                  <TableHead className="text-right">Qty</TableHead>
                  <TableHead>Status</TableHead>
                  <TableHead>Expires In</TableHead>
                  <TableHead>Created</TableHead>
                  <TableHead className="text-right">Actions</TableHead>
                </TableRow>
              </TableHeader>
              <TableBody>
                {reservations.length === 0 ? (
                  <TableRow>
                    <TableCell colSpan={7} className="text-center py-8 text-slate-500">
                      No reservations found
                    </TableCell>
                  </TableRow>
                ) : (
                  reservations.map((res) => (
                    <TableRow key={res.id}>
                      <TableCell>
                        <div>
                          <div className="font-medium">{res.product.name}</div>
                          <div className="text-sm text-slate-600">{res.product.sku}</div>
                        </div>
                      </TableCell>
                      <TableCell>
                        <div>
                          <div className="font-medium">{res.warehouse.name}</div>
                          <div className="text-sm text-slate-600">{res.warehouse.location}</div>
                        </div>
                      </TableCell>
                      <TableCell className="text-right font-medium">{res.quantity}</TableCell>
                      <TableCell>
                        <Badge className={`${getStatusColor(res.status)}`}>
                          {res.status.charAt(0).toUpperCase() + res.status.slice(1)}
                        </Badge>
                      </TableCell>
                      <TableCell className="text-sm">
                        {res.status === 'pending' ? getTimeRemaining(res.expires_at) : '—'}
                      </TableCell>
                      <TableCell className="text-sm text-slate-600">
                        {formatDate(res.created_at)}
                      </TableCell>
                      <TableCell className="text-right">
                        <Button
                          variant="ghost"
                          size="sm"
                          onClick={() => setSelectedId(res.id)}
                        >
                          View
                        </Button>
                      </TableCell>
                    </TableRow>
                  ))
                )}
              </TableBody>
            </Table>
          </div>
        </CardContent>
      </Card>
    </div>
  );
}
