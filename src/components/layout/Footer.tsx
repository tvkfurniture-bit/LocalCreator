import {
  Facebook,
  Instagram,
  Linkedin,
  Mail,
  MapPin,
  MessageCircle,
  Phone,
  Youtube,
} from 'lucide-react';
import { APP_CONFIG } from '../../config/appConfig';
import { useAuth } from '../../context/AuthContext';
import { getTranslations } from '../../i18n/translations';

interface FooterProps {
  onNavigate: (path: string) => void;
}

export function Footer({ onNavigate }: FooterProps) {
  const { lang } = useAuth();
  const t = getTranslations(lang);
  const currentYear = new Date().getFullYear();

  const socialItems = [
    { name: 'YouTube', href: APP_CONFIG.socialLinks.youtube, icon: <Youtube className="h-4 w-4" /> },
    { name: 'Instagram', href: APP_CONFIG.socialLinks.instagram, icon: <Instagram className="h-4 w-4" /> },
    { name: 'Facebook', href: APP_CONFIG.socialLinks.facebook, icon: <Facebook className="h-4 w-4" /> },
    { name: 'LinkedIn', href: APP_CONFIG.socialLinks.linkedin, icon: <Linkedin className="h-4 w-4" /> },
    { name: 'WhatsApp', href: APP_CONFIG.socialLinks.whatsapp, icon: <MessageCircle className="h-4 w-4" /> },
  ];

  return (
    <footer className="border-t border-neutral-200 bg-white text-neutral-700 dark:border-neutral-800 dark:bg-[#0F0F0F] dark:text-neutral-300">
      <div className="mx-auto max-w-7xl px-4 py-12 sm:px-6 lg:px-8">
        <div className="grid grid-cols-1 gap-8 sm:grid-cols-2 lg:grid-cols-12">
          {/* Brand Column */}
          <div className="lg:col-span-4">
            <button
              type="button"
              onClick={() => onNavigate('/')}
              className="flex items-center gap-2.5 text-left"
            >
              <span className="flex h-8 w-10 items-center justify-center rounded-xl bg-[#FF0000]">
                <svg viewBox="0 0 28 20" className="h-4 w-5" aria-hidden="true">
                  <path d="M11.5 4.5L19.5 10L11.5 15.5V4.5Z" fill="#FFFFFF" />
                  <circle cx="6.5" cy="10" r="2.2" fill="#FFFFFF" fillOpacity="0.9" />
                </svg>
              </span>
              <span className="text-lg font-extrabold tracking-tight text-neutral-900 dark:text-white">
                {APP_CONFIG.brandName}
              </span>
            </button>
            <p className="mt-3 max-w-sm text-sm leading-relaxed text-neutral-600 dark:text-neutral-400">
              {t.footer.tagline}
            </p>

            {/* Configurable Social Media Icons */}
            <div className="mt-5 flex flex-wrap items-center gap-2">
              {socialItems.map((item) => (
                <a
                  key={item.name}
                  href={item.href}
                  target="_blank"
                  rel="noopener noreferrer"
                  aria-label={`Follow ${APP_CONFIG.brandName} on ${item.name}`}
                  className="inline-flex h-10 w-10 items-center justify-center rounded-full border border-neutral-200 bg-neutral-50 text-neutral-700 transition hover:border-[#FF0000] hover:bg-[#FF0000] hover:text-white dark:border-neutral-800 dark:bg-[#212121] dark:text-neutral-300 dark:hover:border-[#FF0000] dark:hover:bg-[#FF0000] dark:hover:text-white"
                >
                  {item.icon}
                </a>
              ))}
            </div>
          </div>

          {/* Quick Links */}
          <div className="lg:col-span-2">
            <h3 className="text-xs font-bold uppercase tracking-wider text-neutral-900 dark:text-white">
              {t.footer.quickLinks}
            </h3>
            <ul className="mt-3 space-y-2 text-sm">
              {[
                { label: t.nav.home, path: '/' },
                { label: t.nav.howItWorks, path: '/how-it-works' },
                { label: t.nav.pricing, path: '/pricing' },
                { label: t.nav.about, path: '/about' },
                { label: t.nav.faqs, path: '/faqs' },
              ].map((link) => (
                <li key={link.path}>
                  <button
                    type="button"
                    onClick={() => onNavigate(link.path)}
                    className="py-0.5 text-left text-neutral-600 transition hover:text-[#FF0000] dark:text-neutral-400 dark:hover:text-white"
                  >
                    {link.label}
                  </button>
                </li>
              ))}
            </ul>
          </div>

          {/* Growth Portals */}
          <div className="lg:col-span-3">
            <h3 className="text-xs font-bold uppercase tracking-wider text-neutral-900 dark:text-white">
              {t.footer.solutions}
            </h3>
            <ul className="mt-3 space-y-2 text-sm">
              {[
                { label: t.nav.registerBrand, path: '/register/brand' },
                { label: t.nav.applyCreator, path: '/register/creator' },
                { label: t.nav.login, path: '/login' },
                { label: t.nav.contact, path: '/contact' },
              ].map((link) => (
                <li key={link.path}>
                  <button
                    type="button"
                    onClick={() => onNavigate(link.path)}
                    className="py-0.5 text-left text-neutral-600 transition hover:text-[#FF0000] dark:text-neutral-400 dark:hover:text-white"
                  >
                    {link.label}
                  </button>
                </li>
              ))}
            </ul>
          </div>

          {/* Contact & Legal */}
          <div className="lg:col-span-3">
            <h3 className="text-xs font-bold uppercase tracking-wider text-neutral-900 dark:text-white">
              {t.footer.contactTitle}
            </h3>
            <ul className="mt-3 space-y-2.5 text-sm text-neutral-600 dark:text-neutral-400">
              <li className="flex items-start gap-2">
                <MapPin className="mt-0.5 h-4 w-4 shrink-0 text-[#FF0000]" />
                <span>{APP_CONFIG.contact.officeArea}</span>
              </li>
              <li className="flex items-center gap-2">
                <Mail className="h-4 w-4 shrink-0 text-[#FF0000]" />
                <a
                  href={`mailto:${APP_CONFIG.contact.email}`}
                  className="hover:text-neutral-900 dark:hover:text-white"
                >
                  {APP_CONFIG.contact.email}
                </a>
              </li>
              <li className="flex items-center gap-2">
                <Phone className="h-4 w-4 shrink-0 text-[#FF0000]" />
                <span className="font-mono-nums">{APP_CONFIG.contact.phoneDisplay}</span>
              </li>
            </ul>
          </div>
        </div>

        {/* Bottom Legal & Copyright Strip */}
        <div className="mt-10 flex flex-col items-start justify-between gap-4 border-t border-neutral-200 pt-6 text-xs text-neutral-500 sm:flex-row sm:items-center dark:border-neutral-800 dark:text-neutral-400">
          <p>
            © {currentYear} {APP_CONFIG.legalEntityName}. {t.footer.copyrightPrefix}
          </p>
          <div className="flex flex-wrap items-center gap-4">
            <button
              type="button"
              onClick={() => onNavigate('/privacy')}
              className="hover:text-neutral-900 dark:hover:text-white"
            >
              {t.footer.privacyPolicy}
            </button>
            <button
              type="button"
              onClick={() => onNavigate('/terms')}
              className="hover:text-neutral-900 dark:hover:text-white"
            >
              {t.footer.termsConditions}
            </button>
            <button
              type="button"
              onClick={() => onNavigate('/cookie-policy')}
              className="hover:text-neutral-900 dark:hover:text-white"
            >
              {t.footer.cookiePolicy}
            </button>
          </div>
        </div>
      </div>
    </footer>
  );
}
