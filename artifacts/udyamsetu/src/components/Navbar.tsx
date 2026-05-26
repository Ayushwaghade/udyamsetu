import React, { useState } from "react";
import { Link } from "wouter";
import { ShoppingCart, Search, Menu, X, User as UserIcon } from "lucide-react";
import { useAuth } from "@/context/AuthContext";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import LoginModal from "./LoginModal";
import RegisterModal from "./RegisterModal";
import CartDrawer from "./CartDrawer";

export default function Navbar() {
  const { user, logout, cartCount } = useAuth();
  const [isMobileMenuOpen, setIsMobileMenuOpen] = useState(false);
  const [isLoginOpen, setIsLoginOpen] = useState(false);
  const [isRegisterOpen, setIsRegisterOpen] = useState(false);

  const openLogin = () => {
    setIsRegisterOpen(false);
    setIsLoginOpen(true);
  };

  const openRegister = () => {
    setIsLoginOpen(false);
    setIsRegisterOpen(true);
  };

  return (
    <>
      <nav className="sticky top-0 z-50 w-full bg-white/80 backdrop-blur-md border-b border-gray-100 shadow-sm transition-all duration-300">
        <div className="container mx-auto px-4 md:px-6">
          <div className="flex h-16 items-center justify-between">
            {/* Logo */}
            <div className="flex items-center gap-2">
              <Link href="/" className="flex items-center gap-2" data-testid="link-home">
                <div className="flex items-center justify-center w-8 h-8 rounded-full bg-gradient-to-tr from-primary to-accent text-white">
                  <svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" className="w-5 h-5">
                    <path d="M12 22C12 22 17 18 19 14C21 10 21 6 18 3C15 6 12 8 12 8C12 8 9 6 6 3C3 6 3 10 5 14C7 18 12 22 12 22Z" />
                  </svg>
                </div>
                <span className="text-xl font-bold bg-clip-text text-transparent bg-gradient-to-r from-primary to-accent hidden sm:inline-block">
                  UdyamSetu
                </span>
              </Link>
            </div>

            {/* Desktop Nav Links */}
            <div className="hidden md:flex items-center gap-6 ml-10">
              <Link href="/" className="text-sm font-medium text-foreground/80 hover:text-primary transition-colors">Home</Link>
              <Link href="/products" className="text-sm font-medium text-foreground/80 hover:text-primary transition-colors">Products</Link>
              <Link href="/shg" className="text-sm font-medium text-foreground/80 hover:text-primary transition-colors">SHG Groups</Link>
              <Link href="/about" className="text-sm font-medium text-foreground/80 hover:text-primary transition-colors">About</Link>
              <Link href="/orders" className="text-sm font-medium text-foreground/80 hover:text-primary transition-colors">Orders</Link>
              <Link href="/shg/register" className="text-sm font-medium text-foreground/80 hover:text-primary transition-colors">Register SHG</Link>
              {user?.role === "admin" && (
                <Link href="/admin/dashboard" className="text-sm font-medium text-foreground/80 hover:text-primary transition-colors text-amber-600">Admin Panel</Link>
              )}
              {user?.role === "shg_member" && (
                <Link href="/shg/dashboard" className="text-sm font-medium text-foreground/80 hover:text-primary transition-colors text-emerald-600">SHG Dashboard</Link>
              )}
            </div>

            {/* Search, Cart, Auth */}
            <div className="flex items-center gap-3">
              <div className="relative hidden md:flex items-center">
                <Search className="absolute left-2.5 h-4 w-4 text-muted-foreground" />
                <Input
                  type="search"
                  placeholder="Search products..."
                  className="pl-8 w-[200px] lg:w-[300px] bg-muted/50 border-transparent focus-visible:bg-white rounded-full transition-all"
                />
              </div>

              <CartDrawer>
                <Button variant="ghost" size="icon" className="relative text-foreground/80 hover:text-primary" data-testid="btn-cart">
                  <ShoppingCart className="h-5 w-5" />
                </Button>
              </CartDrawer>

              <div className="hidden sm:flex items-center gap-2">
                {user ? (
                  <div className="flex items-center gap-3">
                    <span className="text-sm font-medium text-foreground flex items-center gap-2">
                      <div className="w-7 h-7 bg-primary/10 rounded-full flex items-center justify-center text-primary">
                        <UserIcon className="w-4 h-4" />
                      </div>
                      Hi, {user.fullName.split(' ')[0]}
                    </span>
                    <Button variant="ghost" size="sm" onClick={logout} data-testid="btn-logout">
                      Logout
                    </Button>
                  </div>
                ) : (
                  <>
                    <Button variant="ghost" size="sm" onClick={openLogin} data-testid="btn-login">Login</Button>
                    <Button size="sm" className="rounded-full shadow-sm" onClick={openRegister} data-testid="btn-register">Register</Button>
                  </>
                )}
              </div>

              {/* Mobile menu button */}
              <Button
                variant="ghost"
                size="icon"
                className="md:hidden text-foreground"
                onClick={() => setIsMobileMenuOpen(!isMobileMenuOpen)}
              >
                {isMobileMenuOpen ? <X className="h-5 w-5" /> : <Menu className="h-5 w-5" />}
              </Button>
            </div>
          </div>
        </div>

        {/* Mobile Menu */}
        {isMobileMenuOpen && (
          <div className="md:hidden border-t border-gray-100 bg-white p-4 space-y-4 animate-in slide-in-from-top-2">
            <div className="relative flex items-center">
              <Search className="absolute left-2.5 h-4 w-4 text-muted-foreground" />
              <Input
                type="search"
                placeholder="Search products..."
                className="pl-8 w-full bg-muted/50 rounded-full"
              />
            </div>
            <div className="flex flex-col space-y-2">
              <Link href="/" className="px-2 py-2 text-sm font-medium text-foreground hover:bg-muted rounded-md" onClick={() => setIsMobileMenuOpen(false)}>Home</Link>
              <Link href="/products" className="px-2 py-2 text-sm font-medium text-foreground hover:bg-muted rounded-md" onClick={() => setIsMobileMenuOpen(false)}>Products</Link>
              <Link href="/shg" className="px-2 py-2 text-sm font-medium text-foreground hover:bg-muted rounded-md" onClick={() => setIsMobileMenuOpen(false)}>SHG Groups</Link>
              <Link href="/about" className="px-2 py-2 text-sm font-medium text-foreground hover:bg-muted rounded-md" onClick={() => setIsMobileMenuOpen(false)}>About</Link>
              <Link href="/orders" className="px-2 py-2 text-sm font-medium text-foreground hover:bg-muted rounded-md" onClick={() => setIsMobileMenuOpen(false)}>Orders</Link>
              <Link href="/shg/register" className="px-2 py-2 text-sm font-medium text-foreground hover:bg-muted rounded-md" onClick={() => setIsMobileMenuOpen(false)}>Register SHG</Link>
              {user?.role === "admin" && (
                <Link href="/admin/dashboard" className="px-2 py-2 text-sm font-medium text-amber-600 hover:bg-muted rounded-md" onClick={() => setIsMobileMenuOpen(false)}>Admin Panel</Link>
              )}
            </div>
            
            <div className="pt-4 border-t border-gray-100 flex flex-col gap-2">
              {user ? (
                <>
                  <div className="flex items-center gap-3 px-2 py-2">
                    <div className="w-8 h-8 bg-primary/10 rounded-full flex items-center justify-center text-primary">
                      <UserIcon className="w-4 h-4" />
                    </div>
                    <span className="text-sm font-medium">{user.fullName}</span>
                  </div>
                  <Button variant="outline" className="w-full" onClick={() => { logout(); setIsMobileMenuOpen(false); }}>
                    Logout
                  </Button>
                </>
              ) : (
                <div className="flex flex-col gap-2">
                  <Button variant="outline" className="w-full" onClick={() => { openLogin(); setIsMobileMenuOpen(false); }}>Login</Button>
                  <Button className="w-full" onClick={() => { openRegister(); setIsMobileMenuOpen(false); }}>Register</Button>
                </div>
              )}
            </div>
          </div>
        )}
      </nav>

      <LoginModal 
        isOpen={isLoginOpen} 
        onClose={() => setIsLoginOpen(false)} 
        onSwitchToRegister={openRegister} 
      />
      
      <RegisterModal 
        isOpen={isRegisterOpen} 
        onClose={() => setIsRegisterOpen(false)} 
        onSwitchToLogin={openLogin} 
      />
    </>
  );
}
