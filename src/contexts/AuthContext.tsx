// import React, { createContext, useContext, useState, useEffect, ReactNode } from 'react';

// export interface User {
//   id: string;
//   name: string;
//   email: string;
//   role: string;
//   avatar?: string;
// }

// export type Permission = string;

// interface AuthContextType {
//   user: User | null;
//   permissions: Permission[];
//   isLoading: boolean;
//   isAuthenticated: boolean;
//   login: (email: string, password: string) => Promise<boolean>;
//   logout: () => void;
//   hasPermission: (permission: Permission) => boolean;
//   hasAnyPermission: (permissions: Permission[]) => boolean;
// }

// const AuthContext = createContext<AuthContextType | undefined>(undefined);

// // Hardcoded mock user and permissions
// const MOCK_USER: User = {
//   id: '1',
//   name: 'John Doe',
//   email: 'john.doe@company.com',
//   role: 'Admin',
//   avatar: 'https://images.unsplash.com/photo-1472099645785-5658abf4ff4e?w=100&h=100&fit=crop&crop=face',
// };

// const MOCK_PERMISSIONS: Permission[] = [
//   'crm.leads.read',
//   'crm.leads.create',
//   'crm.opportunities.read',
//   'crm.customers.read',
//   'sales.orders.read',
//   'sales.invoices.read',
//   'sales.payments.read',
//   'products.inventory.read',
//   'products.categories.read',
//   'reports.read',
//   'settings.read',
// ];

// const AUTH_STORAGE_KEY = 'erp_auth';

// interface StoredAuth {
//   user: User;
//   permissions: Permission[];
// }

// export const AuthProvider = ({ children }: { children: ReactNode }) => {
//   const [user, setUser] = useState<User | null>(null);
//   const [permissions, setPermissions] = useState<Permission[]>([]);
//   const [isLoading, setIsLoading] = useState(true);

//   // Simulate GET /auth/me - Check if user exists in localStorage
//   useEffect(() => {
//     const checkAuth = async () => {
//       // Simulate network delay
//       await new Promise(resolve => setTimeout(resolve, 500));
      
//       try {
//         const stored = localStorage.getItem(AUTH_STORAGE_KEY);
//         if (stored) {
//           const { user: storedUser, permissions: storedPermissions }: StoredAuth = JSON.parse(stored);
//           setUser(storedUser);
//           setPermissions(storedPermissions);
//         }
//       } catch (error) {
//         console.error('Failed to restore auth state:', error);
//         localStorage.removeItem(AUTH_STORAGE_KEY);
//       } finally {
//         setIsLoading(false);
//       }
//     };

//     checkAuth();
//   }, []);

//   // Simulate POST /auth/login
//   const login = async (email: string, password: string): Promise<boolean> => {
//     // Simulate network delay
//     await new Promise(resolve => setTimeout(resolve, 800));
    
//     // Always succeeds (mock behavior)
//     const authData: StoredAuth = {
//       user: { ...MOCK_USER, email },
//       permissions: MOCK_PERMISSIONS,
//     };
    
//     localStorage.setItem(AUTH_STORAGE_KEY, JSON.stringify(authData));
//     setUser(authData.user);
//     setPermissions(authData.permissions);
    
//     return true;
//   };

//   const logout = () => {
//     localStorage.removeItem(AUTH_STORAGE_KEY);
//     setUser(null);
//     setPermissions([]);
//   };

//   const hasPermission = (permission: Permission): boolean => {
//     return permissions.includes(permission);
//   };

//   const hasAnyPermission = (requiredPermissions: Permission[]): boolean => {
//     return requiredPermissions.some(p => permissions.includes(p));
//   };

//   return (
//     <AuthContext.Provider
//       value={{
//         user,
//         permissions,
//         isLoading,
//         isAuthenticated: !!user,
//         login,
//         logout,
//         hasPermission,
//         hasAnyPermission,
//       }}
//     >
//       {children}
//     </AuthContext.Provider>
//   );
// };

// export const useAuth = () => {
//   const context = useContext(AuthContext);
//   if (!context) {
//     throw new Error('useAuth must be used within an AuthProvider');
//   }
//   return context;
// };




import React, { createContext, useContext, useState, useEffect, ReactNode } from 'react';

export interface User {
  id: string;
  name: string;
  email: string;
  role: string;
  avatar?: string;
}

export type Permission = string;

interface AuthContextType {
  user: User | null;
  permissions: Permission[];
  isLoading: boolean;
  isAuthenticated: boolean;
  login: (email: string, password: string) => Promise<boolean>;
  logout: () => void;
  hasPermission: (permission: Permission) => boolean;
  hasAnyPermission: (permissions: Permission[]) => boolean;
}

