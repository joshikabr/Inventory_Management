import { Metadata } from 'next';
import InventoryDashboard from '@/components/inventory-dashboard';
import { Tabs, TabsContent, TabsList, TabsTrigger } from '@/components/ui/tabs';
import ReservationsList from '@/components/reservations-list';

export const metadata: Metadata = {
  title: 'Inventory Reservation System',
  description: 'Manage product inventory and reservations across warehouses'
};

export default function Home() {
  return (
    <main className="min-h-screen bg-gradient-to-br from-slate-50 to-slate-100 p-6">
      <div className="max-w-6xl mx-auto">
        <div className="mb-8">
          <h1 className="text-4xl font-bold text-slate-900 mb-2">Inventory Reservation</h1>
          <p className="text-slate-600">Manage product availability and reservations in real-time</p>
        </div>

        <Tabs defaultValue="inventory" className="w-full">
          <TabsList className="grid w-full grid-cols-2">
            <TabsTrigger value="inventory">Inventory & Reservations</TabsTrigger>
            <TabsTrigger value="reservations">Reservation History</TabsTrigger>
          </TabsList>

          <TabsContent value="inventory" className="mt-6">
            <InventoryDashboard />
          </TabsContent>

          <TabsContent value="reservations" className="mt-6">
            <ReservationsList />
          </TabsContent>
        </Tabs>
      </div>
    </main>
  );
}
