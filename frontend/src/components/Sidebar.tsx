"use client";

import Link from "next/link";
import { useRouter, usePathname } from "next/navigation";
import {
  HomeIcon,
  AcademicCapIcon,
  QuestionMarkCircleIcon,
  ChatBubbleLeftRightIcon,
  ArrowRightOnRectangleIcon,
  Bars3Icon,
  XMarkIcon,
  ChartBarIcon,
  CogIcon,
  BookOpenIcon,
} from "@heroicons/react/24/outline";
import { useAuth } from "@/contexts/AuthContext";

interface SidebarProps {
  isOpen: boolean;
  setIsOpen: (isOpen: boolean) => void;
}

export default function Sidebar({ isOpen, setIsOpen }: SidebarProps) {
  const router = useRouter();
  const pathname = usePathname();
  const { user, logout } = useAuth();

  const menuItems = [
    {
      name: "Dashboard",
      href: "/dashboard",
      icon: HomeIcon,
      description: "Overview & Analytics",
    },
    {
      name: "Academic Record",
      href: "/academic-record",
      icon: AcademicCapIcon,
      description: "Manage Your Records",
    },
    {
      name: "CGPA Calculator",
      href: "/calculate",
      icon: ChartBarIcon,
      description: "Calculate GPA",
    },
    {
      name: "Resources",
      href: "/resources",
      icon: BookOpenIcon,
      description: "Academic Resources",
    },
    {
      name: "Help",
      href: "/help",
      icon: QuestionMarkCircleIcon,
      description: "Support & FAQ",
    },
    {
      name: "Feedback",
      href: "/feedback",
      icon: ChatBubbleLeftRightIcon,
      description: "Share Your Thoughts",
    },
  ];

  const handleLogout = () => {
    logout();
    router.push("/");
  };

  const isActive = (href: string) => {
    return pathname === href;
  };

  return (
    <>
      {/* Mobile menu button */}
      <div className="lg:hidden fixed top-4 left-4 z-50">
        <button
          onClick={() => setIsOpen(!isOpen)}
          className="academic-button-primary p-2 rounded-md"
        >
          {isOpen ? (
            <XMarkIcon className="h-6 w-6" />
          ) : (
            <Bars3Icon className="h-6 w-6" />
          )}
        </button>
      </div>

      {/* Overlay for mobile */}
      {isOpen && (
        <div
          className="lg:hidden fixed inset-0 bg-black bg-opacity-50 z-40 academic-modal-overlay"
          onClick={() => setIsOpen(false)}
        />
      )}

      {/* Sidebar */}
      <div
        className={`
        fixed top-0 left-0 h-full academic-sidebar z-50 transform transition-transform duration-300 ease-in-out
        ${isOpen ? "translate-x-0" : "-translate-x-full"}
        lg:translate-x-0 lg:static lg:inset-0
        w-72
      `}
      >
        <div className="flex flex-col h-full">
          {/* Header */}
          <div className="academic-sidebar-header">
            <div className="flex items-center gap-3 mb-2">
              <div className="w-10 h-10 bg-white bg-opacity-20 rounded-lg flex items-center justify-center">
                <AcademicCapIcon className="h-6 w-6 text-white" />
              </div>
              <div>
                <h1 className="text-xl font-bold text-white">
                  CGPA Calculator
                </h1>
                <p className="text-blue-100 text-sm">
                  Academic Management System
                </p>
              </div>
            </div>
            {user && (
              <div className="mt-4 p-3 bg-white bg-opacity-10 rounded-lg">
                <p className="text-sm text-blue-100">Welcome back,</p>
                <p className="font-semibold text-white">{user.name}</p>
              </div>
            )}
          </div>

          {/* Navigation Menu */}
          <nav className="flex-1 academic-sidebar-nav">
            <ul className="space-y-1">
              {menuItems.map((item) => {
                const Icon = item.icon;
                return (
                  <li key={item.name}>
                    <Link
                      href={item.href}
                      onClick={() => setIsOpen(false)} // Close mobile menu on navigation
                      className={`
                        academic-sidebar-link group
                        ${isActive(item.href) ? "active" : ""}
                      `}
                    >
                      <div className="flex items-center gap-3 flex-1">
                        <Icon className="w-5 h-5 transition-transform duration-200 group-hover:scale-110" />
                        <div>
                          <span className="font-medium">{item.name}</span>
                          <p className="text-xs text-gray-500 group-hover:text-blue-600 mt-0.5">
                            {item.description}
                          </p>
                        </div>
                      </div>
                    </Link>
                  </li>
                );
              })}
            </ul>
          </nav>

          {/* Settings and Logout - Fixed at bottom */}
          <div className="mt-auto p-4 border-t border-gray-200 space-y-2">
            <Link href="/settings" className="academic-sidebar-link group">
              <div className="flex items-center gap-3 flex-1">
                <CogIcon className="w-5 h-5 transition-transform duration-200 group-hover:rotate-90" />
                <div>
                  <span className="font-medium">Settings</span>
                  <p className="text-xs text-gray-500 group-hover:text-blue-600 mt-0.5">
                    Preferences
                  </p>
                </div>
              </div>
            </Link>

            <button
              onClick={handleLogout}
              className="w-full flex items-center px-4 py-3 text-gray-700 hover:bg-red-50 hover:text-red-600 rounded-lg transition-all duration-200 group"
            >
              <ArrowRightOnRectangleIcon className="w-5 h-5 mr-3 transition-transform duration-200 group-hover:translate-x-1" />
              <span className="font-medium">Logout</span>
            </button>
          </div>
        </div>
      </div>
    </>
  );
}