const AuthContext = createContext<AuthContextType | undefined>(undefined);

// Mock users database with different permission sets
const MOCK_USERS = [
  {
    user: {
      id: '1',
      name: 'John Doe',
      email: 'admin@company.com',
      role: 'Admin',
      avatar: 'https://images.unsplash.com/photo-1472099645785-5658abf4ff4e?w=100&h=100&fit=crop&crop=face',
    },
    password: 'admin123',
    permissions: [
      'crm.leads.read',
      'crm.leads.create',
      'crm.leads.edit',
      'crm.leads.delete',
      'crm.opportunities.read',
      'crm.opportunities.create',
      'crm.customers.read',
      'crm.customers.create',
      'sales.orders.read',
      'sales.orders.create',
      'sales.invoices.read',
      'sales.invoices.create',
      'sales.payments.read',
      'products.inventory.read',
      'products.inventory.edit',
      'products.categories.read',
      'reports.read',
      'settings.read',
      'settings.edit',
    ],
  },
  {
    user: {
      id: '2',
      name: 'María García',
      email: 'maria@company.com',
      role: 'CRM Viewer',
      avatar: 'https://images.unsplash.com/photo-1494790108377-be9c29b29330?w=100&h=100&fit=crop&crop=face',
    },
    password: 'maria123',
    permissions: [
      // 'crm.leads.read',
      'crm.opportunities.read',
      'crm.customers.read',
    ],
  },
];

const AUTH_STORAGE_KEY = 'erp_auth';

interface StoredAuth {
  user: User;
  permissions: Permission[];
}

export const AuthProvider = ({ children }: { children: ReactNode }) => {
  const [user, setUser] = useState<User | null>(null);
  const [permissions, setPermissions] = useState<Permission[]>([]);
  const [isLoading, setIsLoading] = useState(true);

  // Simulate GET /auth/me - Check if user exists in localStorage
  useEffect(() => {
    const checkAuth = async () => {
      // Simulate network delay
      await new Promise(resolve => setTimeout(resolve, 1500));
      
      try {
        const stored = localStorage.getItem(AUTH_STORAGE_KEY);
        if (stored) {
          const { user: storedUser, permissions: storedPermissions }: StoredAuth = JSON.parse(stored);
          setUser(storedUser);
          setPermissions(storedPermissions);
        }
      } catch (error) {
        console.error('Failed to restore auth state:', error);
        localStorage.removeItem(AUTH_STORAGE_KEY);
      } finally {
        setIsLoading(false);
      }
    };

    checkAuth();
  }, []);

  // Simulate POST /auth/login
  const login = async (email: string, password: string): Promise<boolean> => {
    // Simulate network delay
    await new Promise(resolve => setTimeout(resolve, 800));
    
    // Find user by email and password
    const foundUser = MOCK_USERS.find(
      u => u.user.email === email && u.password === password
    );
    
    if (!foundUser) {
      // If no exact match, allow any login (backwards compatibility)
      const defaultUser = MOCK_USERS[0];
      const authData: StoredAuth = {
        user: { ...defaultUser.user, email },
        permissions: defaultUser.permissions,
      };
      
      localStorage.setItem(AUTH_STORAGE_KEY, JSON.stringify(authData));
      setUser(authData.user);
      setPermissions(authData.permissions);
      return true;
    }
    
    // Valid user found
    const authData: StoredAuth = {
      user: foundUser.user,
      permissions: foundUser.permissions,
    };
    
    localStorage.setItem(AUTH_STORAGE_KEY, JSON.stringify(authData));
    setUser(authData.user);
    setPermissions(authData.permissions);
    
    return true;
  };

  const logout = () => {
    localStorage.removeItem(AUTH_STORAGE_KEY);
    setUser(null);
    setPermissions([]);
  };

  const hasPermission = (permission: Permission): boolean => {
    return permissions.includes(permission);
  };

  const hasAnyPermission = (requiredPermissions: Permission[]): boolean => {
    return requiredPermissions.some(p => permissions.includes(p));
  };

  return (
    <AuthContext.Provider
      value={{
        user,
        permissions,
        isLoading,
        isAuthenticated: !!user,
        login,
        logout,
        hasPermission,
        hasAnyPermission,
      }}
    >
      {children}
    </AuthContext.Provider>
  );
};


export const useAuth = () => {
  const context = useContext(AuthContext);
  if (!context) {
    throw new Error('useAuth must be used within an AuthProvider');
  }
  return context;
};
