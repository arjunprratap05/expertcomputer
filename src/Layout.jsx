import React from 'react';
import { Outlet, useLocation } from 'react-router-dom';
import Header from './components/Header/Header'; // Adjust path as needed
import Footer from './components/Footer/Footer'; // Adjust path as needed
import Chatbot from './components/chatbot'; // Adjust path to your main public chatbot component

export default function Layout() {
    const location = useLocation();
    
    // Check if the current URL belongs to the admin or portal sections
    const isSystemRoute = location.pathname.startsWith('/admin') || location.pathname.startsWith('/student-login');

    return (
        <div className="flex flex-col min-h-screen relative">
            {/* Only show public Header if NOT on an admin/system route */}
            {!isSystemRoute && <Header />}
            
            <main className="flex-grow">
                <Outlet />
            </main>
            
            {/* Only show public Footer if NOT on an admin/system route */}
            {!isSystemRoute && <Footer />}

            {/* Only show public Chatbot if NOT on an admin/system route */}
            {!isSystemRoute && <Chatbot />}
        </div>
    );
}