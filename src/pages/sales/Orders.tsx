import { DashboardLayout } from '@/components/layout/DashboardLayout';

const Orders = () => {
  return (
    <DashboardLayout title="Orders">
      <div className="space-y-6">
        <h2 className="text-2xl font-semibold text-foreground">Orders</h2>
        <p className="text-muted-foreground">
          Sales order management
        </p>
      </div>
    </DashboardLayout>
  );
};

export default Orders;
