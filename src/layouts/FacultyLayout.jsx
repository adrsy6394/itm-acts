import {
  Award,
  Clock,
  HeartHandshake,
  History,
  LayoutDashboard,
  PhoneCall,
  User,
  Users,
} from 'lucide-react';
import DashboardShell from '../components/common/DashboardShell';

const FACULTY_NAV_ITEMS = [
  { to: '/faculty/dashboard', label: 'Dashboard', icon: LayoutDashboard },
  { to: '/faculty/calling', label: 'Calling Workspace', icon: PhoneCall },
  { to: '/faculty/students', label: 'My Students', icon: Users },
  { to: '/faculty/history', label: 'Calling History', icon: History },
  { to: '/faculty/interested', label: 'Interested Students', icon: HeartHandshake },
  { to: '/faculty/follow-ups', label: 'Follow-ups', icon: Clock },
  { to: '/faculty/performance', label: 'My Performance', icon: Award },
  { to: '/faculty/profile', label: 'Profile', icon: User },
];

export default function FacultyLayout() {
  return <DashboardShell title="Faculty Panel" navItems={FACULTY_NAV_ITEMS} />;
}
