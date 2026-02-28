export interface GymPlan {
  id: string;
  name: string;
  duration: string;
  durationMonths: number;
  price: number;
  description: string;
  activeMembers: number;
}

export interface Member {
  id: string;
  name: string;
  email: string;
  phone: string;
  planId: string;
  planName: string;
  status: 'active' | 'expiring' | 'expired';
  startDate: string;
  expiryDate: string;
  joinedDate: string;
}

export interface AttendanceRecord {
  memberId: string;
  date: string;
  present: boolean;
}

export interface GymInstance {
  id: string;
  gymName: string;
  ownerName: string;
  ownerEmail: string;
  status: 'active' | 'suspended';
  planTier: 'starter' | 'pro' | 'enterprise';
  memberCount: number;
  createdDate: string;
  features: {
    attendance: boolean;
    notifications: boolean;
    analytics: boolean;
    excelExport: boolean;
  };
  usageLimits: { members: number; emails: number };
}

export interface NotificationHistory {
  id: string;
  date: string;
  type: 'campaign' | 'expiration';
  recipientsCount: number;
  status: 'sent' | 'partial' | 'failed';
  subject: string;
}

export const MOCK_PLANS: GymPlan[] = [
  { id: 'p1', name: 'Basic Monthly', duration: '1 Month', durationMonths: 1, price: 29, description: 'Access to gym floor and basic equipment', activeMembers: 5 },
  { id: 'p2', name: 'Standard Quarterly', duration: '3 Months', durationMonths: 3, price: 79, description: 'Gym floor, group classes, and locker access', activeMembers: 4 },
  { id: 'p3', name: 'Premium Semi-Annual', duration: '6 Months', durationMonths: 6, price: 149, description: 'Full access including personal trainer sessions', activeMembers: 3 },
  { id: 'p4', name: 'Elite Annual', duration: '12 Months', durationMonths: 12, price: 249, description: 'All-inclusive: spa, pool, trainer, supplements', activeMembers: 3 },
];

export const MOCK_MEMBERS: Member[] = [
  { id: 'm1', name: 'Arun Sharma', email: 'arun.sharma@email.com', phone: '+91-9876543210', planId: 'p1', planName: 'Basic Monthly', status: 'active', startDate: '2025-12-01', expiryDate: '2026-04-01', joinedDate: '2025-06-15' },
  { id: 'm2', name: 'Priya Patel', email: 'priya.patel@email.com', phone: '+91-9876543211', planId: 'p2', planName: 'Standard Quarterly', status: 'active', startDate: '2025-11-15', expiryDate: '2026-05-15', joinedDate: '2025-03-20' },
  { id: 'm3', name: 'Rahul Verma', email: 'rahul.verma@email.com', phone: '+91-9876543212', planId: 'p3', planName: 'Premium Semi-Annual', status: 'expiring', startDate: '2025-09-01', expiryDate: '2026-03-01', joinedDate: '2025-01-10' },
  { id: 'm4', name: 'Sneha Gupta', email: 'sneha.gupta@email.com', phone: '+91-9876543213', planId: 'p4', planName: 'Elite Annual', status: 'active', startDate: '2025-06-01', expiryDate: '2026-06-01', joinedDate: '2024-12-05' },
  { id: 'm5', name: 'Vikram Singh', email: 'vikram.singh@email.com', phone: '+91-9876543214', planId: 'p1', planName: 'Basic Monthly', status: 'expired', startDate: '2025-12-01', expiryDate: '2026-01-01', joinedDate: '2025-08-22' },
  { id: 'm6', name: 'Anjali Nair', email: 'anjali.nair@email.com', phone: '+91-9876543215', planId: 'p2', planName: 'Standard Quarterly', status: 'active', startDate: '2025-10-10', expiryDate: '2026-04-10', joinedDate: '2025-04-18' },
  { id: 'm7', name: 'Deepak Kumar', email: 'deepak.kumar@email.com', phone: '+91-9876543216', planId: 'p3', planName: 'Premium Semi-Annual', status: 'active', startDate: '2025-08-20', expiryDate: '2026-02-20', joinedDate: '2025-02-14' },
  { id: 'm8', name: 'Kavita Reddy', email: 'kavita.reddy@email.com', phone: '+91-9876543217', planId: 'p1', planName: 'Basic Monthly', status: 'expiring', startDate: '2026-01-15', expiryDate: '2026-03-05', joinedDate: '2025-07-30' },
  { id: 'm9', name: 'Suresh Menon', email: 'suresh.menon@email.com', phone: '+91-9876543218', planId: 'p4', planName: 'Elite Annual', status: 'active', startDate: '2025-05-01', expiryDate: '2026-05-01', joinedDate: '2024-11-12' },
  { id: 'm10', name: 'Neha Joshi', email: 'neha.joshi@email.com', phone: '+91-9876543219', planId: 'p2', planName: 'Standard Quarterly', status: 'expired', startDate: '2025-09-01', expiryDate: '2025-12-01', joinedDate: '2025-05-25' },
  { id: 'm11', name: 'Ravi Iyer', email: 'ravi.iyer@email.com', phone: '+91-9876543220', planId: 'p1', planName: 'Basic Monthly', status: 'active', startDate: '2026-01-01', expiryDate: '2026-04-01', joinedDate: '2025-09-01' },
  { id: 'm12', name: 'Meera Krishnan', email: 'meera.krishnan@email.com', phone: '+91-9876543221', planId: 'p3', planName: 'Premium Semi-Annual', status: 'active', startDate: '2025-10-01', expiryDate: '2026-04-01', joinedDate: '2025-03-15' },
  { id: 'm13', name: 'Ajay Chopra', email: 'ajay.chopra@email.com', phone: '+91-9876543222', planId: 'p4', planName: 'Elite Annual', status: 'expiring', startDate: '2025-04-01', expiryDate: '2026-03-10', joinedDate: '2024-10-08' },
  { id: 'm14', name: 'Pooja Tiwari', email: 'pooja.tiwari@email.com', phone: '+91-9876543223', planId: 'p2', planName: 'Standard Quarterly', status: 'active', startDate: '2025-12-15', expiryDate: '2026-06-15', joinedDate: '2025-06-01' },
  { id: 'm15', name: 'Karan Malhotra', email: 'karan.malhotra@email.com', phone: '+91-9876543224', planId: 'p1', planName: 'Basic Monthly', status: 'active', startDate: '2026-02-01', expiryDate: '2026-05-01', joinedDate: '2025-11-20' },
];

