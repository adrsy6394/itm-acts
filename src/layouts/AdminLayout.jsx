import {
  BarChart3,
  Building2,
  ClipboardCheck,
  FileSpreadsheet,
  History,
  LayoutDashboard,
  MapPin,
  PhoneCall,
  ScrollText,
  Settings,
  UserCheck,
  Users,
  Clock,
} from 'lucide-react';
import DashboardShell from '../components/common/DashboardShell';

const ADMIN_NAV_ITEMS = [
  { to: '/admin/dashboard', label: 'Dashboard', icon: LayoutDashboard },
  { to: '/admin/districts-areas', label: 'Districts & Areas', icon: MapPin },
  { to: '/admin/schools', label: 'Schools/Colleges', icon: Building2 },
  { to: '/admin/students', label: 'Students', icon: Users },
  { to: '/admin/import', label: 'Excel Import', icon: FileSpreadsheet },
  { to: '/admin/faculty', label: 'Faculty', icon: UserCheck },
  { to: '/admin/allocation', label: 'Allocation', icon: ClipboardCheck },
  { to: '/admin/monitoring', label: 'Calling Monitoring', icon: PhoneCall },
  { to: '/admin/follow-ups', label: 'Follow-ups', icon: Clock },
  { to: '/admin/reports', label: 'Reports', icon: BarChart3 },
  { to: '/admin/import-history', label: 'Import History', icon: History },
  { to: '/admin/audit-logs', label: 'Audit Logs', icon: ScrollText },
  { to: '/admin/settings', label: 'Settings', icon: Settings },
];

export default function AdminLayout() {
  return <DashboardShell title="Admin Panel" navItems={ADMIN_NAV_ITEMS} />;
}
