import React, { useContext } from 'react';
import { NavLink } from 'react-router-dom';
import { AuthContext } from '../contexts/AuthContext';

const Navbar: React.FC = () => {
  const auth = useContext(AuthContext);

  const activeClassName = "bg-sky-600 text-white";
  const inactiveClassName = "text-gray-300 hover:bg-gray-700 hover:text-white";
  const linkBaseClasses = "px-3 py-2 rounded-md text-sm font-medium transition-colors duration-150";

  return (
    <nav className="bg-gray-800 shadow-lg sticky top-0 z-50">
      <div className="container mx-auto px-4 sm:px-6 lg:px-8">
        <div className="flex items-center justify-between h-16">
          <div className="flex items-center">
            <NavLink to="/" className="flex items-center space-x-2">
              <svg xmlns="http://www.w3.org/2000/svg" fill="none" viewBox="0 0 24 24" strokeWidth={1.5} stroke="currentColor" className="w-8 h-8 text-sky-400">
                <path strokeLinecap="round" strokeLinejoin="round" d="M3.75 4.875c0-.621.504-1.125 1.125-1.125h4.5c.621 0 1.125.504 1.125 1.125v4.5c0 .621-.504 1.125-1.125 1.125h-4.5A1.125 1.125 0 0 1 3.75 9.375v-4.5ZM3.75 14.625c0-.621.504-1.125 1.125-1.125h4.5c.621 0 1.125.504 1.125 1.125v4.5c0 .621-.504 1.125-1.125 1.125h-4.5a1.125 1.125 0 0 1-1.125-1.125v-4.5ZM13.5 4.875c0-.621.504-1.125 1.125-1.125h4.5c.621 0 1.125.504 1.125 1.125v4.5c0 .621-.504 1.125-1.125 1.125h-4.5A1.125 1.125 0 0 1 13.5 9.375v-4.5Z" />
                <path strokeLinecap="round" strokeLinejoin="round" d="M6.75 6.75h.75v.75h-.75v-.75ZM6.75 16.5h.75v.75h-.75v-.75ZM16.5 6.75h.75v.75h-.75v-.75ZM13.5 13.5v4.5A1.125 1.125 0 0 0 14.625 19.5h4.5A1.125 1.125 0 0 0 20.25 18.375v-4.5A1.125 1.125 0 0 0 19.125 12.75h-4.5A1.125 1.125 0 0 0 13.5 13.5Z" />
              </svg>
              <span className="font-bold text-xl text-sky-400">QR Sample</span>
            </NavLink>
          </div>
          <div className="flex items-center space-x-1 md:space-x-2">
            <NavLink
              to="/generate"
              className={({ isActive }) => `${isActive ? activeClassName : inactiveClassName} ${linkBaseClasses}`}
            >
              Generate
            </NavLink>
            <NavLink
              to="/scan"
              className={({ isActive }) => `${isActive ? activeClassName : inactiveClassName} ${linkBaseClasses}`}
            >
              Scan
            </NavLink>
            {auth?.isAuthenticated && (
              <>
                <NavLink
                  to="/courses"
                  className={({ isActive }) => `${isActive ? activeClassName : inactiveClassName} ${linkBaseClasses}`}
                >
                  Courses
                </NavLink>
                <NavLink
                  to="/students"
                  className={({ isActive }) => `${isActive ? activeClassName : inactiveClassName} ${linkBaseClasses}`}
                >
                  Students
                </NavLink>
              </>
            )}
             <NavLink
              to="/dashboard"
              className={({ isActive }) => `${isActive ? activeClassName : inactiveClassName} ${linkBaseClasses}`}
            >
              Dashboard
            </NavLink>
            {auth?.isAuthenticated ? (
               <button
                onClick={auth.logout}
                className={`${inactiveClassName} ${linkBaseClasses}`}
              >
                Logout
              </button>
            ) : (
              <NavLink
                to="/login"
                className={({ isActive }) => `${isActive ? activeClassName : inactiveClassName} ${linkBaseClasses}`}
              >
                Login
              </NavLink>
            )}
          </div>
        </div>
      </div>
    </nav>
  );
};

export default Navbar;