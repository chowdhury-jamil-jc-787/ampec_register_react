import {
  Activity,
  KeyRound,
  BadgeCheck,
  CalendarHeart,
  Clock3,
  History,
  LayoutDashboard,
  MonitorCog,
  Settings,
  UserRound,
  UsersRound,
} from 'lucide-react';

const PAGE_META = [
  { match:/^\/operator\/roster/, eyebrow:'My workspace', title:'My Roster', icon:CalendarHeart },
  { match:/^\/operator\/notifications/, eyebrow:'My workspace', title:'Notifications', icon:Activity },
  { match:/^\/employee\/leave/, eyebrow:'My workspace', title:'My Leave', icon:CalendarHeart },
  { match:/^\/admin\/teams/, eyebrow:'Workforce', title:'Teams', icon:UsersRound },
  {
    match: /^\/operator\/?$/,
    eyebrow: 'Operator workspace',
    title: 'Operator Dashboard',
    description: 'Schedule and attendance',
    icon: MonitorCog,
  },
  {
    match: /^\/admin\/dashboard\/?$/,
    eyebrow: 'Operations',
    title: 'Dashboard',
    description: 'Live workforce overview',
    icon: LayoutDashboard,
  },
  {
    match: /^\/admin\/attendance\/?$/,
    eyebrow: 'Operations',
    title: 'Attendance',
    description: 'Attendance management',
    icon: Clock3,
  },
  {
    match: /^\/admin\/guests\/?$/,
    eyebrow: 'Operations',
    title: 'Guests',
    description: 'Visitor management',
    icon: BadgeCheck,
  },
  {
    match: /^\/admin\/leave\/?$/,
    eyebrow: 'People operations',
    title: 'Leave Management',
    description: 'Requests and approvals',
    icon: CalendarHeart,
  },
  {
    match: /^\/admin\/people\/?$/,
    eyebrow: 'Workforce',
    title: 'Users & Shifts',
    description: 'People and schedule setup',
    icon: UsersRound,
  },
  {
    match: /^\/admin\/permissions\/?$/,
    eyebrow: 'System',
    title: 'Role Permissions',
    description: 'Role-based access management',
    icon: KeyRound,
  },
  {
    match: /^\/admin\/audit\/?$/,
    eyebrow: 'System',
    title: 'Audit Trail',
    description: 'Security and activity history',
    icon: Activity,
  },
  {
    match: /^\/admin\/profile\/?$/,
    eyebrow: 'Account',
    title: 'Profile',
    description: 'Identity and access',
    icon: UserRound,
  },
  {
    match: /^\/employee\/attendance\/?$/,
    eyebrow: 'My workspace',
    title: 'Clock In / Out',
    description: 'Attendance and location',
    icon: Clock3,
  },
  {
    match: /^\/employee\/history\/?$/,
    eyebrow: 'My workspace',
    title: 'Attendance History',
    description: 'Daily attendance records',
    icon: History,
  },
  {
    match: /^\/employee\/profile\/?$/,
    eyebrow: 'My workspace',
    title: 'Profile',
    description: 'Account information',
    icon: UserRound,
  },
  {
    match: /^\/employee\/settings\/?$/,
    eyebrow: 'My workspace',
    title: 'Settings',
    description: 'Browser preferences',
    icon: Settings,
  },
];

const FALLBACK_META = {
  eyebrow: 'AMPEC Register',
  title: 'Workspace',
  description: 'Time & guest monitoring system',
  icon: LayoutDashboard,
};

export function getPageMeta(pathname = '') {
  return PAGE_META.find((item) => item.match.test(pathname)) || FALLBACK_META;
}
