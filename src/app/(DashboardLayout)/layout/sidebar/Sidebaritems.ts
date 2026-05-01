import { uniqueId } from 'lodash'

export interface ChildItem {
  id?: number | string
  name?: string
  icon?: any
  children?: ChildItem[]
  item?: any
  url?: any
  color?: string
  disabled?: boolean
  subtitle?: string
  badge?: boolean
  badgeType?: string
  isPro?: boolean
}

export interface MenuItem {
  heading?: string
  name?: string
  icon?: any
  id?: number
  to?: string
  items?: MenuItem[]
  children?: ChildItem[]
  url?: any
  disabled?: boolean
  subtitle?: string
  badgeType?: string
  badge?: boolean
  isPro?: boolean
}

const SidebarContent: MenuItem[] = [
  {
    heading: 'Overview',
    children: [
      {
        name: 'Dashboard',
        icon: 'solar:widget-add-line-duotone',
        id: uniqueId(),
        url: '/',
        isPro: false,
      },
      {
        name: 'Projects',
        icon: 'solar:folder-2-line-duotone',
        id: uniqueId(),
        url: '/projects',
        isPro: false,
      },
      {
        name: 'Activity Log',
        icon: 'solar:history-linear',
        id: uniqueId(),
        url: '/activity',
        isPro: false,
      },
      {
        name: 'Team',
        icon: 'solar:users-group-rounded-bold-duotone',
        id: uniqueId(),
        url: '/team',
        isPro: false,
      },
    ],
  },
  {
    heading: 'Settings',
    children: [
      {
        name: 'Billing',
        icon: 'solar:bill-check-outline',
        id: uniqueId(),
        url: '/billing',
        isPro: false,
      },
      {
        name: 'Account Settings',
        icon: 'solar:settings-minimalistic-line-duotone',
        id: uniqueId(),
        url: '/settings',
        isPro: false,
      },
    ],
  },
]

export default SidebarContent
