import { DashboardLayout } from '@/components/layout/DashboardLayout';
import { 
  TrendingUp, 
  Users, 
  ShoppingCart, 
  DollarSign,
  ArrowUpRight,
  ArrowDownRight,
} from 'lucide-react';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';

const stats = [
  {
    title: 'Total Revenue',
    value: '$45,231.89',
    change: '+20.1%',
    trend: 'up',
    icon: DollarSign,
  },
  {
    title: 'Active Customers',
    value: '2,350',
    change: '+180',
    trend: 'up',
    icon: Users,
  },
  {
    title: 'Orders',
    value: '12,234',
    change: '+19%',
    trend: 'up',
    icon: ShoppingCart,
  },
  {
    title: 'Growth Rate',
    value: '12.5%',
    change: '-2.4%',
    trend: 'down',
    icon: TrendingUp,
  },
];

const Index = () => {
  return (
    <DashboardLayout title="Dashboard">
      <div className="space-y-6">
        {/* Welcome section */}
        <div>
          <h2 className="text-2xl font-bold text-foreground">Welcome back, John!</h2>
          <p className="text-muted-foreground mt-1">
            Here's what's happening with your business today.
          </p>
        </div>

        {/* Stats grid */}
        <div className="grid gap-4 md:grid-cols-2 lg:grid-cols-4">
          {stats.map((stat) => (
            <Card key={stat.title} className="card-hover">
              <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
                <CardTitle className="text-sm font-medium text-muted-foreground">
                  {stat.title}
                </CardTitle>
                <div className="h-9 w-9 rounded-lg bg-primary/10 flex items-center justify-center">
                  <stat.icon className="h-5 w-5 text-primary" />
                </div>
              </CardHeader>
              <CardContent>
                <div className="text-2xl font-bold text-foreground">{stat.value}</div>
                <div className="flex items-center gap-1 mt-1">
                  {stat.trend === 'up' ? (
                    <ArrowUpRight className="h-4 w-4 text-badge-success" />
                  ) : (
                    <ArrowDownRight className="h-4 w-4 text-badge-danger" />
                  )}
                  <span
                    className={
                      stat.trend === 'up' ? 'text-badge-success text-sm' : 'text-badge-danger text-sm'
                    }
                  >
                    {stat.change}
                  </span>
                  <span className="text-muted-foreground text-sm">from last month</span>
                </div>
              </CardContent>
            </Card>
          ))}
        </div>

        {/* Placeholder content area */}
        <Card>
          <CardHeader>
            <CardTitle>Main Content Area</CardTitle>
          </CardHeader>
          <CardContent>
            <div className="h-[400px] rounded-lg border-2 border-dashed border-border flex items-center justify-center">
              <p className="text-muted-foreground text-center">
                This is the main content area.<br />
                Ready to integrate with your ERP system.
              </p>
            </div>
          </CardContent>
        </Card>
      </div>
    </DashboardLayout>
  );
};

export default Index;
