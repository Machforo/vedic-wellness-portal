import { phoneDigits } from "@/lib/phone";
import { Mail, Phone, MapPin, Facebook, Instagram, Youtube, Linkedin, Twitter } from "lucide-react";
import { Link } from "react-router-dom";
import { useAyurvedaData } from "@/hooks/useAyurvedaData";

const quickLinks = [
  { label: "About IAMC", href: "/about" },
  { label: "BAMS Programme", href: "/courses/bams" },
  { label: "Admissions", href: "/admissions" },
  { label: "14 Departments", href: "/kayachikitsa" },
  { label: "Contact", href: "/contact" },
];

const departments = [
  { label: "Kayachikitsa (Internal Medicine)", href: "/kayachikitsa" },
  { label: "Panchkarma", href: "/panchkarma" },
  { label: "Shalya Tantra (Surgery)", href: "/shalya-tantra" },
  { label: "Dravyaguna Vigyana", href: "/dravyaguna-vigyana" },
  { label: "Swasthavritta & Yoga", href: "/swasthavritta-yoga" },
];

const socialLinks = [
  { icon: Facebook, href: "https://facebook.com/ishanayurveda", label: "Facebook" },
  { icon: Instagram, href: "https://instagram.com/ishanayurveda", label: "Instagram" },
  { icon: Youtube, href: "https://youtube.com/@ishanayurveda", label: "YouTube" },
  { icon: Linkedin, href: "https://linkedin.com/company/ishan-ayurveda", label: "LinkedIn" },
  { icon: Twitter, href: "https://twitter.com/ishan_ayurveda", label: "Twitter" },
];

export default function Footer() {
  const { data: siteConfigData } = useAyurvedaData("siteconfig");

  const brandDescription = siteConfigData?.footer?.brandDescription || "NCISM Approved | Only Private AYUSH College in NCR | Excellence in classical Ayurvedic education with in-campus teaching hospital.";
  
  const contact = siteConfigData?.footer?.contact || {
    address: "Knowledge Park-III, Greater Noida, Uttar Pradesh 201308",
    phone: "8448797700",
    email: "info@ishan.ac"
  };

  const footerQuickLinks = siteConfigData?.footer?.quickLinks || quickLinks;
  const footerDepartments = siteConfigData?.footer?.departmentLinks || departments;
  const socialLinksData = siteConfigData?.footer?.socialLinks || socialLinks;
  const bottomLinks = siteConfigData?.footer?.bottomLinks || [
    { label: "Mandatory Disclosure", href: "/mandatory-disclosure" },
    { label: "Anti-Ragging", href: "/anti-ragging" },
    { label: "Grievance", href: "/grievance-redressal" },
    { label: "Code of Conduct", href: "/code-of-conduct" },
  ];
  const copyrightText = siteConfigData?.footer?.copyrightText || "Ishan Ayurvedic Medical College & Research Centre. All rights reserved.";

  return (
    <footer className="bg-navy text-primary-foreground border-t border-white/5">
      <div className="container-wide py-12">
        <div className="grid sm:grid-cols-2 lg:grid-cols-4 gap-12">

          {/* Brand */}
          <div className="space-y-6">
            <Link to="/" className="flex items-center gap-3 group">
              <div className="h-10 shrink-0 overflow-hidden flex items-center bg-white rounded-lg px-2">
                <img src="https://encrypted-tbn0.gstatic.com/images?q=tbn:ANd9GcTtBPP1F_Pp9ioq_SfiDL6mn5No4JbZSE9X9A&s" alt="Ishan Ayurvedic Medical College" className="h-full w-auto object-contain" onError={(e) => { (e.target as HTMLImageElement).style.display = 'none'; }} />
              </div>
              <div>
                <p className="font-bold text-base leading-tight text-white">ISHAN</p>
                <p className="text-xs uppercase tracking-[0.12em] text-primary-foreground/50 leading-tight">Ayurvedic Medical College</p>
              </div>
            </Link>
            <p className="text-sm text-primary-foreground/50 leading-relaxed max-w-xs">
              {brandDescription}
            </p>
            <div className="flex gap-2">
              {socialLinksData.map((s: any) => {
                const iconMap: Record<string, any> = { Facebook, Instagram, Youtube, Linkedin, Twitter };
                const Ic = iconMap[s.icon || s.platform || s.label] || Facebook;
                return (
                  <a key={s.label || s.platform} href={s.href || s.url} target="_blank" rel="noopener noreferrer" className="w-9 h-9 rounded-full bg-white/5 hover:bg-gold hover:text-navy flex items-center justify-center transition-all duration-300" aria-label={s.label || s.platform}>
                    <Ic size={18} />
                  </a>
                );
              })}
            </div>
          </div>

          {/* Quick Links */}
          <div>
            <h4 className="font-bold text-sm uppercase tracking-wider mb-6 text-gold">Quick Links</h4>
            <ul className="space-y-3">
              {footerQuickLinks.map((l: any) => (
                <li key={l.label}>
                  <Link to={l.href} className="text-sm text-primary-foreground/50 hover:text-white transition-colors flex items-center gap-2 group">
                    <span className="w-1 h-1 rounded-full bg-gold/50 group-hover:bg-gold transition-colors" />
                    {l.label}
                  </Link>
                </li>
              ))}
            </ul>
          </div>

          {/* Departments */}
          <div>
            <h4 className="font-bold text-sm uppercase tracking-wider mb-6 text-gold">Departments</h4>
            <ul className="space-y-3">
              {footerDepartments.map((p: any) => (
                <li key={p.label}>
                  <Link to={p.href} className="text-sm text-primary-foreground/50 hover:text-white transition-colors flex items-center gap-2 group">
                    <span className="w-1 h-1 rounded-full bg-gold/50 group-hover:bg-gold transition-colors" />
                    {p.label}
                  </Link>
                </li>
              ))}
            </ul>
          </div>

          {/* Contact */}
          <div className="space-y-6">
            <h4 className="font-bold text-sm uppercase tracking-wider text-gold">Contact Us</h4>
            <div className="space-y-4">
              <div className="flex items-start gap-3">
                <MapPin className="w-5 h-5 shrink-0 text-gold mt-0.5" />
                <span className="text-sm text-primary-foreground/50 leading-relaxed">{contact.address}</span>
              </div>
              <div className="flex items-center gap-3">
                <Phone className="w-5 h-5 shrink-0 text-gold" />
                <a href={`tel:+${phoneDigits(contact.phone)}`} className="text-sm text-primary-foreground/50 hover:text-white transition-colors">{contact.phone}</a>
              </div>
              <div className="flex items-center gap-3">
                <Mail className="w-5 h-5 shrink-0 text-gold" />
                <a href={`mailto:${contact.email}`} className="text-sm text-primary-foreground/50 hover:text-white transition-colors">{contact.email}</a>
              </div>
            </div>
          </div>

        </div>
      </div>

      <div className="border-t border-white/5 py-6 bg-black/20">
        <div className="container-wide flex flex-col md:flex-row items-center justify-between gap-4">
          <p className="text-xs text-primary-foreground/30">
            © {new Date().getFullYear()} {copyrightText}
          </p>
          <div className="flex flex-wrap justify-center gap-x-6 gap-y-2">
            {bottomLinks.map((l: any) => (
              <Link key={l.label} to={l.href} className="text-xs text-primary-foreground/30 hover:text-gold transition-colors uppercase tracking-widest font-medium">
                {l.label}
              </Link>
            ))}
          </div>
        </div>
      </div>
    </footer>
  );
}
