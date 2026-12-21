import Link from "next/link";
import { Facebook, Instagram, Mail, MapPin, Phone, Twitter } from "lucide-react";
import { Logo } from "@/components/shared/logo";

export function SiteFooter() {
  return (
    <footer className="border-t bg-[#163126] text-white">
      <div className="container-shell grid gap-10 py-14 md:grid-cols-2 lg:grid-cols-4">
        <div>
          <Logo light />
          <p className="mt-4 max-w-sm text-sm leading-7 text-white/75">
            FresHora brings farm-fresh groceries, pantry essentials, and everyday value to your doorstep with a smarter shopping experience.
          </p>
          <div className="mt-5 flex gap-3">
            {[Facebook, Instagram, Twitter].map((Icon, i) => (
              <a key={i} href="#" className="inline-flex h-10 w-10 items-center justify-center rounded-full bg-white/10 text-white transition hover:bg-primary">
                <Icon className="h-4 w-4" />
              </a>
            ))}
          </div>
        </div>
        <div>
          <h3 className="font-display text-lg font-semibold">Quick Links</h3>
          <ul className="mt-4 space-y-3 text-sm text-white/75">
            <li><Link href="/" className="hover:text-white">Home</Link></li>
            <li><Link href="/shop" className="hover:text-white">Shop</Link></li>
            <li><Link href="/login" className="hover:text-white">Login</Link></li>
            <li><Link href="/register" className="hover:text-white">Register</Link></li>
          </ul>
        </div>
        <div>
          <h3 className="font-display text-lg font-semibold">Customer Care</h3>
          <ul className="mt-4 space-y-3 text-sm text-white/75">
            <li><Link href="/dashboard/customer/orders" className="hover:text-white">My Orders</Link></li>
            <li><Link href="/dashboard/customer/cart" className="hover:text-white">My Cart</Link></li>
            <li><span className="hover:text-white">Delivery Information</span></li>
            <li><span className="hover:text-white">Privacy & Terms</span></li>
          </ul>
        </div>
        <div>
          <h3 className="font-display text-lg font-semibold">Contact</h3>
          <ul className="mt-4 space-y-3 text-sm text-white/75">
            <li className="flex gap-3"><MapPin className="mt-0.5 h-4 w-4 shrink-0 text-primary" /><span>Dhaka, Bangladesh</span></li>
            <li className="flex gap-3"><Phone className="mt-0.5 h-4 w-4 shrink-0 text-primary" /><span>+880 1700-000000</span></li>
            <li className="flex gap-3"><Mail className="mt-0.5 h-4 w-4 shrink-0 text-primary" /><span>support@freshora.com</span></li>
          </ul>
        </div>
      </div>
      <div className="border-t border-white/10">
        <div className="container-shell flex flex-col items-center justify-between gap-3 py-5 text-sm text-white/60 sm:flex-row">
          <p>© {new Date().getFullYear()} FresHora. All rights reserved.</p>
          <p>Fresh groceries, smarter living.</p>
        </div>
      </div>
    </footer>
  );
}
