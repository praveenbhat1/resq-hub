// Local storage keys
const STORAGE_KEYS = {
  USERS: 'resq_users',
  CURRENT_USER: 'resq_current_user',
  ALERTS: 'resq_alerts',
  FEEDBACK: 'resq_feedback',
  INCIDENTS: 'resq_incidents',
  RESCUE_OPS: 'resq_rescue_ops',
  RESOURCES: 'resq_resources',
  SHELTERS: 'resq_shelters',
};

// Types
export interface User {
  id: string;
  name: string;
  email: string;
  phone: string;
  location: string;
  password: string;
  role: 'user' | 'admin';
  created_at: string;
}

export interface Alert {
  id: string;
  user_id: string;
  title: string;
  location: string;
  severity: 'Low' | 'Medium' | 'High';
  description: string;
  created_at: string;
}

export interface Feedback {
  id: string;
  user_id: string;
  message: string;
  created_at: string;
}

export interface Incident {
  id: string;
  user_id: string;
  title: string;
  location: string;
  description: string;
  image_url?: string;
  created_at: string;
}

export interface RescueOp {
  id: string;
  user_id: string;
  operation_title: string;
  description: string;
  meeting_location: string;
  skills_required: string;
  created_at: string;
}

export interface Resource {
  id: string;
  user_id: string;
  resource_name: string;
  quantity: number;
  location: string;
  created_at: string;
}

export interface Shelter {
  id: string;
  user_id: string;
  shelter_name: string;
  address: string;
  phone: string;
  capacity: number;
  created_at: string;
}

// Helper functions
const generateId = () => crypto.randomUUID();

const getStorage = <T>(key: string): T[] => {
  const data = localStorage.getItem(key);
  return data ? JSON.parse(data) : [];
};

const setStorage = <T>(key: string, data: T[]) => {
  localStorage.setItem(key, JSON.stringify(data));
};

// Initialize with admin user
export const initializeStorage = () => {
  const users = getStorage<User>(STORAGE_KEYS.USERS);
  if (!users.find(u => u.email === 'admin@resqconnect.com')) {
    const adminUser: User = {
      id: generateId(),
      name: 'Admin',
      email: 'admin@resqconnect.com',
      phone: '1234567890',
      location: 'HQ',
      password: 'admin123',
      role: 'admin',
      created_at: new Date().toISOString(),
    };
    setStorage(STORAGE_KEYS.USERS, [...users, adminUser]);
  }
};

// Auth functions
export const signUp = (userData: Omit<User, 'id' | 'role' | 'created_at'>): { success: boolean; error?: string; user?: User } => {
  const users = getStorage<User>(STORAGE_KEYS.USERS);
  
  if (users.find(u => u.email === userData.email)) {
    return { success: false, error: 'Email already registered' };
  }

  const newUser: User = {
    ...userData,
    id: generateId(),
    role: 'user',
    created_at: new Date().toISOString(),
  };

  setStorage(STORAGE_KEYS.USERS, [...users, newUser]);
  return { success: true, user: newUser };
};

export const signIn = (email: string, password: string): { success: boolean; error?: string; user?: User } => {
  const users = getStorage<User>(STORAGE_KEYS.USERS);
  const user = users.find(u => u.email === email && u.password === password);

  if (!user) {
    return { success: false, error: 'Invalid email or password' };
  }

  localStorage.setItem(STORAGE_KEYS.CURRENT_USER, JSON.stringify(user));
  return { success: true, user };
};

export const signOut = () => {
  localStorage.removeItem(STORAGE_KEYS.CURRENT_USER);
};

export const getCurrentUser = (): User | null => {
  const data = localStorage.getItem(STORAGE_KEYS.CURRENT_USER);
  return data ? JSON.parse(data) : null;
};

// CRUD operations for each entity
export const alertsApi = {
  getAll: () => getStorage<Alert>(STORAGE_KEYS.ALERTS),
  getByUser: (userId: string) => getStorage<Alert>(STORAGE_KEYS.ALERTS).filter(a => a.user_id === userId),
  create: (data: Omit<Alert, 'id' | 'created_at'>) => {
    const alerts = getStorage<Alert>(STORAGE_KEYS.ALERTS);
    const newAlert: Alert = { ...data, id: generateId(), created_at: new Date().toISOString() };
    setStorage(STORAGE_KEYS.ALERTS, [...alerts, newAlert]);
    return newAlert;
  },
};

export const feedbackApi = {
  getAll: () => getStorage<Feedback>(STORAGE_KEYS.FEEDBACK),
  getByUser: (userId: string) => getStorage<Feedback>(STORAGE_KEYS.FEEDBACK).filter(f => f.user_id === userId),
  create: (data: Omit<Feedback, 'id' | 'created_at'>) => {
    const feedback = getStorage<Feedback>(STORAGE_KEYS.FEEDBACK);
    const newFeedback: Feedback = { ...data, id: generateId(), created_at: new Date().toISOString() };
    setStorage(STORAGE_KEYS.FEEDBACK, [...feedback, newFeedback]);
    return newFeedback;
  },
};

export const incidentsApi = {
  getAll: () => getStorage<Incident>(STORAGE_KEYS.INCIDENTS),
  getByUser: (userId: string) => getStorage<Incident>(STORAGE_KEYS.INCIDENTS).filter(i => i.user_id === userId),
  create: (data: Omit<Incident, 'id' | 'created_at'>) => {
    const incidents = getStorage<Incident>(STORAGE_KEYS.INCIDENTS);
    const newIncident: Incident = { ...data, id: generateId(), created_at: new Date().toISOString() };
    setStorage(STORAGE_KEYS.INCIDENTS, [...incidents, newIncident]);
    return newIncident;
  },
};

export const rescueOpsApi = {
  getAll: () => getStorage<RescueOp>(STORAGE_KEYS.RESCUE_OPS),
  getByUser: (userId: string) => getStorage<RescueOp>(STORAGE_KEYS.RESCUE_OPS).filter(r => r.user_id === userId),
  create: (data: Omit<RescueOp, 'id' | 'created_at'>) => {
    const ops = getStorage<RescueOp>(STORAGE_KEYS.RESCUE_OPS);
    const newOp: RescueOp = { ...data, id: generateId(), created_at: new Date().toISOString() };
    setStorage(STORAGE_KEYS.RESCUE_OPS, [...ops, newOp]);
    return newOp;
  },
};

export const resourcesApi = {
  getAll: () => getStorage<Resource>(STORAGE_KEYS.RESOURCES),
  getByUser: (userId: string) => getStorage<Resource>(STORAGE_KEYS.RESOURCES).filter(r => r.user_id === userId),
  create: (data: Omit<Resource, 'id' | 'created_at'>) => {
    const resources = getStorage<Resource>(STORAGE_KEYS.RESOURCES);
    const newResource: Resource = { ...data, id: generateId(), created_at: new Date().toISOString() };
    setStorage(STORAGE_KEYS.RESOURCES, [...resources, newResource]);
    return newResource;
  },
};

export const sheltersApi = {
  getAll: () => getStorage<Shelter>(STORAGE_KEYS.SHELTERS),
  getByUser: (userId: string) => getStorage<Shelter>(STORAGE_KEYS.SHELTERS).filter(s => s.user_id === userId),
  create: (data: Omit<Shelter, 'id' | 'created_at'>) => {
    const shelters = getStorage<Shelter>(STORAGE_KEYS.SHELTERS);
    const newShelter: Shelter = { ...data, id: generateId(), created_at: new Date().toISOString() };
    setStorage(STORAGE_KEYS.SHELTERS, [...shelters, newShelter]);
    return newShelter;
  },
};
