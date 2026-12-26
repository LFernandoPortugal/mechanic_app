"use client";

import { useEffect } from 'react';
import Link from 'next/link';
import { useRouter } from 'next/navigation';
import { useLanguage } from '@/contexts/LanguageContext';
import { useAuth } from '@/contexts/AuthContext';
import { ROLE_BADGE_CLASSES, ROLE_ROUTE_MAP, ROLE_META } from '@/types';
import { ClipboardList, Wrench, DollarSign, BarChart3, ShieldCheck, Package, ArrowRight, Settings, Users2, Crown } from 'lucide-react';
import { AdminDashboard } from '@/components/dashboard/AdminDashboard';

interface NavCard {
  href: string;
  titleKey: string;
  descKey: string;
  icon: React.ReactNode;
  hoverBorder: string;
  hoverShadow: string;
  titleColor: string;
  accentBg: string;
}

const allCards: NavCard[] = [
  {
    href: '/reception',
    titleKey: 'reception',
    descKey: 'receptionDesc',
    icon: <ClipboardList className="w-7 h-7 text-emerald-400" />,
    hoverBorder: 'hover:border-emerald-500/60',
    hoverShadow: 'hover:shadow-[0_0_30px_rgba(52,211,153,0.12)]',
    titleColor: 'text-emerald-400',
    accentBg: 'bg-emerald-500/10 group-hover:bg-emerald-500/20',
  },
  {
    href: '/technician',
    titleKey: 'technician',
    descKey: 'technicianDesc',
    icon: <Wrench className="w-7 h-7 text-orange-400" />,
    hoverBorder: 'hover:border-orange-500/60',
    hoverShadow: 'hover:shadow-[0_0_30px_rgba(249,115,22,0.12)]',
    titleColor: 'text-orange-400',
    accentBg: 'bg-orange-500/10 group-hover:bg-orange-500/20',
  },
  {
    href: '/advisor',
    titleKey: 'advisor',
    descKey: 'advisorDesc',
    icon: <DollarSign className="w-7 h-7 text-blue-400" />,
    hoverBorder: 'hover:border-blue-500/60',
    hoverShadow: 'hover:shadow-[0_0_30px_rgba(59,130,246,0.12)]',
    titleColor: 'text-blue-400',
    accentBg: 'bg-blue-500/10 group-hover:bg-blue-500/20',
  },
  {
    href: '/advisor/payments',
    titleKey: 'payments',
    descKey: 'paymentsDesc',
    icon: <DollarSign className="w-7 h-7 text-green-400" />,
    hoverBorder: 'hover:border-green-500/60',
    hoverShadow: 'hover:shadow-[0_0_30px_rgba(34,197,94,0.12)]',
    titleColor: 'text-green-400',
    accentBg: 'bg-green-500/10 group-hover:bg-green-500/20',
  },
  {
    href: '/analytics',
    titleKey: 'analytics',
    descKey: 'analyticsDesc',
    icon: <BarChart3 className="w-7 h-7 text-purple-400" />,
    hoverBorder: 'hover:border-purple-500/60',
    hoverShadow: 'hover:shadow-[0_0_30px_rgba(168,85,247,0.12)]',
    titleColor: 'text-purple-400',
    accentBg: 'bg-purple-500/10 group-hover:bg-purple-500/20',
  },
  {
    href: '/inventory',
    titleKey: 'inventory',
    descKey: 'inventoryDesc',
    icon: <Package className="w-7 h-7 text-teal-400" />,
    hoverBorder: 'hover:border-teal-500/60',
    hoverShadow: 'hover:shadow-[0_0_30px_rgba(20,184,166,0.12)]',
    titleColor: 'text-teal-400',
    accentBg: 'bg-teal-500/10 group-hover:bg-teal-500/20',
  },
  {
    href: '/admin/settings',
    titleKey: 'settings',
    descKey: 'settingsDesc',
    icon: <Settings className="w-7 h-7 text-indigo-400" />,
    hoverBorder: 'hover:border-indigo-500/60',
    hoverShadow: 'hover:shadow-[0_0_30px_rgba(99,102,241,0.12)]',
    titleColor: 'text-indigo-400',
    accentBg: 'bg-indigo-500/10 group-hover:bg-indigo-500/20',
  },
  {
    href: '/clients',
    titleKey: 'clientDatabase',
    descKey: 'clientDatabaseDesc',
    icon: <Users2 className="w-7 h-7 text-cyan-400" />,
    hoverBorder: 'hover:border-cyan-500/60',
    hoverShadow: 'hover:shadow-[0_0_30px_rgba(6,182,212,0.12)]',
    titleColor: 'text-cyan-400',
    accentBg: 'bg-cyan-500/10 group-hover:bg-cyan-500/20',
  },
  {
    href: '/qc',
    titleKey: 'qc',
    descKey: 'qcDesc',
    icon: <ShieldCheck className="w-7 h-7 text-pink-400" />,
    hoverBorder: 'hover:border-pink-500/60',
    hoverShadow: 'hover:shadow-[0_0_30px_rgba(244,63,94,0.12)]',
    titleColor: 'text-pink-400',
    accentBg: 'bg-pink-500/10 group-hover:bg-pink-500/20',
  },
  {
    href: '/super-admin',
    titleKey: 'superAdmin',
    descKey: 'superAdminDesc',
    icon: <Crown className="w-7 h-7 text-red-500" />,
    hoverBorder: 'hover:border-red-500/60',
    hoverShadow: 'hover:shadow-[0_0_30px_rgba(239,68,68,0.12)]',
    titleColor: 'text-red-500',
    accentBg: 'bg-red-500/10 group-hover:bg-red-500/20',
  },
];

