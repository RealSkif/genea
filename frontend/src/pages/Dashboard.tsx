import React from 'react';
import { Link, Outlet, useLocation } from 'react-router-dom';
import { LayoutDashboard, Home, FileText, Users, Building, BookOpen } from 'lucide-react';

const Dashboard = () => {
    const location = useLocation();

    const navItems = [
        { path: '/', label: 'Обзор', icon: LayoutDashboard },
        { path: '/villages', label: 'Поселения', icon: Home },
        { path: '/documents', label: 'Документы', icon: FileText },
        { path: '/households', label: 'Дворы', icon: Building },
        { path: '/people', label: 'Люди', icon: Users },
    ];

    return (
        <div className="flex h-screen bg-background">
            {/* Sidebar - Material Design Navigation Drawer */}
            <div className="w-64 bg-white shadow-xl-elevation border-r border-gray-200 flex flex-col">
                {/* Header */}
                <div className="p-6 border-b border-gray-200">
                    <div className="flex items-center gap-3">
                        <div className="p-2 bg-primary-500 rounded-lg">
                            <BookOpen className="text-white" size={24} />
                        </div>
                        <div>
                            <h1 className="text-lg font-medium text-gray-900">Генеалогия</h1>
                            <p className="text-xs text-gray-500">Архив</p>
                        </div>
                    </div>
                </div>
                
                {/* Navigation */}
                <nav className="flex-1 p-3 space-y-1 overflow-y-auto">
                    {navItems.map((item) => {
                        const Icon = item.icon;
                        const isActive = location.pathname === item.path;
                        return (
                            <Link
                                key={item.path}
                                to={item.path}
                                className={`flex items-center gap-3 px-4 py-3 rounded-lg transition-all duration-200 ${
                                    isActive
                                        ? 'bg-primary-50 text-primary-700 shadow-sm'
                                        : 'text-gray-700 hover:bg-gray-50'
                                }`}
                            >
                                <Icon 
                                    size={20} 
                                    className={isActive ? 'text-primary-600' : 'text-gray-500'}
                                />
                                <span className={`font-medium text-sm ${isActive ? 'text-primary-700' : 'text-gray-700'}`}>
                                    {item.label}
                                </span>
                            </Link>
                        );
                    })}
                </nav>
                
                {/* Footer */}
                <div className="p-4 border-t border-gray-200">
                    <p className="text-xs text-gray-500 text-center">
                        © 2024 Генеалогический архив
                    </p>
                </div>
            </div>

            {/* Main Content */}
            <div className="flex-1 overflow-auto bg-surface">
                <div className="p-6 max-w-7xl mx-auto">
                    <Outlet />
                </div>
            </div>
        </div>
    );
};

export default Dashboard;
