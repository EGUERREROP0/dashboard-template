import { ReactNode } from 'react';
import { Sidebar } from './Sidebar';
import { Header } from './Header';
import { useSidebarContext } from '@/contexts/SidebarContext';
import { cn } from '@/lib/utils';

interface DashboardLayoutProps {
  children: ReactNode;
  title?: string;
}

export const DashboardLayout = ({ children, title }: DashboardLayoutProps) => {
  const { isCollapsed, isMobile } = useSidebarContext();

  return (
    <div className="min-h-screen bg-background">
      <Sidebar />
      <Header title={title} />
      <main
        className={cn(
          'pt-header min-h-screen transition-all duration-300',
          isMobile 
            ? 'pl-0' 
            : isCollapsed 
              ? 'pl-sidebar-collapsed' 
              : 'pl-sidebar'
        )}
      >
        <div className="p-6">
          {children}
        </div>
      </main>
    </div>
  );
};
