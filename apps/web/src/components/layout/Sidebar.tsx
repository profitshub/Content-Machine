import Link from 'next/link';
import { useRouter } from 'next/router';
import { 
  HomeIcon,
  WrenchScrewdriverIcon,
  CogIcon,
  AcademicCapIcon,
  FolderIcon
} from '@heroicons/react/24/outline';

interface SidebarItem {
  id: string;
  label: string;
  href: string;
  icon: React.ComponentType<any>;
}

const sidebarItems: SidebarItem[] = [
  {
    id: 'home',
    label: 'Home',
    href: '/projects',
    icon: HomeIcon
  },
  {
    id: 'integrations', 
    label: 'Integrations',
    href: '/integrations',
    icon: CogIcon
  },
  {
    id: 'tools',
    label: 'Tools', 
    href: '/tools',
    icon: WrenchScrewdriverIcon
  },
  {
    id: 'training',
    label: 'Training',
    href: '/training', 
    icon: AcademicCapIcon
  }
];

export default function Sidebar() {
  const router = useRouter();

  const isActive = (href: string) => {
    if (href === '/projects') {
      return router.pathname === '/' || router.pathname === '/projects' || router.pathname.startsWith('/projects');
    }
    return router.pathname === href || router.pathname.startsWith(href);
  };

  return (
    <div className="w-64 bg-white border-r border-gray-200 flex flex-col h-screen">
      {/* Sidebar Content */}
      <div className="flex-1 pt-6">
        <nav className="px-3 space-y-1">
          {sidebarItems.map((item) => {
            const Icon = item.icon;
            const active = isActive(item.href);
            
            return (
              <Link 
                key={item.id} 
                href={item.href}
                className={`
                  group flex items-center px-3 py-2 text-sm font-medium rounded-md transition-colors
                  ${active 
                    ? 'bg-purple-50 text-purple-700 border-r-2 border-purple-600' 
                    : 'text-gray-700 hover:bg-gray-50 hover:text-gray-900'
                  }
                `}
              >
                <Icon 
                  className={`
                    mr-3 h-5 w-5 transition-colors
                    ${active ? 'text-purple-600' : 'text-gray-400 group-hover:text-gray-500'}
                  `} 
                />
                {item.label}
              </Link>
            );
          })}
        </nav>
      </div>

      {/* Credits Section (matching Wordform) */}
      <div className="p-4 border-t border-gray-200">
        <div className="space-y-2 text-xs text-gray-500">
          <div>
            <div className="font-medium text-gray-900">Article Credits Used</div>
            <div className="flex items-center justify-between">
              <span>20</span>
              <span>out of 50000</span>
            </div>
            <div className="w-full bg-gray-200 rounded-full h-1.5 mt-1">
              <div className="bg-blue-600 h-1.5 rounded-full" style={{ width: '0.04%' }}></div>
            </div>
          </div>
          
          <div>
            <div className="font-medium text-gray-900">Image Credits Used</div>
            <div className="flex items-center justify-between">
              <span>24</span>
              <span>out of 🔒</span>
            </div>
          </div>
          
          <div className="pt-2">
            <span className="font-medium text-gray-900">Basic (50 Articles)</span>
          </div>
        </div>
      </div>
    </div>
  );
}