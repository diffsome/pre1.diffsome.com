import { Link } from "react-router-dom";
import { Instagram, Facebook, Twitter, Mail, MapPin, Phone } from "lucide-react";

export function Footer() {
  const currentYear = new Date().getFullYear();

  return (
    <footer className="bg-[hsl(0_0%_8%)] text-white">
      {/* Newsletter Section */}
      <div className="border-b border-white/10">
        <div className="max-w-7xl mx-auto px-6 lg:px-8 py-16 md:py-20">
          <div className="max-w-xl mx-auto text-center">
            <h3 className="font-display text-3xl md:text-4xl mb-4 tracking-wide">
              Join the Circle
            </h3>
            <p className="text-white/60 text-sm tracking-wide mb-8 font-light leading-relaxed">
              Subscribe to receive exclusive previews, styling tips, and early access to new collections.
            </p>
            <form className="flex flex-col sm:flex-row gap-3">
              <input
                type="email"
                placeholder="Enter your email"
                className="flex-1 px-6 py-4 bg-white/5 border border-white/10 text-white placeholder:text-white/40 focus:border-[hsl(38_55%_60%)] outline-none transition-colors text-sm tracking-wide"
              />
              <button
                type="submit"
                className="px-8 py-4 bg-[hsl(38_55%_55%)] text-white text-sm tracking-[0.15em] uppercase hover:bg-[hsl(38_55%_45%)] transition-colors"
              >
                Subscribe
              </button>
            </form>
          </div>
        </div>
      </div>

      {/* Main Footer */}
      <div className="max-w-7xl mx-auto px-6 lg:px-8 py-16 md:py-20">
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-12 lg:gap-8">
          {/* Brand */}
          <div className="lg:col-span-1">
            <Link to="/" className="inline-block mb-6">
              <span className="font-display text-2xl tracking-[0.15em]">DIFFSOME</span>
            </Link>
            <p className="text-white/50 text-sm leading-relaxed font-light mb-6">
              Curating exceptional pieces for the discerning individual. Where timeless elegance meets modern sophistication.
            </p>
            <div className="flex items-center gap-4">
              <a
                href="#"
                className="w-10 h-10 border border-white/20 flex items-center justify-center hover:border-[hsl(38_55%_60%)] hover:text-[hsl(38_55%_60%)] transition-colors"
              >
                <Instagram className="w-4 h-4" />
              </a>
              <a
                href="#"
                className="w-10 h-10 border border-white/20 flex items-center justify-center hover:border-[hsl(38_55%_60%)] hover:text-[hsl(38_55%_60%)] transition-colors"
              >
                <Facebook className="w-4 h-4" />
              </a>
              <a
                href="#"
                className="w-10 h-10 border border-white/20 flex items-center justify-center hover:border-[hsl(38_55%_60%)] hover:text-[hsl(38_55%_60%)] transition-colors"
              >
                <Twitter className="w-4 h-4" />
              </a>
            </div>
          </div>

          {/* Shop */}
          <div>
            <h4 className="text-xs tracking-[0.2em] uppercase text-white/80 mb-6">Shop</h4>
            <ul className="space-y-3">
              {["New Arrivals", "Best Sellers", "Collections", "Sale"].map((item) => (
                <li key={item}>
                  <Link
                    to="/products"
                    className="text-white/50 hover:text-[hsl(38_55%_60%)] text-sm transition-colors font-light"
                  >
                    {item}
                  </Link>
                </li>
              ))}
            </ul>
          </div>

          {/* Customer Care */}
          <div>
            <h4 className="text-xs tracking-[0.2em] uppercase text-white/80 mb-6">Customer Care</h4>
            <ul className="space-y-3">
              {[
                { label: "Contact Us", to: "/contact" },
                { label: "Shipping & Returns", to: "/contact" },
                { label: "Size Guide", to: "/contact" },
                { label: "FAQ", to: "/contact" },
                { label: "Track Order", to: "/orders" },
              ].map((item) => (
                <li key={item.label}>
                  <Link
                    to={item.to}
                    className="text-white/50 hover:text-[hsl(38_55%_60%)] text-sm transition-colors font-light"
                  >
                    {item.label}
                  </Link>
                </li>
              ))}
            </ul>
          </div>

          {/* Contact */}
          <div>
            <h4 className="text-xs tracking-[0.2em] uppercase text-white/80 mb-6">Get in Touch</h4>
            <ul className="space-y-4">
              <li className="flex items-start gap-3">
                <MapPin className="w-4 h-4 text-[hsl(38_55%_60%)] mt-0.5 flex-shrink-0" />
                <span className="text-white/50 text-sm font-light">
                  123 Luxury Avenue, Suite 500<br />
                  New York, NY 10001
                </span>
              </li>
              <li className="flex items-center gap-3">
                <Phone className="w-4 h-4 text-[hsl(38_55%_60%)] flex-shrink-0" />
                <a href="tel:+1234567890" className="text-white/50 hover:text-[hsl(38_55%_60%)] text-sm transition-colors font-light">
                  +1 (234) 567-890
                </a>
              </li>
              <li className="flex items-center gap-3">
                <Mail className="w-4 h-4 text-[hsl(38_55%_60%)] flex-shrink-0" />
                <a href="mailto:hello@diffsome.com" className="text-white/50 hover:text-[hsl(38_55%_60%)] text-sm transition-colors font-light">
                  hello@diffsome.com
                </a>
              </li>
            </ul>
          </div>
        </div>
      </div>

      {/* Bottom Bar */}
      <div className="border-t border-white/10">
        <div className="max-w-7xl mx-auto px-6 lg:px-8 py-6">
          <div className="flex flex-col md:flex-row items-center justify-between gap-4">
            <p className="text-white/40 text-xs tracking-wide font-light">
              &copy; {currentYear} Diffsome. All rights reserved.
            </p>
            <div className="flex items-center gap-6">
              {["Privacy Policy", "Terms of Service", "Cookie Settings"].map((item) => (
                <a
                  key={item}
                  href="#"
                  className="text-white/40 hover:text-white/60 text-xs tracking-wide transition-colors font-light"
                >
                  {item}
                </a>
              ))}
            </div>
          </div>
        </div>
      </div>
    </footer>
  );
}
