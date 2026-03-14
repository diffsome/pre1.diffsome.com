import { Link, useNavigate, useLocation } from "react-router-dom";
import { useAuth } from "@/core/providers/AuthProvider";
import { useCart } from "@/core/hooks/useCart";
import { Button } from "@/components/ui/button";
import {
  ShoppingBag, User, Menu, X, Search,
  Package, Heart, ChevronDown
} from "lucide-react";
import { useState, useEffect } from "react";

export function Header() {
  const { user, isAuthenticated, logout } = useAuth();
  const { data: cart } = useCart();
  const navigate = useNavigate();
  const location = useLocation();
  const [mobileMenuOpen, setMobileMenuOpen] = useState(false);
  const [scrolled, setScrolled] = useState(false);
  const [searchOpen, setSearchOpen] = useState(false);

  const cartItemCount = cart?.item_count || 0;

  useEffect(() => {
    const handleScroll = () => {
      setScrolled(window.scrollY > 50);
    };
    window.addEventListener("scroll", handleScroll);
    return () => window.removeEventListener("scroll", handleScroll);
  }, []);

  const handleLogout = () => {
    logout();
    navigate("/");
  };

  const navItems = [
    { to: "/products", label: "Shop" },
    { to: "/blog", label: "Journal" },
    { to: "/reservations", label: "Appointments" },
    { to: "/contact", label: "Contact" },
  ];

  const isActive = (path: string) => {
    if (path === "/") return location.pathname === "/";
    return location.pathname.startsWith(path);
  };

  return (
    <>
      {/* Announcement Bar */}
      <div className="bg-[hsl(0_0%_12%)] text-white py-2.5 text-center">
        <p className="text-xs tracking-[0.2em] uppercase font-light">
          Complimentary shipping on orders over $200
        </p>
      </div>

      <header
        className={`sticky top-0 z-50 w-full transition-all duration-500 ${
          scrolled
            ? "bg-white/95 backdrop-blur-xl shadow-sm"
            : "bg-white"
        }`}
      >
        <div className="max-w-7xl mx-auto px-6 lg:px-8">
          <div className="h-20 flex items-center justify-between">
            {/* Left - Menu Button (Mobile) & Nav (Desktop) */}
            <div className="flex items-center gap-8">
              <button
                onClick={() => setMobileMenuOpen(!mobileMenuOpen)}
                className="lg:hidden p-2 text-[hsl(0_0%_12%)] hover:text-[hsl(38_55%_50%)] transition-colors"
              >
                {mobileMenuOpen ? <X className="w-5 h-5" /> : <Menu className="w-5 h-5" />}
              </button>

              {/* Desktop Navigation */}
              <nav className="hidden lg:flex items-center gap-10">
                {navItems.map((item) => (
                  <Link
                    key={item.to}
                    to={item.to}
                    className={`relative text-sm tracking-[0.1em] uppercase transition-all duration-300 group ${
                      isActive(item.to)
                        ? "text-[hsl(38_55%_50%)]"
                        : "text-[hsl(0_0%_30%)] hover:text-[hsl(0_0%_12%)]"
                    }`}
                  >
                    {item.label}
                    <span
                      className={`absolute -bottom-1 left-0 h-px bg-[hsl(38_55%_60%)] transition-all duration-300 ${
                        isActive(item.to) ? "w-full" : "w-0 group-hover:w-full"
                      }`}
                    />
                  </Link>
                ))}
              </nav>
            </div>

            {/* Center - Logo */}
            <Link
              to="/"
              className="absolute left-1/2 -translate-x-1/2 flex flex-col items-center gap-0.5 hover:opacity-80 transition-opacity"
            >
              <span className="font-display text-2xl md:text-3xl tracking-[0.15em] text-[hsl(0_0%_12%)]">
                DIFFSOME
              </span>
              <span className="text-[10px] tracking-[0.3em] uppercase text-[hsl(38_55%_55%)] font-light">
                Curated Luxury
              </span>
            </Link>

            {/* Right - Actions */}
            <div className="flex items-center gap-4">
              {/* Search */}
              <button
                onClick={() => setSearchOpen(!searchOpen)}
                className="p-2 text-[hsl(0_0%_30%)] hover:text-[hsl(0_0%_12%)] transition-colors"
              >
                <Search className="w-5 h-5" />
              </button>

              {/* Wishlist (placeholder) */}
              <button className="hidden md:block p-2 text-[hsl(0_0%_30%)] hover:text-[hsl(0_0%_12%)] transition-colors">
                <Heart className="w-5 h-5" />
              </button>

              {/* Account */}
              {isAuthenticated ? (
                <div className="hidden md:flex items-center gap-3">
                  <Link
                    to="/orders"
                    className="p-2 text-[hsl(0_0%_30%)] hover:text-[hsl(0_0%_12%)] transition-colors"
                    title="My Orders"
                  >
                    <Package className="w-5 h-5" />
                  </Link>
                  <button
                    onClick={handleLogout}
                    className="flex items-center gap-2 px-4 py-2 text-sm tracking-wide uppercase text-[hsl(0_0%_30%)] hover:text-[hsl(0_0%_12%)] transition-colors"
                  >
                    <span className="text-xs">{user?.name}</span>
                  </button>
                </div>
              ) : (
                <Link
                  to="/login"
                  className="hidden md:flex p-2 text-[hsl(0_0%_30%)] hover:text-[hsl(0_0%_12%)] transition-colors"
                >
                  <User className="w-5 h-5" />
                </Link>
              )}

              {/* Cart */}
              <Link
                to="/cart"
                className="relative p-2 text-[hsl(0_0%_30%)] hover:text-[hsl(0_0%_12%)] transition-colors"
              >
                <ShoppingBag className="w-5 h-5" />
                {cartItemCount > 0 && (
                  <span className="absolute -top-0.5 -right-0.5 w-5 h-5 bg-[hsl(38_55%_55%)] text-white text-[10px] font-medium rounded-full flex items-center justify-center">
                    {cartItemCount > 9 ? "9+" : cartItemCount}
                  </span>
                )}
              </Link>
            </div>
          </div>
        </div>

        {/* Search Overlay */}
        {searchOpen && (
          <div className="absolute top-full left-0 right-0 bg-white border-t border-[hsl(40_10%_92%)] py-8 animate-fade-in">
            <div className="max-w-2xl mx-auto px-6">
              <div className="relative">
                <input
                  type="text"
                  placeholder="Search for products..."
                  className="w-full py-4 px-6 text-lg border border-[hsl(40_10%_90%)] focus:border-[hsl(38_55%_60%)] outline-none transition-colors font-light tracking-wide"
                  autoFocus
                />
                <button className="absolute right-4 top-1/2 -translate-y-1/2 p-2 text-[hsl(0_0%_40%)] hover:text-[hsl(0_0%_12%)]">
                  <Search className="w-5 h-5" />
                </button>
              </div>
              <div className="mt-6 text-center">
                <p className="text-xs tracking-[0.15em] uppercase text-[hsl(0_0%_50%)]">
                  Popular: New Arrivals, Best Sellers, Sale
                </p>
              </div>
            </div>
          </div>
        )}

        {/* Mobile Menu */}
        {mobileMenuOpen && (
          <div className="lg:hidden fixed inset-0 top-[calc(40px+80px)] bg-white z-50 animate-fade-in overflow-y-auto">
            <nav className="p-8 space-y-1">
              {navItems.map((item, index) => (
                <Link
                  key={item.to}
                  to={item.to}
                  onClick={() => setMobileMenuOpen(false)}
                  className={`block py-4 text-lg tracking-[0.1em] uppercase border-b border-[hsl(40_10%_92%)] transition-all animate-slide-up ${
                    isActive(item.to)
                      ? "text-[hsl(38_55%_50%)]"
                      : "text-[hsl(0_0%_20%)]"
                  }`}
                  style={{ animationDelay: `${index * 0.1}s` }}
                >
                  {item.label}
                </Link>
              ))}

              <div className="pt-8 space-y-4">
                {isAuthenticated ? (
                  <>
                    <Link
                      to="/orders"
                      onClick={() => setMobileMenuOpen(false)}
                      className="block py-3 text-sm tracking-[0.1em] uppercase text-[hsl(0_0%_40%)]"
                    >
                      My Orders
                    </Link>
                    <button
                      onClick={() => {
                        handleLogout();
                        setMobileMenuOpen(false);
                      }}
                      className="block py-3 text-sm tracking-[0.1em] uppercase text-[hsl(0_0%_40%)]"
                    >
                      Sign Out
                    </button>
                  </>
                ) : (
                  <Link
                    to="/login"
                    onClick={() => setMobileMenuOpen(false)}
                    className="block py-3 text-sm tracking-[0.1em] uppercase text-[hsl(38_55%_50%)]"
                  >
                    Sign In
                  </Link>
                )}
              </div>
            </nav>
          </div>
        )}
      </header>

      {/* Overlay for search/mobile menu */}
      {(searchOpen || mobileMenuOpen) && (
        <div
          className="fixed inset-0 bg-black/20 z-40"
          onClick={() => {
            setSearchOpen(false);
            setMobileMenuOpen(false);
          }}
        />
      )}
    </>
  );
}
