import { Lock } from 'lucide-react';
import { useSiteContent } from '../context/SiteContentContext';

const FOOTER_LINKS = [
  { href: '#home', label: 'Home' },
  { href: '#about', label: 'About Us' },
  { href: '#menu', label: 'Our Menu' },
  { href: '#gallery', label: 'Gallery' },
  { href: '#contact', label: 'Contact' },
];

interface FooterProps {
  onOpenAdmin: () => void;
}

export function Footer({ onOpenAdmin }: FooterProps) {
  const { siteConfig } = useSiteContent();

  return (
    <footer className="bg-cocoa text-cream py-14 px-4 sm:px-6">
      <div className="max-w-6xl mx-auto">
        <div className="grid grid-cols-1 md:grid-cols-12 gap-10 pb-10 border-b border-cream-card/15">
          {/* Brand */}
          <div className="md:col-span-5 space-y-2">
            <p className="font-serif text-2xl font-semibold text-cream-card">
              {siteConfig.brandName}
            </p>
            <p className="text-sm text-cream/85">{siteConfig.tagline}</p>
            <p className="text-xs text-cream/70 pt-2">
              {siteConfig.businessType} · Est. {siteConfig.established} · Open {siteConfig.openingHours}
            </p>
          </div>

          {/* Navigation */}
          <div className="md:col-span-3">
            <p className="text-xs font-medium text-cream/70 mb-3">Quick Links</p>
            <ul className="space-y-2 text-sm">
              {FOOTER_LINKS.map((link) => (
                <li key={link.href}>
                  <a href={link.href} className="text-cream hover:text-blush transition-colors">
                    {link.label}
                  </a>
                </li>
              ))}
            </ul>
          </div>

          {/* Contact Info */}
          <div className="md:col-span-4">
            <p className="text-xs font-medium text-cream/70 mb-3">Contact Information</p>
            <ul className="space-y-2 text-sm text-cream">
              <li className="tabular-nums">Phone: {siteConfig.phone}</li>
              <li>Email: {siteConfig.email}</li>
              <li>Location: {siteConfig.shortLocation}</li>
            </ul>
          </div>
        </div>

        <div className="pt-6 flex flex-col sm:flex-row items-center justify-between gap-4 text-xs text-cream/75">
          <p>© 2026 {siteConfig.brandName}. All Rights Reserved.</p>
          <div className="flex items-center gap-4">
            <p>Handcrafted in {siteConfig.shortLocation}</p>
            <button
              type="button"
              onClick={onOpenAdmin}
              className="inline-flex items-center gap-1 text-cream/70 hover:text-blush transition-colors cursor-pointer"
            >
              <Lock className="w-3 h-3" aria-hidden="true" />
              <span>Owner Admin</span>
            </button>
          </div>
        </div>
      </div>
    </footer>
  );
}
