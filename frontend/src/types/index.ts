export interface User {
  id: number;
  username: string;
  email: string;
  fullName: string;
  phone?: string;
  position?: string;
  role: 'ADMIN' | 'MANAGER' | 'MEMBER';
  isActive: boolean;
  createdAt: string;
}

export interface ManagerInfo {
  id: number;
  fullName: string;
  username: string;
  position?: string;
}

export interface MemberInfo {
  id: number;
  userId: number;
  fullName: string;
  username: string;
  email: string;
  position?: string;
  joinedAt: string;
}

export interface Team {
  id: number;
  name: string;
  description?: string;
  manager?: ManagerInfo;
  memberCount: number;
  taskCount: number;
  createdAt: string;
  members?: MemberInfo[];
}

export interface Task {
  id: number;
  title: string;
  description?: string;
  status: 'TODO' | 'IN_PROGRESS' | 'IN_REVIEW' | 'DONE' | 'CANCELLED';
  priority: 'LOW' | 'MEDIUM' | 'HIGH' | 'CRITICAL';
  team: { id: number; name: string };
  assignee?: { id: number; fullName: string; username: string; position?: string };
  createdBy: { id: number; fullName: string; username: string; position?: string };
  dueDate?: string;
  createdAt: string;
  updatedAt: string;
}

export interface AuthState {
  token: string | null;
  user: { id: number; username: string; email: string; fullName: string; role: string } | null;
}
