import { useState, useEffect } from 'react';
import { useLocation, Link } from 'react-router-dom';
import { ChevronDown, X } from 'lucide-react';
import { useSidebarContext } from '@/contexts/SidebarContext';
import { useAuth } from '@/contexts/AuthContext';
import { cn } from '@/lib/utils';
import {
  Tooltip,
  TooltipContent,
  TooltipTrigger,
} from '@/components/ui/tooltip';
import { menuItems, MenuItem } from '@/config/menuConfig';
import { filterMenuByPermissions, isDescendantActive, findExpandedItemsForPath } from '@/utils/menuUtils';

const SidebarItem = ({
  item,
  isCollapsed,
  expandedItems,
  toggleExpanded,
  currentPath,
  level = 0,
}: {
  item: MenuItem;
  isCollapsed: boolean;
  expandedItems: string[];
  toggleExpanded: (id: string) => void;
  currentPath: string;
  level?: number;
}) => {
  const hasChildren = item.children && item.children.length > 0;
  const isExpanded = expandedItems.includes(item.id);
  const isActive = item.path === currentPath;
  const isChildActive = isDescendantActive(item.children, currentPath);

  const Icon = item.icon;

  const content = (
    <div
      className={cn(
        'sidebar-item group',
        (isActive || isChildActive) && 'sidebar-item-active'
      )}
      onClick={() => hasChildren && toggleExpanded(item.id)}
    >
      <Icon className="sidebar-item-icon" />
      {!isCollapsed && (
        <>
          <span className="flex-1 text-sm font-medium">{item.label}</span>
          {hasChildren && (
            <ChevronDown
              className={cn(
                'h-4 w-4 transition-transform duration-200',
                isExpanded && 'rotate-180'
              )}
            />
          )}
        </>
      )}
    </div>
  );

  // Collapsed mode with no children - show tooltip
  if (isCollapsed && !hasChildren) {
    return (
      <Tooltip delayDuration={0}>
        <TooltipTrigger asChild>
          <Link to={item.path || '#'}>{content}</Link>
        </TooltipTrigger>
        <TooltipContent side="right" className="font-medium">
          {item.label}
        </TooltipContent>
      </Tooltip>
    );
  }

  // Collapsed mode with children - show flyout menu
  if (isCollapsed && hasChildren) {
    const renderFlyoutItem = (child: MenuItem): React.ReactNode => {
      if (child.children && child.children.length > 0) {
        return (
          <div key={child.id}>
            <div className="px-3 py-1.5 text-xs font-semibold text-muted-foreground mt-2">
              {child.label}
            </div>
            {child.children.map(subChild => renderFlyoutItem(subChild))}
          </div>
        );
      }
      return (
        <Link
          key={child.id}
          to={child.path || '#'}
          className={cn(
            'flex items-center gap-2 px-3 py-2 text-sm hover:bg-accent transition-colors',
            currentPath === child.path && 'bg-accent text-accent-foreground font-medium'
          )}
        >
          <child.icon className="h-4 w-4" />
          {child.label}
        </Link>
      );
    };

    return (
      <Tooltip delayDuration={0}>
        <TooltipTrigger asChild>
          {content}
        </TooltipTrigger>
        <TooltipContent side="right" className="p-0">
          <div className="py-2 min-w-[160px]">
            <div className="px-3 py-1.5 text-xs font-semibold text-muted-foreground">
              {item.label}
            </div>
            {item.children?.map(child => renderFlyoutItem(child))}
          </div>
        </TooltipContent>
      </Tooltip>
    );
  }

  // Expanded mode
  return (
    <div>
      {item.path ? <Link to={item.path}>{content}</Link> : content}
      {hasChildren && isExpanded && !isCollapsed && (
        <div className="ml-4 mt-1 space-y-1 border-l border-sidebar-border pl-3">
          {item.children?.map(child => (
            <SidebarItem
              key={child.id}
              item={child}
              isCollapsed={isCollapsed}
              expandedItems={expandedItems}
              toggleExpanded={toggleExpanded}
              currentPath={currentPath}
              level={level + 1}
            />
          ))}
        </div>
      )}
    </div>
  );
};

