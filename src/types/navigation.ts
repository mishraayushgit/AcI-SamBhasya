export type AppRoute =
  // Public
  | '/'
  | '/aci-sambhasya'
  | '/enterprise'
  | '/clinical-safety'
  | '/about'
  | '/login'
  | '/signup'
  | '/profile-setup'
  // Authenticated
  | '/app'
  | '/app/dashboard'
  | '/app/consultations'
  | '/app/consultations/new'
  | `/app/consultations/${string}`
  | '/app/patients'
  | `/app/patients/${string}`
  | '/app/notes'
  | '/app/queues'
  | '/app/coding'
  | '/app/validation'
  | '/app/pipeline'
  | '/app/reports'
  | '/app/profile'
  | '/app/settings'
  | '/app/help';


export interface BreadcrumbItem {
  label: string;
  href?: AppRoute | string;
  active?: boolean;
}

export interface NavItemConfig {
  label: string;
  path: AppRoute;
  iconName: string;
  badge?: string | number;
  badgeVariant?: 'default' | 'amber' | 'teal' | 'emerald';
  children?: { label: string; path: AppRoute }[];
}
