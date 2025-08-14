import Link from 'next/link';
import { useRouter } from 'next/router';

export default function Header() {
  const router = useRouter();

  return (
    <header className="bg-gray-800 text-white">
      <div className="px-6 py-4">
        <div className="flex items-center justify-between">
          {/* Logo */}
          <Link href="/projects" className="flex items-center">
            <span className="text-xl font-bold">Content Machine</span>
            <span className="ml-2 bg-purple-600 text-white text-xs px-2 py-1 rounded-md font-medium">
              AI
            </span>
          </Link>

          {/* User Menu */}
          <div className="flex items-center space-x-4">
            <div className="flex items-center space-x-2 bg-gray-700 rounded-lg px-3 py-1">
              <div className="w-8 h-8 bg-gray-600 rounded-full flex items-center justify-center">
                <span className="text-sm font-medium">U</span>
              </div>
              <div className="text-sm">
                <div className="font-medium">Plan: Basic (50 Articles)</div>
                <div className="text-gray-300 text-xs">user@contentmachine.ai</div>
              </div>
            </div>
            
            <div className="text-sm">
              <span className="text-gray-400">Log In</span>
            </div>
          </div>
        </div>
      </div>
    </header>
  );
}