export const Sidebar = () => {
  const { isCollapsed, isMobile, isMobileMenuOpen, closeMobileMenu } = useSidebarContext();
  const { hasPermission } = useAuth();
  const location = useLocation();

  // Filter menu items based on permissions
  const filteredMenuItems = filterMenuByPermissions(menuItems, hasPermission);

  // Initialize expanded items based on current route
  const [expandedItems, setExpandedItems] = useState<string[]>(() => {
    return findExpandedItemsForPath(filteredMenuItems, location.pathname);
  });

  const toggleExpanded = (id: string) => {
    setExpandedItems(prev =>
      prev.includes(id) ? prev.filter(item => item !== id) : [...prev, id]
    );
  };

  // Mobile backdrop
  const handleBackdropClick = () => {
    closeMobileMenu();
  };

  // Close sidebar when navigating on mobile
  useEffect(() => {
    if (isMobile) {
      closeMobileMenu();
    }
  // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [location.pathname]);

  // Prevent body scroll when mobile sidebar is open and close on scroll
  useEffect(() => {
    if (isMobile && isMobileMenuOpen) {
      document.body.style.overflow = 'hidden';
      document.documentElement.style.overflow = 'hidden';

      // Close sidebar on scroll attempt to prevent blocking
      const handleScroll = () => {
        closeMobileMenu();
      };

      // Use capture phase to catch events early
      document.addEventListener('wheel', handleScroll, { passive: true, capture: true });
      document.addEventListener('touchmove', handleScroll, { passive: true, capture: true });

      return () => {
        document.removeEventListener('wheel', handleScroll, true);
        document.removeEventListener('touchmove', handleScroll, true);
        document.body.style.overflow = '';
        document.documentElement.style.overflow = '';
      };
    } else {
      document.body.style.overflow = '';
      document.documentElement.style.overflow = '';
    }
  }, [isMobile, isMobileMenuOpen, closeMobileMenu]);

  // In mobile mode, only show when isMobileMenuOpen is true
  if (isMobile && !isMobileMenuOpen) {
    return null;
  }

  return (
    <>
      {/* Mobile backdrop */}
      {isMobile && isMobileMenuOpen && (
        <div
          className="fixed inset-0 bg-black/50 backdrop-blur-sm z-40"
          onClick={handleBackdropClick}
          style={{ touchAction: 'none', pointerEvents: 'auto' }}
        />
      )}
      
      <aside
        className={cn(
          'fixed top-0 h-screen bg-sidebar transition-transform duration-300 ease-in-out z-50 flex flex-col border-r border-sidebar-border',
          isMobile
            ? 'left-0 w-[280px]'
            : isCollapsed
              ? 'w-sidebar-collapsed'
              : 'w-sidebar',
          isMobile && 'transform -translate-x-full pointer-events-none',
          isMobile && isMobileMenuOpen && 'transform translate-x-0 pointer-events-auto'
        )}
      >
        {/* Mobile close button */}
        {isMobile && (
          <button
            onClick={closeMobileMenu}
            className="absolute top-4 right-4 p-1.5 rounded-lg hover:bg-sidebar-accent text-sidebar-foreground/60 hover:text-sidebar-foreground transition-colors z-10"
          >
            <X className="h-5 w-5" />
          </button>
        )}

        {/* Logo */}
        <div className={cn(
          'h-header flex items-center border-b border-sidebar-border px-4',
          isMobileMenuOpen || !isCollapsed ? 'gap-3' : 'justify-center'
        )}>
          <div className="h-8 w-8 rounded-lg bg-sidebar-primary flex items-center justify-center flex-shrink-0">
            <span className="text-sidebar-primary-foreground font-bold text-sm">E</span>
          </div>
          {(!isCollapsed || isMobileMenuOpen) && (
            <span className="text-lg font-semibold text-sidebar-accent-foreground">
              ERP System
            </span>
          )}
        </div>

        {/* Navigation */}
        <nav className="flex-1 overflow-y-auto custom-scrollbar p-3 space-y-1">
          {filteredMenuItems.map(item => (
            <SidebarItem
              key={item.id}
              item={item}
              isCollapsed={isMobileMenuOpen ? false : isCollapsed}
              expandedItems={expandedItems}
              toggleExpanded={toggleExpanded}
              currentPath={location.pathname}
            />
          ))}
        </nav>

        {/* Footer */}
        {(!isCollapsed || isMobileMenuOpen) && (
          <div className="p-4 border-t border-sidebar-border">
            <p className="text-xs text-sidebar-muted text-center">
              © 2024 ERP System
            </p>
          </div>
        )}
      </aside>
    </>
  );
};
