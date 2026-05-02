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
  completedAt?: string | null;
  taskRef: string;
  createdAt: string;
  updatedAt: string;
}

export interface MemberContribution {
  userId: number;
  fullName: string;
  username: string;
  position: string | null;
  totalAssigned: number;
  completed: number;
  completedOnTime: number;
  completedLate: number;
  inProgress: number;
  todo: number;
  overdue: number;
  cancelled: number;
  completionRate: number;
  onTimeDeliveryRate: number;
  performanceScore: number;
}

export interface TeamReport {
  teamId: number;
  teamName: string;
  totalTasks: number;
  totalMembers: number;
  generatedAt: string;
  memberContributions: MemberContribution[];
}

export interface AuthState {
  token: string | null;
  user: { id: number; username: string; email: string; fullName: string; role: string } | null;
}
