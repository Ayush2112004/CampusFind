import { Outlet, Link, useNavigate } from 'react-router-dom';
import { Search, Bell, Menu, UserCircle, LogOut } from 'lucide-react';
import { useAuthStore } from '@/contexts/useAuthStore';
import { Button } from '../ui/button';

export const Layout = () => {
  const { user, isAuthenticated, logout } = useAuthStore();
  const navigate = useNavigate();

  const handleLogout = () => {
    logout();
    navigate('/');
  };

  return (
    <div className="min-h-screen bg-secondary/30 font-sans flex flex-col">
      {/* Navbar */}
      <header className="sticky top-0 z-50 w-full border-b bg-background/95 backdrop-blur supports-[backdrop-filter]:bg-background/60">
        <div className="container mx-auto flex h-16 items-center px-4">
          <Link to="/" className="flex items-center gap-2">
            <Search className="h-6 w-6 text-primary" />
            <span className="text-xl font-bold tracking-tight">Campus<span className="text-primary">Find</span></span>
          </Link>

          <nav className="mx-6 flex items-center gap-6 text-sm font-medium">
            <Link to="/items" className="transition-colors hover:text-foreground/80 text-foreground/60">Browse Items</Link>
            {isAuthenticated && (
              <>
                <Link to="/dashboard" className="transition-colors hover:text-foreground/80 text-foreground/60">Dashboard</Link>
                {user?.role === 'ADMIN' && (
                  <Link to="/admin" className="transition-colors text-primary hover:text-primary/80">Admin Panel</Link>
                )}
              </>
            )}
          </nav>

          <div className="ml-auto flex items-center space-x-4">
            {isAuthenticated ? (
              <>
                <Link to="/report/lost">
                  <Button variant="outline" size="sm" className="hidden md:flex border-primary text-primary hover:bg-primary/10">Report Lost</Button>
                </Link>
                <Link to="/report/found">
                  <Button size="sm" className="hidden md:flex">Report Found</Button>
                </Link>
                <button className="relative p-2 text-foreground/60 hover:text-foreground">
                  <Bell className="h-5 w-5" />
                  <span className="absolute top-1.5 right-2 h-2 w-2 rounded-full bg-destructive" />
                </button>
                <div className="flex items-center gap-2">
                  <span className="text-sm font-medium hidden sm:block">{user?.fullName}</span>
                  <Button variant="ghost" size="icon" onClick={handleLogout}>
                    <LogOut className="h-5 w-5 text-muted-foreground" />
                  </Button>
                </div>
              </>
            ) : (
              <>
                <Link to="/login">
                  <Button variant="ghost">Login</Button>
                </Link>
                <Link to="/register">
                  <Button>Sign Up</Button>
                </Link>
              </>
            )}
          </div>
        </div>
      </header>

      {/* Main Content */}
      <main className="flex-1 container mx-auto px-4 py-8">
        <Outlet />
      </main>

      {/* Footer */}
      <footer className="border-t py-6 md:py-0">
        <div className="container mx-auto flex flex-col items-center justify-between gap-4 md:h-16 md:flex-row px-4">
          <p className="text-sm text-muted-foreground">
            Built for final year capstone. Powered by AI.
          </p>
        </div>
      </footer>
    </div>
  );
};
