"use client";

import { useEffect, useState } from "react";
import { useRouter } from "next/navigation";
import { useAuth } from "@/contexts/AuthContext";
import Sidebar from "@/components/Sidebar";

export default function Dashboard() {
  const [loading, setLoading] = useState(true);
  const [sidebarOpen, setSidebarOpen] = useState(false);
  const router = useRouter();
  const { user, loading: authLoading, logout } = useAuth();

  useEffect(() => {
    // Check if user is authenticated
    if (!authLoading) {
      if (!user) {
        // No user logged in, redirect to login
        router.push("/login");
      } else {
        setLoading(false);
      }
    }
  }, [user, authLoading, router]);

  const handleLogout = () => {
    logout();
    router.push("/");
  };

  if (loading || authLoading) {
    return (
      <div className="min-h-screen flex items-center justify-center bg-gray-50">
        <div className="text-center">
          <div className="animate-spin rounded-full h-12 w-12 border-b-2 border-blue-600 mx-auto mb-4"></div>
          <div className="text-xl text-gray-600">Loading...</div>
        </div>
      </div>
    );
  }

  if (!user) {
    return null; // Will redirect to login
  }

  return (
    <div className="min-h-screen bg-gray-50 lg:flex">
      {/* Sidebar */}
      <Sidebar isOpen={sidebarOpen} setIsOpen={setSidebarOpen} />

      {/* Main Content */}
      <div className="flex-1 lg:ml-4">
        {/* Top Header */}
        <div className="bg-white shadow-sm border-b">
          <div className="px-4 sm:px-6 lg:px-8">
            <div className="flex justify-between items-center h-16">
              <div className="flex items-center">
                <h1 className="text-xl font-semibold text-gray-900 ml-12 lg:ml-0">
                  Dashboard
                </h1>
              </div>
              <div className="flex items-center space-x-4">
                <span className="text-gray-700">Welcome, {user?.name}</span>
              </div>
            </div>
          </div>
        </div>

        {/* Main Content Area */}
        <main className="p-4">
          <div className="">
            <div className="text-center mb-8">
              <h2 className="text-2xl font-bold text-gray-900 mb-4">
                Welcome to your CGPA Calculator!
              </h2>
              <p className="text-gray-600 mb-8">
                You have successfully logged in. This is where your CGPA
                calculation features will be implemented.
              </p>
            </div>

            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
              <div className="bg-white p-6 rounded-lg shadow">
                <h3 className="text-lg font-semibold mb-2">Add Courses</h3>
                <p className="text-gray-600 mb-4">
                  Add your courses and grades
                </p>
                <button className="bg-blue-600 hover:bg-blue-700 text-white px-4 py-2 rounded-md">
                  Coming Soon
                </button>
              </div>

              <div className="bg-white p-6 rounded-lg shadow">
                <h3 className="text-lg font-semibold mb-2">Calculate CGPA</h3>
                <p className="text-gray-600 mb-4">
                  Calculate your cumulative GPA
                </p>
                <button className="bg-green-600 hover:bg-green-700 text-white px-4 py-2 rounded-md">
                  Coming Soon
                </button>
              </div>

              <div className="bg-white p-6 rounded-lg shadow">
                <h3 className="text-lg font-semibold mb-2">View History</h3>
                <p className="text-gray-600 mb-4">View your grade history</p>
                <button className="bg-purple-600 hover:bg-purple-700 text-white px-4 py-2 rounded-md">
                  Coming Soon
                </button>
              </div>
            </div>
          </div>
        </main>
      </div>
    </div>
  );
}
