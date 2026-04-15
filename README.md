# Sistema de Autenticación, Permisos y Navegación - Documentación Técnica

## 📋 Tabla de Contenidos

1. [Arquitectura General](#arquitectura-general)
2. [Sistema de Autenticación](#sistema-de-autenticación)
3. [Sistema de Permisos](#sistema-de-permisos)
4. [Sistema de Rutas y Navegación](#sistema-de-rutas-y-navegación)
5. [Componentes Principales](#componentes-principales)
6. [Integración con Backend Real](#integración-con-backend-real)
7. [Guía de Modificaciones](#guía-de-modificaciones)

---

## 🏗️ Arquitectura General

Este proyecto es un dashboard SaaS ERP construido con React, TypeScript, y React Router. Implementa un sistema robusto de autenticación y autorización basado en permisos granulares.

### Flujo General de la Aplicación

```
Usuario Ingresa URL
       ↓
   React Router
       ↓
   ¿Necesita Auth? → NO → Renderiza Página
       ↓ SÍ
   ProtectedRoute
       ↓
   AuthContext verifica sesión
       ↓
   ¿Autenticado? → NO → Redirige a /login
       ↓ SÍ
   ¿Tiene Permiso? → NO → Redirige a /403 (Forbidden)
       ↓ SÍ
   Renderiza Página
```

---

## 🔐 Sistema de Autenticación

### Ubicación: `src/contexts/AuthContext.tsx`

### Funcionamiento Actual (Mock)

El sistema simula un backend con dos endpoints principales:

#### 1. **GET /auth/me** (Simulado en `useEffect`)

```typescript
useEffect(() => {
  const checkAuth = async () => {
    await new Promise((resolve) => setTimeout(resolve, 500)); // Simula latencia de red

    const stored = localStorage.getItem("erp_auth");
    if (stored) {
      const { user, permissions } = JSON.parse(stored);
      setUser(user);
      setPermissions(permissions);
    }
    setIsLoading(false);
  };

  checkAuth();
}, []);
```

**¿Qué hace?**

- Al montar el componente (inicio de app), verifica si existe sesión guardada en `localStorage`
- Simula un delay de red de 500ms
- Si encuentra datos, restaura el usuario y permisos en el estado
- Marca `isLoading` como `false` para indicar que terminó la verificación

**Equivalente con Backend Real:**

```typescript
const response = await fetch("/api/auth/me", {
  headers: {
    Authorization: `Bearer ${token}`,
  },
});
const { user, permissions } = await response.json();
```

---

#### 2. **POST /auth/login** (Función `login`)

```typescript
const login = async (email: string, password: string): Promise<boolean> => {
  await new Promise((resolve) => setTimeout(resolve, 800)); // Simula latencia

  // Busca usuario en la base de datos mock
  const foundUser = MOCK_USERS.find(
    (u) => u.user.email === email && u.password === password,
  );

  if (!foundUser) {
    // Modo compatibilidad: acepta cualquier login
    const defaultUser = MOCK_USERS[0];
    const authData = {
      user: { ...defaultUser.user, email },
      permissions: defaultUser.permissions,
    };
    localStorage.setItem("erp_auth", JSON.stringify(authData));
    setUser(authData.user);
    setPermissions(authData.permissions);
    return true;
  }

  // Usuario válido encontrado
  localStorage.setItem(
    "erp_auth",
    JSON.stringify({
      user: foundUser.user,
      permissions: foundUser.permissions,
    }),
  );
  setUser(foundUser.user);
  setPermissions(foundUser.permissions);

  return true;
};
```

**¿Qué hace?**

- Simula un delay de 800ms (como si estuviera llamando a un servidor)
- Busca en `MOCK_USERS` un usuario con email y password coincidentes
- Si lo encuentra, guarda sus datos y permisos en `localStorage`
- Actualiza el estado global con el usuario y permisos
- Retorna `true` para indicar éxito

**Usuarios Mock Disponibles:**

```typescript
MOCK_USERS = [
  {
    email: 'admin@company.com',
    password: 'admin123',
    role: 'Admin',
    permissions: ['crm.leads.read', 'crm.leads.create', ...] // Todos los permisos
  },
  {
    email: 'maria@company.com',
    password: 'maria123',
    role: 'CRM Viewer',
    permissions: ['crm.opportunities.read', 'crm.customers.read'] // Permisos limitados
  }
]
```

---

#### 3. **Logout**

```typescript
const logout = () => {
  localStorage.removeItem("erp_auth");
  setUser(null);
  setPermissions([]);
};
```

Simplemente limpia el localStorage y resetea el estado.

---

### AuthContext API

El contexto expone las siguientes propiedades y métodos:

```typescript
interface AuthContextType {
  user: User | null;                    // Usuario actual o null si no está autenticado
  permissions: Permission[];             // Array de permisos del usuario
  isLoading: boolean;                    // true mientras verifica la sesión inicial
  isAuthenticated: boolean;              // true si hay usuario autenticado
  login: (email, password) => Promise<boolean>;  // Función para iniciar sesión
  logout: () => void;                    // Función para cerrar sesión
  hasPermission: (permission) => boolean;        // Verifica un permiso específico
  hasAnyPermission: (permissions[]) => boolean;  // Verifica si tiene al menos uno
}
```

---

## 🔑 Sistema de Permisos

### Estructura de Permisos

Los permisos siguen una nomenclatura jerárquica:

```
modulo.recurso.accion
   ↓       ↓       ↓
  crm   leads   read
```

### Permisos Disponibles

```typescript
// CRM
"crm.leads.read"; // Ver leads
"crm.leads.create"; // Crear leads
"crm.leads.edit"; // Editar leads
"crm.leads.delete"; // Eliminar leads
"crm.opportunities.read";
"crm.customers.read";

// Sales
"sales.orders.read";
"sales.orders.create";
"sales.invoices.read";
"sales.payments.read";

// Products
"products.inventory.read";
"products.inventory.edit";
"products.categories.read";

// Otros
"reports.read";
"settings.read";
"settings.edit";
```

### Funciones de Verificación

#### `hasPermission(permission)`

Verifica si el usuario tiene UN permiso específico:

```typescript
const hasPermission = (permission: Permission): boolean => {
  return permissions.includes(permission);
};

// Uso:
if (hasPermission("crm.leads.create")) {
  // Mostrar botón "Crear Lead"
}
```

#### `hasAnyPermission(permissions[])`

Verifica si el usuario tiene AL MENOS UNO de los permisos:

```typescript
const hasAnyPermission = (requiredPermissions: Permission[]): boolean => {
  return requiredPermissions.some((p) => permissions.includes(p));
};

// Uso:
if (hasAnyPermission(["crm.leads.read", "crm.opportunities.read"])) {
  // Mostrar módulo CRM completo
}
```

---

## 🗺️ Sistema de Rutas y Navegación

### Configuración de Rutas - `src/App.tsx`

```typescript
<Routes>
  {/* Rutas Públicas */}
  <Route path="/login" element={<Login />} />
  <Route path="/403" element={<Forbidden />} />

  {/* Rutas Protegidas */}
  <Route path="/" element={
    <ProtectedRoute>
      <Index />
    </ProtectedRoute>
  } />

  {/* Ruta con permiso específico */}
  <Route path="/crm/leads/leadsv1" element={
    <ProtectedRoute requiredPermission="crm.leads.read">
      <LeadsV1 />
    </ProtectedRoute>
  } />

  {/* Ruta con múltiples permisos opcionales */}
  <Route path="/crm/dashboard" element={
    <ProtectedRoute requiredPermissions={['crm.leads.read', 'crm.opportunities.read']}>
      <CRMDashboard />
    </ProtectedRoute>
  } />

  {/* Catch-all para páginas no encontradas */}
  <Route path="*" element={<NotFound />} />
</Routes>
```

---

### ProtectedRoute - `src/components/auth/ProtectedRoute.tsx`

Este componente es el guardián de las rutas protegidas:

```typescript
export const ProtectedRoute = ({
  children,
  requiredPermission,      // Un permiso específico
  requiredPermissions,     // Array de permisos (cualquiera válido)
}: ProtectedRouteProps) => {
  const { isAuthenticated, isLoading, hasPermission, hasAnyPermission } = useAuth();
  const location = useLocation();

  // Paso 1: Mostrar loader mientras verifica auth
  if (isLoading) {
    return <LoadingScreen />;
  }

  // Paso 2: Si no está autenticado, redirigir a login
  if (!isAuthenticated) {
    return <Navigate to="/login" state={{ from: location }} replace />;
  }

  // Paso 3: Verificar permiso único
  if (requiredPermission && !hasPermission(requiredPermission)) {
    return <Navigate to="/403" replace />;
  }

  // Paso 4: Verificar múltiples permisos (cualquiera válido)
  if (requiredPermissions?.length > 0 && !hasAnyPermission(requiredPermissions)) {
    return <Navigate to="/403" replace />;
  }

  // Paso 5: Todo OK, renderizar página
  return <>{children}</>;
};
```

**Flujo de Verificación:**

1. **isLoading = true** → Muestra pantalla de carga
2. **!isAuthenticated** → Redirige a `/login` (guarda la ruta original en `state.from`)
3. **Sin permiso requerido** → Redirige a `/403`
4. **Todo OK** → Renderiza la página

---

### Sistema de Menú Dinámico

#### Configuración del Menú - `src/config/menuConfig.ts`

```typescript
export const menuItems: MenuItem[] = [
  {
    id: "dashboard",
    label: "Dashboard",
    icon: LayoutDashboard,
    path: "/",
    // Sin permission = visible para todos
  },
  {
    id: "crm",
    label: "CRM",
    icon: Users,
    children: [
      {
        id: "leads",
        label: "Leads",
        icon: Target,
        permission: "crm.leads.read", // Requiere este permiso
        children: [
          {
            id: "leadsv1",
            label: "Leads1",
            icon: Target,
            path: "/crm/leads/leadsv1",
            permission: "crm.leads.read",
          },
        ],
      },
      {
        id: "opportunities",
        label: "Opportunities",
        icon: Target,
        path: "/crm/opportunities",
        permission: "crm.opportunities.read",
      },
    ],
  },
];
```

#### Filtrado de Menú por Permisos - `src/utils/menuUtils.ts`

```typescript
export const filterMenuByPermissions = (
  items: MenuItem[],
  hasPermission: (permission: Permission) => boolean,
): MenuItem[] => {
  return items
    .map((item) => {
      // Si tiene hijos, filtrarlos recursivamente
      if (item.children?.length > 0) {
        const filteredChildren = filterMenuByPermissions(
          item.children,
          hasPermission,
        );

        // Si no quedan hijos visibles, ocultar padre
        if (filteredChildren.length === 0) {
          return null;
        }

        return { ...item, children: filteredChildren };
      }

      // Si requiere permiso y usuario no lo tiene, ocultar
      if (item.permission && !hasPermission(item.permission)) {
        return null;
      }

      return item;
    })
    .filter((item): item is MenuItem => item !== null);
};
```

**Lógica:**

- Si un ítem no tiene `permission`, es visible para todos
- Si tiene `permission`, solo es visible si el usuario la tiene
- Los ítems padre solo son visibles si al menos un hijo es visible
- Se aplica recursivamente en toda la jerarquía

---

## 📦 Componentes Principales

### 1. **Login** - `src/pages/Login.tsx`

```typescript
const Login = () => {
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const { login } = useAuth();
  const navigate = useNavigate();
  const location = useLocation();

  // Obtener la ruta desde donde fue redirigido
  const from = location.state?.from?.pathname || "/";

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    const success = await login(email, password);
    if (success) {
      navigate(from, { replace: true }); // Volver a la ruta original
    }
  };

  // ... Botones de login rápido para demo
};
```

**Características:**

- Guarda la ruta desde donde fue redirigido (`state.from`)
- Después del login exitoso, redirige de vuelta a esa ruta
- Botones de login rápido para testing con usuarios demo

---

### 2. **Sidebar** - `src/components/layout/Sidebar.tsx`

```typescript
export const Sidebar = () => {
  const { hasPermission } = useAuth();
  const location = useLocation();

  // Filtrar menú según permisos del usuario
  const filteredMenuItems = filterMenuByPermissions(menuItems, hasPermission);

  // Auto-expandir ítems basados en la ruta actual
  const [expandedItems, setExpandedItems] = useState<string[]>(() => {
    return findExpandedItemsForPath(filteredMenuItems, location.pathname);
  });

  // ... Renderizado de menú con soporte para colapsado
};
```

**Características:**

- Filtra automáticamente ítems según permisos
- Auto-expande secciones según la ruta activa
- Modo colapsado con tooltips y flyout menus
- Indicadores visuales de ruta activa

---

### 3. **Header** - `src/components/layout/Header.tsx`

Muestra información del usuario y botón de logout:

```typescript
<DropdownMenu>
  <DropdownMenuTrigger>
    <Avatar>
      <AvatarImage src={user?.avatar} />
      <AvatarFallback>{user?.name?.charAt(0)}</AvatarFallback>
    </Avatar>
  </DropdownMenuTrigger>
  <DropdownMenuContent>
    <DropdownMenuItem onClick={logout}>
      Log out
    </DropdownMenuItem>
  </DropdownMenuContent>
</DropdownMenu>
```

---

## 🔌 Integración con Backend Real

### Cambios Necesarios en AuthContext

#### 1. **Reemplazar Mock Users con API Real**

**Actual (Mock):**

```typescript
const MOCK_USERS = [
  { user: {...}, password: '...', permissions: [...] }
];
```

**Con Backend:**

```typescript
// Eliminar MOCK_USERS completamente
```

---

#### 2. **Actualizar función `login`**

**Actual (Mock):**

```typescript
const login = async (email: string, password: string): Promise<boolean> => {
  await new Promise(resolve => setTimeout(resolve, 800));
  const foundUser = MOCK_USERS.find(...);
  // ...
};
```

**Con Backend:**

```typescript
const login = async (email: string, password: string): Promise<boolean> => {
  try {
    const response = await fetch("https://tu-api.com/api/auth/login", {
      method: "POST",
      headers: {
        "Content-Type": "application/json",
      },
      body: JSON.stringify({ email, password }),
    });

    if (!response.ok) {
      // Manejar errores (credenciales inválidas, etc.)
      return false;
    }

    const data = await response.json();
    // Estructura esperada:
    // {
    //   user: { id, name, email, role, avatar },
    //   permissions: ['crm.leads.read', ...],
    //   token: 'eyJhbGc...'  // JWT token
    // }

    // Guardar token para futuras requests
    localStorage.setItem("auth_token", data.token);

    // Guardar datos de usuario
    const authData: StoredAuth = {
      user: data.user,
      permissions: data.permissions,
    };
    localStorage.setItem(AUTH_STORAGE_KEY, JSON.stringify(authData));

    setUser(data.user);
    setPermissions(data.permissions);

    return true;
  } catch (error) {
    console.error("Login error:", error);
    return false;
  }
};
```

---

#### 3. **Actualizar verificación de sesión (GET /auth/me)**

**Actual (Mock):**

```typescript
useEffect(() => {
  const checkAuth = async () => {
    await new Promise((resolve) => setTimeout(resolve, 500));
    const stored = localStorage.getItem(AUTH_STORAGE_KEY);
    if (stored) {
      const { user, permissions } = JSON.parse(stored);
      setUser(user);
      setPermissions(permissions);
    }
    setIsLoading(false);
  };
  checkAuth();
}, []);
```

**Con Backend:**

```typescript
useEffect(() => {
  const checkAuth = async () => {
    try {
      const token = localStorage.getItem("auth_token");

      if (!token) {
        setIsLoading(false);
        return;
      }

      const response = await fetch("https://tu-api.com/api/auth/me", {
        method: "GET",
        headers: {
          Authorization: `Bearer ${token}`,
        },
      });

      if (!response.ok) {
        // Token inválido o expirado
        localStorage.removeItem("auth_token");
        localStorage.removeItem(AUTH_STORAGE_KEY);
        setIsLoading(false);
        return;
      }

      const data = await response.json();
      // Estructura esperada:
      // {
      //   user: { id, name, email, role, avatar },
      //   permissions: ['crm.leads.read', ...]
      // }

      const authData: StoredAuth = {
        user: data.user,
        permissions: data.permissions,
      };

      // Actualizar localStorage con datos frescos
      localStorage.setItem(AUTH_STORAGE_KEY, JSON.stringify(authData));

      setUser(data.user);
      setPermissions(data.permissions);
    } catch (error) {
      console.error("Auth check error:", error);
      localStorage.removeItem("auth_token");
      localStorage.removeItem(AUTH_STORAGE_KEY);
    } finally {
      setIsLoading(false);
    }
  };

  checkAuth();
}, []);
```

---

#### 4. **Actualizar función `logout`**

**Con Backend:**

```typescript
const logout = async () => {
  try {
    const token = localStorage.getItem("auth_token");

    // Opcional: Notificar al backend (invalidar token)
    if (token) {
      await fetch("https://tu-api.com/api/auth/logout", {
        method: "POST",
        headers: {
          Authorization: `Bearer ${token}`,
        },
      });
    }
  } catch (error) {
    console.error("Logout error:", error);
  } finally {
    // Limpiar siempre el estado local
    localStorage.removeItem("auth_token");
    localStorage.removeItem(AUTH_STORAGE_KEY);
    setUser(null);
    setPermissions([]);
  }
};
```

---

### Estructura del Backend Requerida

#### **Endpoints Necesarios:**

##### 1. **POST /api/auth/login**

**Request:**

```json
{
  "email": "admin@company.com",
  "password": "admin123"
}
```

**Response (200 OK):**

```json
{
  "user": {
    "id": "1",
    "name": "John Doe",
    "email": "admin@company.com",
    "role": "Admin",
    "avatar": "https://..."
  },
  "permissions": ["crm.leads.read", "crm.leads.create", "sales.orders.read"],
  "token": "eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9..."
}
```

**Response (401 Unauthorized):**

```json
{
  "error": "Invalid credentials"
}
```

---

##### 2. **GET /api/auth/me**

**Request Headers:**

```
Authorization: Bearer eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9...
```

**Response (200 OK):**

```json
{
  "user": {
    "id": "1",
    "name": "John Doe",
    "email": "admin@company.com",
    "role": "Admin",
    "avatar": "https://..."
  },
  "permissions": ["crm.leads.read", "crm.leads.create"]
}
```

**Response (401 Unauthorized):**

```json
{
  "error": "Invalid or expired token"
}
```

---

##### 3. **POST /api/auth/logout** (Opcional)

**Request Headers:**

```
Authorization: Bearer eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9...
```

**Response (200 OK):**

```json
{
  "message": "Logged out successfully"
}
```

---

### Esquema de Base de Datos Sugerido

```sql
-- Tabla de Usuarios
CREATE TABLE users (
  id SERIAL PRIMARY KEY,
  name VARCHAR(255) NOT NULL,
  email VARCHAR(255) UNIQUE NOT NULL,
  password_hash VARCHAR(255) NOT NULL,
  role VARCHAR(50) NOT NULL,
  avatar VARCHAR(500),
  created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP
);

-- Tabla de Permisos
CREATE TABLE permissions (
  id SERIAL PRIMARY KEY,
  key VARCHAR(100) UNIQUE NOT NULL,  -- Ej: 'crm.leads.read'
  description TEXT
);

-- Tabla intermedia Usuario-Permisos
CREATE TABLE user_permissions (
  user_id INT REFERENCES users(id) ON DELETE CASCADE,
  permission_id INT REFERENCES permissions(id) ON DELETE CASCADE,
  PRIMARY KEY (user_id, permission_id)
);

-- Índices para optimización
CREATE INDEX idx_user_email ON users(email);
CREATE INDEX idx_permission_key ON permissions(key);
```

---

### Ejemplo de Controlador Backend (Node.js/Express)

```typescript
// auth.controller.ts
import bcrypt from "bcrypt";
import jwt from "jsonwebtoken";

export const login = async (req, res) => {
  const { email, password } = req.body;

  // Buscar usuario en DB
  const user = await db.query("SELECT * FROM users WHERE email = $1", [email]);

  if (!user || !(await bcrypt.compare(password, user.password_hash))) {
    return res.status(401).json({ error: "Invalid credentials" });
  }

  // Obtener permisos del usuario
  const permissions = await db.query(
    `
    SELECT p.key 
    FROM permissions p
    JOIN user_permissions up ON p.id = up.permission_id
    WHERE up.user_id = $1
  `,
    [user.id],
  );

  // Generar JWT
  const token = jwt.sign({ userId: user.id }, process.env.JWT_SECRET, {
    expiresIn: "7d",
  });

  res.json({
    user: {
      id: user.id,
      name: user.name,
      email: user.email,
      role: user.role,
      avatar: user.avatar,
    },
    permissions: permissions.map((p) => p.key),
    token,
  });
};

export const getMe = async (req, res) => {
  // req.userId viene del middleware de autenticación
  const user = await db.query("SELECT * FROM users WHERE id = $1", [
    req.userId,
  ]);

  if (!user) {
    return res.status(401).json({ error: "User not found" });
  }

  const permissions = await db.query(
    `
    SELECT p.key 
    FROM permissions p
    JOIN user_permissions up ON p.id = up.permission_id
    WHERE up.user_id = $1
  `,
    [user.id],
  );

  res.json({
    user: {
      id: user.id,
      name: user.name,
      email: user.email,
      role: user.role,
      avatar: user.avatar,
    },
    permissions: permissions.map((p) => p.key),
  });
};
```

---

## 🛠️ Guía de Modificaciones

### 1. **Agregar un Nuevo Permiso**

#### Paso 1: Definir el permiso en AuthContext

```typescript
// src/contexts/AuthContext.tsx
// Agregar en MOCK_USERS (para testing)
permissions: [
  "crm.leads.read",
  "nuevaSeccion.nuevoRecurso.read", // ← NUEVO
];
```

#### Paso 2: Agregar ítem al menú

```typescript
// src/config/menuConfig.ts
{
  id: 'nuevaSeccion',
  label: 'Nueva Sección',
  icon: Icon,
  children: [
    {
      id: 'nuevoRecurso',
      label: 'Nuevo Recurso',
      icon: Icon,
      path: '/nueva-seccion/nuevo-recurso',
      permission: 'nuevaSeccion.nuevoRecurso.read',  // ← NUEVO
    },
  ],
}
```

#### Paso 3: Crear ruta protegida

```typescript
// src/App.tsx
<Route path="/nueva-seccion/nuevo-recurso" element={
  <ProtectedRoute requiredPermission="nuevaSeccion.nuevoRecurso.read">
    <NuevoRecurso />
  </ProtectedRoute>
} />
```

#### Paso 4: Crear componente de página

```typescript
// src/pages/nuevaSeccion/NuevoRecurso.tsx
import { DashboardLayout } from '@/components/layout/DashboardLayout';

const NuevoRecurso = () => {
  return (
    <DashboardLayout title="Nuevo Recurso">
      {/* Contenido */}
    </DashboardLayout>
  );
};

export default NuevoRecurso;
```

---

### 2. **Modificar Permisos de un Usuario Existente**

```typescript
// src/contexts/AuthContext.tsx
MOCK_USERS = [
  {
    user: { email: 'maria@company.com', ... },
    password: 'maria123',
    permissions: [
      'crm.opportunities.read',
      'crm.customers.read',
      'sales.orders.read',  // ← AGREGAR NUEVO
    ],
  },
];
```

---

### 3. **Crear un Nuevo Rol con Permisos Específicos**

```typescript
// src/contexts/AuthContext.tsx
MOCK_USERS = [
  // ... usuarios existentes
  {
    user: {
      id: "3",
      name: "Carlos Vendedor",
      email: "carlos@company.com",
      role: "Sales Manager",
      avatar: "https://...",
    },
    password: "carlos123",
    permissions: [
      "sales.orders.read",
      "sales.orders.create",
      "sales.invoices.read",
      "crm.customers.read",
    ],
  },
];
```

---

### 4. **Proteger Acciones Específicas en una Página**

```typescript
// src/pages/crm/leads/LeadsV1.tsx
import { useAuth } from '@/contexts/AuthContext';

const LeadsV1 = () => {
  const { hasPermission } = useAuth();

  return (
    <DashboardLayout title="Leads">
      {/* Botón solo visible si tiene permiso de crear */}
      {hasPermission('crm.leads.create') && (
        <Button onClick={handleCreate}>
          Crear Lead
        </Button>
      )}

      {/* Botón solo visible si tiene permiso de eliminar */}
      {hasPermission('crm.leads.delete') && (
        <Button variant="destructive" onClick={handleDelete}>
          Eliminar
        </Button>
      )}

      {/* Tabla visible para todos (solo requiere .read en la ruta) */}
      <DataTable data={leads} />
    </DashboardLayout>
  );
};
```

---

### 5. **Agregar Rutas con Múltiples Permisos Opcionales**

```typescript
// src/App.tsx
<Route path="/crm/dashboard" element={
  <ProtectedRoute
    requiredPermissions={[
      'crm.leads.read',
      'crm.opportunities.read',
      'crm.customers.read'
    ]}
  >
    <CRMDashboard />
  </ProtectedRoute>
} />
```

**Lógica:** El usuario debe tener AL MENOS UNO de esos permisos para acceder.

---

### 6. **Interceptor para Agregar Token a Requests**

Si usas Axios:

```typescript
// src/lib/api.ts
import axios from "axios";

const api = axios.create({
  baseURL: "https://tu-api.com/api",
});

// Interceptor para agregar token a todas las requests
api.interceptors.request.use((config) => {
  const token = localStorage.getItem("auth_token");
  if (token) {
    config.headers.Authorization = `Bearer ${token}`;
  }
  return config;
});

// Interceptor para manejar errores de autenticación
api.interceptors.response.use(
  (response) => response,
  (error) => {
    if (error.response?.status === 401) {
      // Token expirado o inválido
      localStorage.removeItem("auth_token");
      localStorage.removeItem("erp_auth");
      window.location.href = "/login";
    }
    return Promise.reject(error);
  },
);

export default api;
```

---

### 7. **Refresh Token (Renovación Automática)**

```typescript
// src/contexts/AuthContext.tsx
const refreshToken = async () => {
  try {
    const refreshToken = localStorage.getItem("refresh_token");
    const response = await fetch("https://tu-api.com/api/auth/refresh", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ refreshToken }),
    });

    const data = await response.json();
    localStorage.setItem("auth_token", data.token);
    return data.token;
  } catch (error) {
    logout();
    return null;
  }
};

// Llamar a refreshToken automáticamente antes de que expire el token
useEffect(() => {
  const interval = setInterval(
    () => {
      refreshToken();
    },
    15 * 60 * 1000,
  ); // Cada 15 minutos

  return () => clearInterval(interval);
}, []);
```

---

## 📊 Flujo Completo con Diagramas

### Flujo de Login

```
Usuario → Ingresa email/password
           ↓
       Componente Login
           ↓
       AuthContext.login()
           ↓
       POST /api/auth/login
           ↓
       Backend verifica credenciales
           ↓
       ¿Válido?
       ↓ NO → Retorna 401
       ↓ SÍ
       ↓
       Backend busca permisos del usuario
       ↓
       Backend genera JWT
       ↓
       Retorna { user, permissions, token }
       ↓
       AuthContext guarda en localStorage
       ↓
       AuthContext actualiza estado global
       ↓
       Redirige a la página solicitada
```

---

### Flujo de Verificación de Ruta

```
Usuario navega a /crm/leads
           ↓
       React Router
           ↓
       ProtectedRoute wrapper
           ↓
       ¿isLoading? → SÍ → Muestra spinner
           ↓ NO
       ¿isAuthenticated? → NO → Redirige a /login
           ↓ SÍ
       ¿requiredPermission existe?
           ↓ SÍ
           ¿hasPermission(required)? → NO → Redirige a /403
           ↓ SÍ
       Renderiza página <LeadsV1 />
```

---

## 🔍 Debugging Tips

### Ver permisos actuales del usuario

```typescript
import { useAuth } from '@/contexts/AuthContext';

const MiComponente = () => {
  const { user, permissions } = useAuth();

  console.log('Usuario:', user);
  console.log('Permisos:', permissions);

  return <div>...</div>;
};
```

### Ver por qué un menú no aparece

```typescript
// src/components/layout/Sidebar.tsx
const filteredMenuItems = filterMenuByPermissions(menuItems, hasPermission);
console.log("Menu original:", menuItems);
console.log("Menu filtrado:", filteredMenuItems);
```

### Ver por qué una ruta redirige a /403

```typescript
// src/components/auth/ProtectedRoute.tsx
console.log("Required:", requiredPermission);
console.log("Has permission:", hasPermission(requiredPermission));
console.log("All permissions:", permissions);
```

---

## 🚀 Mejoras Futuras Sugeridas

1. **Caché de Permisos:** Implementar React Query para cachear y sincronizar permisos
2. **Roles Jerárquicos:** Admin hereda todos los permisos automáticamente
3. **Permisos Wildcards:** `crm.*` = todos los permisos de CRM
4. **Auditoría:** Registrar en backend cada vez que se verifica un permiso
5. **Permisos Dinámicos:** Permitir actualizar permisos sin re-login
6. **Multi-tenant:** Agregar `organizationId` a los permisos

---

## 📝 Checklist de Integración con Backend

- [ ] Crear endpoints: `/api/auth/login`, `/api/auth/me`, `/api/auth/logout`
- [ ] Implementar JWT con expiración
- [ ] Crear tablas: `users`, `permissions`, `user_permissions`
- [ ] Modificar `AuthContext.login` para llamar API real
- [ ] Modificar `useEffect` en AuthContext para GET /auth/me
- [ ] Agregar interceptor de Axios para token
- [ ] Manejar errores 401 (token expirado)
- [ ] Implementar refresh token (opcional)
- [ ] Probar con múltiples usuarios y roles
- [ ] Verificar que redirección a /403 funcione correctamente

---

## 🆘 Preguntas Frecuentes

### ¿Puedo tener permisos AND en lugar de OR?

Sí, modifica `ProtectedRoute`:

```typescript
const hasAllPermissions = (required: Permission[]): boolean => {
  return required.every(p => permissions.includes(p));
};

if (requiredPermissions && !hasAllPermissions(requiredPermissions)) {
  return <Navigate to="/403" replace />;
}
```

### ¿Cómo hacer que un ítem de menú esté visible solo para admin?

```typescript
// src/config/menuConfig.ts
{
  id: 'admin-panel',
  label: 'Admin Panel',
  icon: Shield,
  path: '/admin',
  permission: 'admin.access',  // Solo usuarios con este permiso lo verán
}
```

### ¿Cómo verificar permisos en el backend también?

```typescript
// middleware/checkPermission.ts
export const checkPermission = (required: string) => {
  return async (req, res, next) => {
    const userPermissions = await getUserPermissions(req.userId);

    if (!userPermissions.includes(required)) {
      return res.status(403).json({ error: "Forbidden" });
    }

    next();
  };
};

// Uso:
app.get(
  "/api/leads",
  authenticateToken,
  checkPermission("crm.leads.read"),
  getLeads,
);
```

---

## 📚 Recursos Adicionales

- [React Router v6 - Authentication](https://reactrouter.com/en/main/examples/auth)
- [JWT Best Practices](https://tools.ietf.org/html/rfc8725)
- [OWASP Authentication Cheatsheet](https://cheatsheetseries.owasp.org/cheatsheets/Authentication_Cheat_Sheet.html)

---

**Creado el 26 de enero de 2026**
**Versión: 1.0**