export default function Home() {
  const { hasRole, user, userProfile, loading } = useAuth();
  if (loading) return <div className="flex min-h-[60dvh] items-center justify-center"><span className="h-10 w-10 animate-spin rounded-full border-2 border-primary/20 border-t-primary" /></div>;
  if (!user) return <UnauthenticatedHomeRedirect />;
  if (userProfile?.roles.includes('SUPER_ADMIN')) return <RoleHomeRedirect destination="/super-admin" />;
  return hasRole('ADMIN') ? <AdminDashboard /> : <LegacyHome />;
}

function RoleHomeRedirect({ destination }: { destination: string }) {
  const router = useRouter();
  useEffect(() => { router.replace(destination); }, [destination, router]);
  return <div className="flex min-h-[60dvh] items-center justify-center"><span className="h-10 w-10 animate-spin rounded-full border-2 border-primary/20 border-t-primary" /></div>;
}

function UnauthenticatedHomeRedirect() {
  const router = useRouter();
  useEffect(() => { router.replace('/login'); }, [router]);
  return <div className="flex min-h-[60dvh] items-center justify-center"><span className="h-10 w-10 animate-spin rounded-full border-2 border-primary/20 border-t-primary" /></div>;
}

function LegacyHome() {
  const { t } = useLanguage();
  const { user, userProfile, hasAnyRole, hasRole, loading } = useAuth();

  const visibleCards = user && userProfile
    ? allCards.filter((card) => {
        const requiredRoles = ROLE_ROUTE_MAP[card.href];
        if (!requiredRoles) return true;
        return hasAnyRole(requiredRoles);
      })
    : allCards.filter((card) => card.href !== '/super-admin');

  return (
    <div className="flex min-h-[calc(100vh-8rem)] flex-col items-center justify-center px-1 py-8 text-foreground">
      {/* Hero */}
      <div className="text-center mb-10 max-w-2xl">
        <h1 className="mb-3 text-4xl font-extrabold leading-tight tracking-tight text-foreground md:text-5xl">
          {t('appTitle')}
        </h1>
        <p className="text-muted-foreground text-lg">{t('appSubtitle')}</p>
      </div>

      {/* Role badges */}
      {userProfile && (
        <div className="flex flex-wrap items-center justify-center gap-2 mb-8">
          {userProfile.roles.map((role) => {
            const meta = ROLE_META[role];
            return (
              <span key={role} className={`inline-flex items-center gap-1.5 px-3 py-1.5 rounded-full text-xs font-medium border ${ROLE_BADGE_CLASSES[role]}`}>
                {meta.emoji} {t(meta.labelKey)}
              </span>
            );
          })}
        </div>
      )}

      {/* Navigation grid */}
      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4 gap-5 w-full max-w-5xl">
        {visibleCards.map((card) => (
          <Link
            key={card.href}
            href={card.href}
            className="app-card group relative flex flex-col rounded-2xl p-5 transition-colors hover:border-primary/40 sm:p-6 [&_svg]:text-primary"
          >
            {/* Icon badge */}
            <div className="mb-4 flex h-12 w-12 items-center justify-center rounded-xl bg-primary/10 sm:mb-5">
              {card.icon}
            </div>
            <h2 className="mb-2 text-lg font-bold text-foreground">{t(card.titleKey)}</h2>
            <p className="text-muted-foreground text-sm flex-1 leading-relaxed">{t(card.descKey)}</p>
            {/* Arrow */}
            <div className="mt-4 flex items-center gap-1 text-xs font-medium text-primary">
              <span>Abrir</span>
              <ArrowRight className="w-3.5 h-3.5" />
            </div>
          </Link>
        ))}

        {hasRole('ADMIN') && (
          <Link
            href="/admin/users"
            className="app-card group relative flex flex-col rounded-2xl p-5 transition-colors hover:border-primary/40 sm:p-6"
          >
            <div className="mb-5 flex h-12 w-12 items-center justify-center rounded-xl bg-primary/10">
              <ShieldCheck className="h-7 w-7 text-primary" />
            </div>
            <h2 className="mb-2 text-lg font-bold text-foreground">{t('userManagement')}</h2>
            <p className="text-muted-foreground text-sm flex-1 leading-relaxed">{t('userManagementDesc')}</p>
            <div className="mt-4 flex items-center gap-1 text-xs font-medium text-primary">
              <span>Abrir</span>
              <ArrowRight className="w-3.5 h-3.5" />
            </div>
          </Link>
        )}
      </div>

      {!user && !loading && (
        <p className="mt-10 text-muted-foreground text-sm">
          <Link href="/login" className="text-primary hover:underline">{t('loginPrompt')}</Link> {t('loginPromptSuffix')}
        </p>
      )}
    </div>
  );
}