export const MOCK_ATTENDANCE: AttendanceRecord[] = [
  { memberId: 'm1', date: '2026-02-28', present: true },
  { memberId: 'm2', date: '2026-02-28', present: true },
  { memberId: 'm3', date: '2026-02-28', present: false },
  { memberId: 'm4', date: '2026-02-28', present: true },
  { memberId: 'm6', date: '2026-02-28', present: true },
  { memberId: 'm7', date: '2026-02-28', present: false },
  { memberId: 'm8', date: '2026-02-28', present: true },
  { memberId: 'm9', date: '2026-02-28', present: true },
  { memberId: 'm11', date: '2026-02-28', present: true },
  { memberId: 'm12', date: '2026-02-28', present: false },
  { memberId: 'm13', date: '2026-02-28', present: true },
  { memberId: 'm14', date: '2026-02-28', present: true },
  { memberId: 'm15', date: '2026-02-28', present: true },
];

export const MOCK_INSTANCES: GymInstance[] = [
  { id: 'g1', gymName: 'FitZone Pro', ownerName: 'Rajesh Kumar', ownerEmail: 'rajesh@fitzone.com', status: 'active', planTier: 'pro', memberCount: 156, createdDate: '2024-08-15', features: { attendance: true, notifications: true, analytics: true, excelExport: true }, usageLimits: { members: 500, emails: 5000 } },
  { id: 'g2', gymName: 'Iron Paradise', ownerName: 'Sanjay Mehta', ownerEmail: 'sanjay@ironparadise.com', status: 'active', planTier: 'enterprise', memberCount: 342, createdDate: '2024-03-10', features: { attendance: true, notifications: true, analytics: true, excelExport: true }, usageLimits: { members: 2000, emails: 20000 } },
  { id: 'g3', gymName: 'FlexFit Studio', ownerName: 'Anita Desai', ownerEmail: 'anita@flexfit.com', status: 'suspended', planTier: 'starter', memberCount: 45, createdDate: '2025-01-22', features: { attendance: true, notifications: false, analytics: false, excelExport: false }, usageLimits: { members: 100, emails: 500 } },
];

export const MOCK_NOTIFICATION_HISTORY: NotificationHistory[] = [
  { id: 'n1', date: '2026-02-25', type: 'campaign', recipientsCount: 12, status: 'sent', subject: 'New Year Fitness Challenge' },
  { id: 'n2', date: '2026-02-20', type: 'expiration', recipientsCount: 5, status: 'sent', subject: 'Plan Expiration Reminder' },
  { id: 'n3', date: '2026-02-15', type: 'campaign', recipientsCount: 15, status: 'partial', subject: 'Valentine Couples Discount' },
  { id: 'n4', date: '2026-02-10', type: 'expiration', recipientsCount: 3, status: 'sent', subject: 'Renewal Reminder - 7 Days' },
  { id: 'n5', date: '2026-02-05', type: 'campaign', recipientsCount: 10, status: 'failed', subject: 'Weekend Workshop Invite' },
];

export const CHART_COLORS = [
  'hsl(160,85%,35%)',
  'hsl(45,95%,50%)',
  'hsl(280,65%,55%)',
  'hsl(200,70%,50%)',
  'hsl(340,75%,55%)',
];

export const ATTENDANCE_TREND = [
  { day: 'Mon', count: 32 },
  { day: 'Tue', count: 28 },
  { day: 'Wed', count: 35 },
  { day: 'Thu', count: 30 },
  { day: 'Fri', count: 38 },
  { day: 'Sat', count: 42 },
  { day: 'Sun', count: 20 },
];

export const MONTHLY_REVENUE = [
  { month: 'Sep', revenue: 4200 },
  { month: 'Oct', revenue: 4800 },
  { month: 'Nov', revenue: 5100 },
  { month: 'Dec', revenue: 4600 },
  { month: 'Jan', revenue: 5500 },
  { month: 'Feb', revenue: 5900 },
];

export const MEMBER_GROWTH = [
  { month: 'Sep', members: 110 },
  { month: 'Oct', members: 118 },
  { month: 'Nov', members: 125 },
  { month: 'Dec', members: 120 },
  { month: 'Jan', members: 132 },
  { month: 'Feb', members: 140 },
];

export function exportToCSV(data: Record<string, unknown>[], filename: string) {
  if (!data || data.length === 0) return;
  const headers = Object.keys(data[0]).join(',');
  const rows = data.map(row => Object.values(row).map(v => `"${String(v ?? '').replace(/"/g, '""')}"`).join(','));
  const csv = [headers, ...rows].join('\n');
  const blob = new Blob([csv], { type: 'text/csv' });
  const url = URL.createObjectURL(blob);
  const a = document.createElement('a');
  a.href = url;
  a.download = `${filename}.csv`;
  a.click();
  URL.revokeObjectURL(url);
}
