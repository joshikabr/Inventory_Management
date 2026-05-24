'use client';

import { useEffect, useState } from 'react';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { Badge } from '@/components/ui/badge';
import { X } from 'lucide-react';

interface Reservation {
  id: string;
  status: 'pending' | 'confirmed' | 'released';
  quantity: number;
  expires_at: string;
  confirmed_at: string | null;
  released_at: string | null;
  created_at: string;
  product: {
    id: string;
    name: string;
    sku: string;
  };
  warehouse: {
    id: string;
    name: string;
    location: string;
  };
}

interface ReservationDetailProps {
  reservationId: string;
  onClose: () => void;
  onUpdate: () => void;
}

export default function ReservationDetail({ reservationId, onClose, onUpdate }: ReservationDetailProps) {
  const [reservation, setReservation] = useState<Reservation | null>(null);
  const [loading, setLoading] = useState(true);
  const [actionLoading, setActionLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [timeRemaining, setTimeRemaining] = useState('');

  useEffect(() => {
    fetchReservation();
    const interval = setInterval(() => {
      if (reservation) {
        updateTimeRemaining(reservation.expires_at);
      }
    }, 1000);
    return () => clearInterval(interval);
  }, [reservationId, reservation?.expires_at]);

  const fetchReservation = async () => {
    try {
      const response = await fetch(`/api/reservations/${reservationId}`);
      if (!response.ok) throw new Error('Failed to fetch reservation');
      const data = await response.json();
      setReservation(data);
      updateTimeRemaining(data.expires_at);
      setError(null);
    } catch (err) {
      setError(err instanceof Error ? err.message : 'An error occurred');
    } finally {
      setLoading(false);
    }
  };

  const updateTimeRemaining = (expiresAt: string) => {
    const now = new Date();
    const expires = new Date(expiresAt);
    const diff = expires.getTime() - now.getTime();

    if (diff < 0) {
      setTimeRemaining('Expired');
      return;
    }

    const hours = Math.floor(diff / (1000 * 60 * 60));
    const minutes = Math.floor((diff / (1000 * 60)) % 60);
    const seconds = Math.floor((diff / 1000) % 60);

    if (hours > 0) {
      setTimeRemaining(`${hours}h ${minutes}m ${seconds}s`);
    } else if (minutes > 0) {
      setTimeRemaining(`${minutes}m ${seconds}s`);
    } else {
      setTimeRemaining(`${seconds}s`);
    }
  };

  const handleAction = async (action: 'confirm' | 'release') => {
    setActionLoading(true);
    try {
      const response = await fetch(`/api/reservations/${reservationId}`, {
        method: 'PUT',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ action })
      });

      if (!response.ok) throw new Error('Failed to update reservation');
      
      await fetchReservation();
      onUpdate();
    } catch (err) {
      setError(err instanceof Error ? err.message : 'An error occurred');
    } finally {
      setActionLoading(false);
    }
  };

  if (loading) {
    return (
      <Card className="fixed inset-4 md:inset-auto md:right-4 md:top-20 md:w-96 z-50 shadow-xl">
        <CardHeader>
          <div className="flex justify-between items-center">
            <CardTitle>Loading...</CardTitle>
            <button onClick={onClose} className="text-slate-500 hover:text-slate-700">
              <X size={20} />
            </button>
          </div>
        </CardHeader>
      </Card>
    );
  }

  if (!reservation) {
    return (
      <Card className="fixed inset-4 md:inset-auto md:right-4 md:top-20 md:w-96 z-50 shadow-xl">
        <CardHeader>
          <div className="flex justify-between items-center">
            <CardTitle>Error</CardTitle>
            <button onClick={onClose} className="text-slate-500 hover:text-slate-700">
              <X size={20} />
            </button>
          </div>
        </CardHeader>
        <CardContent>
          <p className="text-red-600">{error || 'Reservation not found'}</p>
        </CardContent>
      </Card>
    );
  }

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

  const formatDate = (dateString: string | null) => {
    if (!dateString) return '—';
    return new Date(dateString).toLocaleString();
  };

  return (
    <Card className="fixed inset-4 md:inset-auto md:right-4 md:top-20 md:w-96 z-50 shadow-xl max-h-[90vh] overflow-y-auto">
      <CardHeader>
        <div className="flex justify-between items-center">
          <div>
            <CardTitle>Reservation Details</CardTitle>
            <CardDescription>Manage this reservation</CardDescription>
          </div>
          <button onClick={onClose} className="text-slate-500 hover:text-slate-700">
            <X size={20} />
          </button>
        </div>
      </CardHeader>
      <CardContent className="space-y-6">
        {error && (
          <div className="p-3 bg-red-100 text-red-800 rounded text-sm">
            {error}
          </div>
        )}

        <div className="space-y-4">
          <div>
            <label className="text-sm font-medium text-slate-700">Product</label>
            <p className="mt-1 text-base font-medium">{reservation.product.name}</p>
            <p className="text-sm text-slate-600">SKU: {reservation.product.sku}</p>
          </div>

          <div>
            <label className="text-sm font-medium text-slate-700">Warehouse</label>
            <p className="mt-1 text-base font-medium">{reservation.warehouse.name}</p>
            <p className="text-sm text-slate-600">{reservation.warehouse.location}</p>
          </div>

          <div className="grid grid-cols-2 gap-4">
            <div>
              <label className="text-sm font-medium text-slate-700">Quantity</label>
              <p className="mt-1 text-2xl font-bold text-slate-900">{reservation.quantity}</p>
            </div>
            <div>
              <label className="text-sm font-medium text-slate-700">Status</label>
              <Badge className={`mt-1 ${getStatusColor(reservation.status)}`}>
                {reservation.status.charAt(0).toUpperCase() + reservation.status.slice(1)}
              </Badge>
            </div>
          </div>

          {reservation.status === 'pending' && (
            <div>
              <label className="text-sm font-medium text-slate-700">Time Remaining</label>
              <p className="mt-1 text-lg font-semibold text-orange-600">{timeRemaining}</p>
            </div>
          )}

          <div className="border-t pt-4 space-y-2 text-sm">
            <div className="flex justify-between">
              <span className="text-slate-600">Created</span>
              <span className="font-medium">{formatDate(reservation.created_at)}</span>
            </div>
            {reservation.confirmed_at && (
              <div className="flex justify-between">
                <span className="text-slate-600">Confirmed</span>
                <span className="font-medium">{formatDate(reservation.confirmed_at)}</span>
              </div>
            )}
            {reservation.released_at && (
              <div className="flex justify-between">
                <span className="text-slate-600">Released</span>
                <span className="font-medium">{formatDate(reservation.released_at)}</span>
              </div>
            )}
            {reservation.status === 'pending' && (
              <div className="flex justify-between">
                <span className="text-slate-600">Expires</span>
                <span className="font-medium">{formatDate(reservation.expires_at)}</span>
              </div>
            )}
          </div>
        </div>

        {reservation.status === 'pending' && (
          <div className="space-y-2 pt-4 border-t">
            <Button
              onClick={() => handleAction('confirm')}
              disabled={actionLoading}
              className="w-full bg-green-600 hover:bg-green-700"
            >
              Confirm Reservation
            </Button>
            <Button
              onClick={() => handleAction('release')}
              disabled={actionLoading}
              variant="outline"
              className="w-full"
            >
              Release Reservation
            </Button>
          </div>
        )}
      </CardContent>
    </Card>
  );
}
