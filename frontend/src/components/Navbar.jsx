import React, { useState, useCallback } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { 
  Heart, LogOut, Home, Grid, Zap, User, 
  Search, ChevronDown, Bell, Moon, Sun, 
  Globe, LayoutDashboard
} from 'lucide-react';
import { useAuth } from '../context/AuthContext';

const Navbar = () => {
  const navigate = useNavigate();
  const { isAuthenticated, role, username, logout, isDarkMode, toggleTheme } = useAuth();
  
  const [isSearchOpen, setIsSearchOpen] = useState(false);
  const [activeDropdown, setActiveDropdown] = useState(null);

  const handleLogout = useCallback(() => {
    logout();
    navigate('/');
  }, [logout, navigate]);

  const toggleDropdown = useCallback((name) => {
    setActiveDropdown(prev => prev === name ? null : name);
  }, []);

  const handleHashClick = (e, path) => {
    if (path.startsWith('/#') && window.location.pathname === '/') {
      const hash = path.substring(2);
      const element = document.getElementById(hash);
      if (element) {
        e.preventDefault();
        element.scrollIntoView({ behavior: 'smooth' });
        window.history.pushState(null, '', path);
      }
    }
    setActiveDropdown(null);
  };

  const handleDropdownKeyDown = (e, name) => {
    if (e.key === 'Enter' || e.key === ' ') {
      e.preventDefault();
      toggleDropdown(name);
    } else if (e.key === 'Escape') {
      setActiveDropdown(null);
    }
  };

  const categories = [
    { name: 'Food', path: '/donate/food' },
    { name: 'Medicine', path: '/donate/medicine' },
    { name: 'Clothes', path: '/donate/clothes' },
    { name: 'Animal Food', path: '/donate/animal-food' },
    { name: 'Blood', path: '/donate/blood' },
    { name: 'Education', path: '/donate/education' },
    { name: 'Money', path: '/donate/money' },
    { name: 'All', path: '/#categories' },
  ];

  const exploreItems = [
    { name: 'NGO Support', path: '/ngo-support' },
    { name: 'Stories', path: '/#campaigns' },
    { name: 'FAQ', path: '/about' },
    { name: 'Contact Us', path: '/about' },
    { name: 'All', path: '/#campaigns' },
  ];

  return (
    <header 
      className={`navbar glass ${isDarkMode ? 'dark-navbar' : ''}`}
      role="banner"
    >
      <div className="container flex justify-between items-center h-full">
        
        {/* Logo */}
        <Link 
          to="/" 
          className="logo focus:outline-none focus:ring-2 focus:ring-red-400 rounded-md"
          aria-label="GiveHope Home"
        >
          <Heart size={28} className="text-red-500" fill="#E8544E" />
          <span className="text-gradient font-black">GiveHope</span>
        </Link>
        
        {/* Navigation Links */}
        <nav className="nav-links" role="navigation" aria-label="Main Navigation">
          <Link to="/" className="nav-item focus:outline-none focus:ring-2 focus:ring-red-400 rounded-md">
            <Home size={18} /> <span>Home</span>
          </Link>
          
          {/* Categories Dropdown */}
          {role !== 'ngo' && (
            <div 
              className="dropdown-container"
              onMouseEnter={() => setActiveDropdown('categories')}
              onMouseLeave={() => setActiveDropdown(null)}
            >
              <button 
                className={`nav-item dropdown-trigger focus:outline-none focus:ring-2 focus:ring-red-400 rounded-md ${activeDropdown === 'categories' ? 'active' : ''}`}
                onClick={() => toggleDropdown('categories')}
                onKeyDown={(e) => handleDropdownKeyDown(e, 'categories')}
                aria-haspopup="true"
                aria-expanded={activeDropdown === 'categories'}
                aria-label="Categories Dropdown Menu"
              >
                <Grid size={18} /> <span>Categories</span> <ChevronDown size={14} className="chevron" />
              </button>
              {activeDropdown === 'categories' && (
                <div 
                  className="dropdown-menu glass animate-slide-down" 
                  role="menu"
                  aria-label="Categories"
                >
                  {categories.map(item => (
                    <Link 
                      key={item.name} 
                      to={item.path} 
                      className="dropdown-item focus:bg-red-50 focus:text-red-600 focus:outline-none rounded-md" 
                      onClick={(e) => handleHashClick(e, item.path)}
                      role="menuitem"
                    >
                      {item.name}
                    </Link>
                  ))}
                </div>
              )}
            </div>
          )}

          {/* Explore Dropdown */}
          <div 
            className="dropdown-container"
            onMouseEnter={() => setActiveDropdown('explore')}
            onMouseLeave={() => setActiveDropdown(null)}
          >
            <button 
              className={`nav-item dropdown-trigger focus:outline-none focus:ring-2 focus:ring-red-400 rounded-md ${activeDropdown === 'explore' ? 'active' : ''}`}
              onClick={() => toggleDropdown('explore')}
              onKeyDown={(e) => handleDropdownKeyDown(e, 'explore')}
              aria-haspopup="true"
              aria-expanded={activeDropdown === 'explore'}
              aria-label="Explore Dropdown Menu"
            >
              <Globe size={18} /> <span>Explore</span> <ChevronDown size={14} className="chevron" />
            </button>
            {activeDropdown === 'explore' && (
              <div 
                className="dropdown-menu glass animate-slide-down" 
                role="menu"
                aria-label="Explore"
              >
                {exploreItems.map(item => (
                  <Link 
                    key={item.name} 
                    to={item.path} 
                    className="dropdown-item focus:bg-red-50 focus:text-red-600 focus:outline-none rounded-md" 
                    onClick={(e) => handleHashClick(e, item.path)}
                    role="menuitem"
                  >
                    {item.name}
                  </Link>
                ))}
              </div>
            )}
          </div>

          {role !== 'ngo' && (
            <Link 
              to={isAuthenticated ? '/dashboard' : '/#campaigns'} 
              className="nav-item focus:outline-none focus:ring-2 focus:ring-red-400 rounded-md"
              onClick={(e) => handleHashClick(e, isAuthenticated ? '/dashboard' : '/#campaigns')}
            >
              <Zap size={18} /> <span>Impact</span>
            </Link>
          )}
        </nav>

        {/* Utilities & Auth */}
        <div className="navbar-utilities flex items-center gap-2">
          
          {/* Search Bar */}
          <div className={`search-wrapper ${isSearchOpen ? 'expanded' : ''}`}>
            <button 
              className="utility-btn focus:outline-none focus:ring-2 focus:ring-red-400 rounded-md" 
              onClick={() => setIsSearchOpen(!isSearchOpen)} 
              aria-label="Toggle search bar"
              aria-expanded={isSearchOpen}
            >
              <Search size={20} />
            </button>
            {isSearchOpen && (
              <input 
                type="text" 
                placeholder="Search campaigns..." 
                className="search-input focus:ring-2 focus:ring-red-300"
                autoFocus
                aria-label="Search site content"
                onKeyDown={(e) => { if(e.key === 'Escape') setIsSearchOpen(false); }}
              />
            )}
          </div>

          <div className="nav-divider"></div>

          {/* Theme Switcher */}
          <button 
            className="utility-btn theme-toggle focus:outline-none focus:ring-2 focus:ring-red-400 rounded-md" 
            onClick={toggleTheme} 
            aria-label="Toggle Dark Mode"
          >
            {isDarkMode ? <Sun size={20} /> : <Moon size={20} />}
          </button>

          {isAuthenticated ? (
            <div className="flex items-center gap-3">
              <button 
                className="utility-btn notifications-btn focus:outline-none focus:ring-2 focus:ring-red-400 rounded-md" 
                aria-label="View notifications"
              >
                <Bell size={20} />
                <span className="notification-dot"></span>
              </button>

              <div className="user-profile-nav">
                <div className="user-info">
                  <div className="user-avatar" aria-hidden="true">
                    <User size={18} />
                  </div>
                  <div className="user-details hide-mobile">
                    <span className="user-name">{username || 'User'}</span>
                    <span className="user-role">{role === 'admin' ? 'Admin' : role === 'ngo' ? 'NGO Partner' : 'Donor'}</span>
                  </div>
                </div>
                <div className="profile-actions">
                  <Link 
                    to={role === 'admin' ? '/admin/ngos' : role === 'ngo' ? '/ngo-dashboard' : '/dashboard'} 
                    className="profile-link focus:outline-none focus:ring-2 focus:ring-red-400 rounded-md"
                    title={role === 'admin' ? "Admin Panel" : "Dashboard"}
                    aria-label={role === 'admin' ? "Go to Admin Panel" : "Go to Dashboard"}
                  >
                    <LayoutDashboard size={18} />
                  </Link>
                  <button 
                    onClick={handleLogout} 
                    className="profile-logout focus:outline-none focus:ring-2 focus:ring-red-400 rounded-md" 
                    title="Sign Out"
                    aria-label="Sign Out of Account"
                  >
                    <LogOut size={16} />
                  </button>
                </div>
              </div>
            </div>
          ) : (
            <div className="auth-buttons flex items-center gap-2">
              <Link to="/admin/login" className="text-xs font-semibold text-slate-500 hover:text-slate-800 focus:outline-none focus:ring-2 focus:ring-red-400 rounded-md px-2 transition-colors">Admin Login</Link>
              <div className="h-4 w-px bg-slate-300 mx-1 hidden sm:block"></div>
              <Link to="/login" className="login-link focus:outline-none focus:ring-2 focus:ring-red-400 rounded-md">Login</Link>
              <Link to="/register" className="btn btn-primary cta-register focus:outline-none focus:ring-2 focus:ring-red-400">
                Register
              </Link>
            </div>
          )}
        </div>
      </div>
    </header>
  );
};

export default Navbar;
