import { MenuItem } from '@/config/menuConfig';
import { Permission } from '@/contexts/AuthContext';

/**
 * Filter menu items based on user permissions
 * - Items without permission are always visible
 * - Items with permission are only visible if user has that permission
 * - Parent items are visible if at least one child is visible
 */
export const filterMenuByPermissions = (
  items: MenuItem[],
  hasPermission: (permission: Permission) => boolean
): MenuItem[] => {
  return items
    .map(item => {
      // If item has children, filter them recursively
      if (item.children && item.children.length > 0) {
        const filteredChildren = filterMenuByPermissions(item.children, hasPermission);
        
        // If no children are visible, hide the parent
        if (filteredChildren.length === 0) {
          return null;
        }
        
        return { ...item, children: filteredChildren };
      }
      
      // If item has a permission requirement, check it
      if (item.permission && !hasPermission(item.permission)) {
        return null;
      }
      
      return item;
    })
    .filter((item): item is MenuItem => item !== null);
};

/**
 * Check if any descendant of the given items is active
 */
export const isDescendantActive = (items: MenuItem[] | undefined, currentPath: string): boolean => {
  if (!items) return false;
  for (const item of items) {
    if (item.path === currentPath) return true;
    if (isDescendantActive(item.children, currentPath)) return true;
  }
  return false;
};

/**
 * Find which menu items should be expanded based on current path
 */
export const findExpandedItemsForPath = (items: MenuItem[], path: string, parentIds: string[] = []): string[] => {
  for (const item of items) {
    if (item.path === path) {
      return parentIds;
    }
    if (item.children) {
      const found = findExpandedItemsForPath(item.children, path, [...parentIds, item.id]);
      if (found.length > 0) {
        return found;
      }
    }
  }
  return [];
};
