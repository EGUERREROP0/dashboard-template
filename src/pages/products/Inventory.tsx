import { DashboardLayout } from '@/components/layout/DashboardLayout';

const Inventory = () => {
  return (
    <DashboardLayout title="Inventory">
      <div className="space-y-6">
        <h2 className="text-2xl font-semibold text-foreground">Inventory</h2>
        <p className="text-muted-foreground">
          Product inventory management
        </p>
      </div>
    </DashboardLayout>
  );
};

export default Inventory;
