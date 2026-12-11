import { NavLink, useLocation, useNavigate } from 'react-router-dom';
import { 
  LayoutDashboard, 
  BookOpen, 
  ListTodo, 
  Settings, 
  Users, 
  FileEdit,
  Scissors,
  Package,
  LogOut,
  ChevronLeft,
  ChevronRight,
  ChevronDown,
  Cpu,
  Target,
  ArrowLeftRight,
  Eye,
  EyeOff,
  CalendarCheck,
  Phone,
  Award,
  Megaphone,
  Bell,
  QrCode,
  CreditCard,
  Gift,
  ClipboardCheck,
  Video,
  MessageSquare,
  Bot,
  MapPin,
  Shield,
  Globe,
  ExternalLink,
  User,
} from 'lucide-react';
import { cn } from '@/lib/utils';
import { Logo } from '@/components/ui/Logo';
import React, { useEffect, useState } from 'react';
import { Button } from '@/components/ui/button';
import { supabase } from '@/integrations/supabase/client';
import { toast } from 'sonner';
import { useAuth } from '@/hooks/useAuth';
import { useIsNewAccount } from '@/hooks/useIsNewAccount';
import { useSupportUnreadCount } from '@/hooks/useSupportMessages';
import { SupportIconCount, SupportNewPill } from '@/components/layout/SupportUnreadMarker';
import { isMetaReviewer } from '@/lib/metaReviewerLanding';
import { canAccessSecondWebsite, myWebsiteMenuPath } from '@/lib/myWebsiteAccess';


import { Switch } from '@/components/ui/switch';
import {
  Collapsible,
  CollapsibleContent,
  CollapsibleTrigger,
} from '@/components/ui/collapsible';
import { useChecklistLists } from '@/hooks/useChecklistLists';
import { Level1CertModal } from '@/components/certification/Level1CertModal';
import { OPEN_LEVEL_1_CERT_EVENT } from '@/lib/level1CertNavigation';
import { ViewSwitcher } from '@/components/layout/ViewSwitcher';
import { useTrainingGamesUnlocked } from '@/hooks/useTrainingGamesUnlocked';
import {
  AlertDialog,
  AlertDialogAction,
  AlertDialogCancel,
  AlertDialogContent,
  AlertDialogDescription,
  AlertDialogFooter,
  AlertDialogHeader,
  AlertDialogTitle,
} from '@/components/ui/alert-dialog';

interface NavItemProps {
  to: string;
  icon: React.ComponentType<{ className?: string }>;
  label: string;
  collapsed: boolean;
  dataTour?: string;
}

function NavItem({ to, icon: Icon, label, collapsed, dataTour }: NavItemProps) {
  const location = useLocation();
  const isActive = to === '/dashboard#profile' ? location.pathname === '/dashboard' && location.hash === '#profile'
    : (location.pathname === to || location.pathname.startsWith(to + '/')) && !(to === '/dashboard' && location.hash === '#profile');

  return (
    <NavLink
      to={to}
      data-tour={dataTour}
      className={cn(
        'flex items-center gap-3 px-4 py-3 rounded-lg transition-all duration-300 group relative',
        isActive 
          ? 'bg-primary/10 text-primary border border-primary/30 gold-glow-subtle' 
          : 'text-muted-foreground hover:text-foreground hover:bg-secondary/50 border border-transparent'
      )}
    >
      <Icon className={cn('w-5 h-5 flex-shrink-0 transition-all', isActive && 'text-primary')} />
      {!collapsed && (
        <span className="font-medium text-sm">{label}</span>
      )}
      {isActive && (
        <div className="absolute left-0 top-1/2 -translate-y-1/2 w-1 h-8 gold-gradient rounded-r-full" />
      )}
    </NavLink>
  );
}

interface ExpandableNavItemProps {
  icon: React.ComponentType<{ className?: string }>;
  label: string;
  collapsed: boolean;
  children: React.ReactNode;
  defaultOpen?: boolean;
  forceOpen?: boolean;
  /** Unread team Support replies (Get Support only). */
  supportUnreadCount?: number;
}

function ExpandableNavItem({ icon: Icon, label, collapsed, children, defaultOpen = false, forceOpen = false, supportUnreadCount = 0 }: ExpandableNavItemProps) {
  const [openState, setIsOpen] = useState(defaultOpen);
  const isOpen = forceOpen || openState;
  const location = useLocation();
  const isChildActive = React.Children.toArray(children).some((child: any) => {
    const to = child?.props?.to;
    return to && (location.pathname === to || location.pathname.startsWith(to + '/'));
  });

  return (
    <Collapsible open={isOpen} onOpenChange={setIsOpen}>
      <CollapsibleTrigger
        className={cn(
          'flex items-center justify-between w-full px-4 py-3 rounded-lg transition-all duration-300 group relative',
          isChildActive 
            ? 'bg-primary/10 text-primary border border-primary/30 gold-glow-subtle' 
            : 'text-muted-foreground hover:text-foreground hover:bg-secondary/50 border border-transparent'
        )}
      >
        <div className="flex items-center gap-3">
          <span className="relative flex-shrink-0">
            <Icon className={cn('w-5 h-5 flex-shrink-0 transition-all', isChildActive && 'text-primary')} />
            {collapsed && <SupportIconCount count={supportUnreadCount} />}
          </span>
          {!collapsed && (
            <span className="font-medium text-sm">{label}</span>
          )}
        </div>
        {!collapsed && (
          <span className="flex items-center gap-2">
            <SupportNewPill count={supportUnreadCount} />
            <ChevronDown className={cn(
              'w-4 h-4 transition-transform duration-200',
              isOpen && 'rotate-180'
            )} />
          </span>
        )}
        {isChildActive && (
          <div className="absolute left-0 top-1/2 -translate-y-1/2 w-1 h-8 gold-gradient rounded-r-full" />
        )}
      </CollapsibleTrigger>
      {!collapsed && (
        <CollapsibleContent className="pl-4 mt-1 space-y-1">
          {children}
        </CollapsibleContent>
      )}
    </Collapsible>
  );
}

function SubNavItem({ to, icon: Icon, label, emphasize = false }: { to: string; icon: React.ComponentType<{ className?: string }>; label: string; emphasize?: boolean }) {
  const location = useLocation();
  const isActive = location.pathname === to || location.pathname.startsWith(to + '/');
  const isEmphasized = emphasize && isActive;

  return (
    <NavLink
      to={to}
      className={cn(
        'flex items-center gap-3 px-4 py-2.5 rounded-lg transition-all duration-300 group relative',
        isActive 
          ? 'bg-primary/10 text-primary border border-primary/30' 
          : 'text-muted-foreground hover:text-foreground hover:bg-secondary/50 border border-transparent',
        isEmphasized && 'bg-primary/20 border-primary/70 gold-glow-subtle'
      )}
    >
      <Icon className={cn('w-4 h-4 flex-shrink-0 transition-all', isActive && 'text-primary')} />
      <span className={cn('font-medium text-sm', isEmphasized && 'font-semibold')}>{label}</span>
      {isEmphasized && (
        <div className="absolute left-0 top-1/2 -translate-y-1/2 w-1 h-6 gold-gradient rounded-r-full" />
      )}
    </NavLink>
  );
}

function MessageSupportSubNavItem({ unreadCount }: { unreadCount: number }) {
  const location = useLocation();
  const to = '/support';
  const isActive = location.pathname === to || location.pathname.startsWith(to + '/');

  return (
    <NavLink
      to={to}
      className={cn(
        'flex items-center gap-3 px-4 py-2.5 rounded-lg transition-all duration-300 group relative',
        isActive
          ? 'bg-primary/10 text-primary border border-primary/30'
          : 'text-muted-foreground hover:text-foreground hover:bg-secondary/50 border border-transparent'
      )}
    >
      <MessageSquare className={cn('w-4 h-4 flex-shrink-0 transition-all', isActive && 'text-primary')} />
      <span className="font-medium text-sm flex-1">Message Support</span>
      {unreadCount > 0 && (
        <span className="flex h-5 min-w-5 items-center justify-center rounded-full bg-primary px-1.5 text-[11px] font-bold text-primary-foreground">
          {unreadCount}
        </span>
      )}
    </NavLink>
  );
}



function TrainingGamesSubNavItem({ collapsed }: { collapsed: boolean }) {
  const location = useLocation();
  const navigate = useNavigate();
  const { unlocked, passedQuizzes, totalQuizzes } = useTrainingGamesUnlocked();
  const [showDialog, setShowDialog] = useState(false);
  const to = '/training';
  const isActive = location.pathname === to || location.pathname.startsWith(to + '/');

  const handleClick = (e: React.MouseEvent) => {
    if (!unlocked) {
      e.preventDefault();
      setShowDialog(true);
    }
  };

  return (
    <>
      <NavLink
        to={to}
        onClick={handleClick}
        className={cn(
          'flex items-center gap-3 px-4 py-2.5 rounded-lg transition-all duration-300 group relative',
          isActive
            ? 'bg-primary/10 text-primary border border-primary/30'
            : 'text-muted-foreground hover:text-foreground hover:bg-secondary/50 border border-transparent',
          !unlocked && 'opacity-70'
        )}
      >
        <Target className={cn('w-4 h-4 flex-shrink-0 transition-all', isActive && 'text-primary')} />
        <span className="font-medium text-sm flex-1">Training Games</span>
        {!unlocked && totalQuizzes > 0 && (
          <span className="text-[10px] text-muted-foreground">{passedQuizzes}/{totalQuizzes}</span>
        )}
      </NavLink>
      <AlertDialog open={showDialog} onOpenChange={setShowDialog}>
        <AlertDialogContent>
          <AlertDialogHeader>
            <AlertDialogTitle>Training Games</AlertDialogTitle>
            <AlertDialogDescription>
              Unlocks after all quizzes in Hair System Training are completed.
              {totalQuizzes > 0 && (
                <span className="block mt-2 text-sm">
                  Progress: {passedQuizzes} / {totalQuizzes} quizzes passed
                </span>
              )}
            </AlertDialogDescription>
          </AlertDialogHeader>
          <AlertDialogFooter>
            <AlertDialogCancel onClick={() => setShowDialog(false)}>Close</AlertDialogCancel>
            <AlertDialogAction onClick={() => { setShowDialog(false); navigate('/training'); }}>
              Go to Training Games
            </AlertDialogAction>
          </AlertDialogFooter>
        </AlertDialogContent>
      </AlertDialog>
    </>
  );
}


interface SidebarProps {
  isAdminView?: boolean;
}

export function Sidebar({ isAdminView = false }: SidebarProps) {
  const [collapsed, setCollapsed] = useState(false);
  const [isCertModalOpen, setIsCertModalOpen] = useState(false);

  useEffect(() => {
    const openCert = () => setIsCertModalOpen(true);
    window.addEventListener(OPEN_LEVEL_1_CERT_EVENT, openCert);
    return () => window.removeEventListener(OPEN_LEVEL_1_CERT_EVENT, openCert);
  }, []);
  const navigate = useNavigate();
  const location = useLocation();
  const { user, isAdmin: userIsAdmin, isAdminModeActive, toggleAdminMode, isManufacturer } = useAuth();
  const { data: supportUnreadCount = 0 } = useSupportUnreadCount();
  const reviewerOnAds = isMetaReviewer(user) && (location.pathname === '/ads' || location.pathname.startsWith('/ads/'));
  const isNewAccount = useIsNewAccount();
  const { unlocked: allQuizzesPassed } = useTrainingGamesUnlocked();
  const restrictNav = isNewAccount && !allQuizzesPassed;

  
  // Detect if we're currently in the manufacturer/supplier view
  // Only the supplier order page uses the supplier menu; manufacturers also get the member menu elsewhere.
  const isManufacturerView = location.pathname === '/newtimes';
  
  const { data: checklistLists = [] } = useChecklistLists();
  const websiteMenuPath = myWebsiteMenuPath(user?.id);

  const handleSignOut = async () => {
    try {
      await supabase.auth.signOut();
      toast.success('Signed out successfully');
      navigate('/login');
    } catch (error: any) {
      toast.error('Error signing out');
    }
  };

  const memberLinks = [
    { to: '/dashboard', icon: LayoutDashboard, label: 'Dashboard' },
    { to: '/courses', icon: BookOpen, label: 'Training' },
    { to: '/training', icon: Target, label: 'Training Games' },
  ];

  const adminLinks = [
    { to: '/admin', icon: LayoutDashboard, label: 'Overview' },
    { to: '/admin/orders', icon: Package, label: 'Order Management' },
    { to: '/admin/members', icon: Users, label: 'Members' },
    { to: '/admin/member-access', icon: Shield, label: 'Member Access' },
    { to: '/admin/courses', icon: FileEdit, label: 'Course Builder' },
    { to: '/admin/todos', icon: ListTodo, label: 'Todos Manager' },
    { to: '/admin/products', icon: Package, label: 'Products Manager' },
    { to: '/admin/templates', icon: Award, label: 'Template Submissions' },
    { to: '/admin/directory', icon: MapPin, label: 'Directory' },
    { to: '/admin/qr-codes', icon: QrCode, label: 'QR Codes' },
    { to: '/admin/support', icon: MessageSquare, label: 'Member Support' },
    { to: '/admin/feedback', icon: MessageSquare, label: 'Feedback' },
    { to: '/admin/access-log', icon: Shield, label: 'Access Log' },
    { to: '/admin/aion', icon: Bot, label: 'Aion Conversations' },
    { to: '/admin/ads', icon: Megaphone, label: 'Ads Manager' },
    { to: '/admin/notifications', icon: Bell, label: 'Push Notifications' },
    { to: '/admin/affiliates', icon: Users, label: 'Affiliates' },
  ];

  const links = isAdminView ? adminLinks : memberLinks;

  return (
    <aside 
      className={cn(
        'h-screen bg-sidebar border-r border-sidebar-border flex flex-col transition-all duration-300 relative',
        collapsed ? 'w-20' : 'w-64'
      )}
    >
      {/* Subtle gradient overlay */}
      <div className="absolute inset-0 bg-gradient-to-b from-primary/5 via-transparent to-transparent pointer-events-none" />
      
      {/* Logo */}
      <div className="p-6 border-b border-sidebar-border relative z-10">
        {collapsed ? (
          <div className="w-10 h-10 gold-gradient rounded-lg flex items-center justify-center gold-glow-subtle">
            <span className="text-primary-foreground font-display font-bold text-lg">BL</span>
          </div>
        ) : (
          <Logo />
        )}
      </div>

      {/* System status - hide in manufacturer view */}
      {!collapsed && !isManufacturerView && (
        <div className="px-6 py-4 border-b border-sidebar-border relative z-10">
          <div className="flex items-center gap-2 text-xs text-muted-foreground">
            <Cpu className="w-3.5 h-3.5 text-primary" />
            <span className="uppercase tracking-wider">System Status</span>
          </div>
          <div className="flex items-center gap-2 mt-2">
            <div className="relative w-2 h-2">
              <div className="relative w-2 h-2 bg-green-500 rounded-full" />
            </div>
            <span className="text-xs text-green-500 font-medium">All Systems Operational</span>
          </div>
        </div>
      )}

      {/* Navigation */}
      <nav className="flex-1 p-4 space-y-2 relative z-10">
        <div className="text-xs text-muted-foreground uppercase tracking-wider px-4 mb-3">
          {!collapsed && 'Navigation'}
        </div>
        {isManufacturerView ? (
          <>
            <NavItem to="/newtimes" icon={Package} label="Orders" collapsed={collapsed} />
            {isManufacturer && !userIsAdmin && <NavItem to="/dashboard" icon={LayoutDashboard} label="Member Dashboard" collapsed={collapsed} />}
          </>
        ) : isAdminView ? (
          links.map((link) => (
            <NavItem key={link.to} {...link} collapsed={collapsed} />
          ))
        ) : (
          <>
            {isManufacturer && !userIsAdmin && <NavItem to="/newtimes" icon={Package} label="Supplier Orders" collapsed={collapsed} />}
            <NavItem to="/dashboard" icon={LayoutDashboard} label="Dashboard" collapsed={collapsed} />
            <NavItem to="/courses" icon={BookOpen} label="Training" collapsed={collapsed} />
            <TrainingGamesSubNavItem collapsed={collapsed} />

            <ExpandableNavItem icon={ClipboardCheck} label="Checklists" collapsed={collapsed}>
              {checklistLists
                .filter(list => !list.title.toLowerCase().includes('consultation'))
                .map(list => (
                  <SubNavItem key={list.id} to={`/checklist/${list.id}`} icon={ClipboardCheck} label={list.title} />
                ))}
            </ExpandableNavItem>

            <ExpandableNavItem icon={Megaphone} label="Growth Tools" collapsed={collapsed} defaultOpen forceOpen={reviewerOnAds}>
              <SubNavItem to="/marketing" icon={Megaphone} label="AI Social Media" />
              <SubNavItem to="/social-media-post" icon={Megaphone} label="Content Library" />
              <SubNavItem to="/my-links" icon={CreditCard} label="My Links" />
              <SubNavItem to="/ads" icon={Megaphone} label="Ads" emphasize={reviewerOnAds} />
              <SubNavItem to="/business-card" icon={CreditCard} label="Digital Business Card" />
              {websiteMenuPath && <SubNavItem to={websiteMenuPath} icon={Globe} label="My Website" />}
              {canAccessSecondWebsite(user?.email, userIsAdmin) && <SubNavItem to="/my-website?second=1" icon={Globe} label="Build Website" />}
            </ExpandableNavItem>

            <ExpandableNavItem icon={Package} label="Order Hair & Products" collapsed={collapsed}>
              <SubNavItem to="/order-hair-system" icon={Scissors} label="Order Hair System" />
              <SubNavItem to="/request-custom-order" icon={FileEdit} label="Request Custom Order" />
              <a
                href="https://thebarberlaunch.com/womens-hair"
                target="_blank"
                rel="noopener noreferrer"
                className="flex items-center gap-3 rounded-lg border border-transparent px-4 py-2.5 text-muted-foreground transition-all duration-300 hover:bg-secondary/50 hover:text-foreground"
              >
                <ExternalLink className="h-4 w-4 flex-shrink-0" />
                <span className="text-sm font-medium">Women's Hair Catalogue</span>
              </a>
              <SubNavItem to="/products" icon={Package} label="Browse Products" />
              <SubNavItem to="/orders" icon={Package} label="Order Receipts" />
              <SubNavItem to="/billing" icon={CreditCard} label="Billing" />
            </ExpandableNavItem>

            {/* Level 1 Cert Button */}
            <button
              onClick={() => setIsCertModalOpen(true)}
              className={cn(
                'flex items-center gap-3 px-4 py-3 rounded-lg transition-all duration-300 group relative w-full',
                'text-muted-foreground hover:text-foreground hover:bg-secondary/50 border border-transparent'
              )}
            >
              <Award className="w-5 h-5 flex-shrink-0 transition-all" />
              {!collapsed && (
                <span className="font-medium text-sm">Level 1 Cert</span>
              )}
            </button>

            <ExpandableNavItem icon={CreditCard} label="Bonus Earnings" collapsed={collapsed}>
              <SubNavItem to="/affiliates" icon={Users} label="Affiliate Program" />
              <SubNavItem to="/content-rewards" icon={Users} label="Content Rewards" />
            </ExpandableNavItem>

            <div className="my-2 border-t border-sidebar-border" />

            <NavItem to="/dashboard#profile" icon={User} label="My Profile" collapsed={collapsed} />
            <ExpandableNavItem icon={Phone} label="Get Support" collapsed={collapsed} supportUnreadCount={supportUnreadCount}>
              <SubNavItem to="/schedule-call" icon={CalendarCheck} label="Schedule a 1-on-1 Call" />
              <SubNavItem to="/aion" icon={Bot} label="Ask Aion AI" />
              <MessageSupportSubNavItem unreadCount={supportUnreadCount} />
            </ExpandableNavItem>
          </>
        )}
        
        {/* View Switcher for admins */}
        {userIsAdmin && isAdminModeActive && (
          <ViewSwitcher collapsed={collapsed} isAdminView={isAdminView} />
        )}
      </nav>

      {/* Footer */}
      <div className="p-4 border-t border-sidebar-border space-y-2 relative z-10">
        {/* Admin Mode Toggle - hide when in manufacturer view */}
        {userIsAdmin && !isManufacturerView && !collapsed && (
          <div className="flex items-center justify-between px-4 py-2 rounded-lg bg-primary/5 border border-primary/20">
            <div className="flex items-center gap-2">
              {isAdminModeActive ? (
                <Eye className="w-4 h-4 text-primary" />
              ) : (
                <EyeOff className="w-4 h-4 text-muted-foreground" />
              )}
              <span className="text-xs font-medium">
                {isAdminModeActive ? 'Admin Mode' : 'User Mode'}
              </span>
            </div>
            <Switch 
              checked={isAdminModeActive} 
              onCheckedChange={toggleAdminMode}
              className="scale-75"
            />
          </div>
        )}
        {userIsAdmin && !isManufacturerView && collapsed && (
          <Button
            variant="ghost"
            size="sm"
            onClick={toggleAdminMode}
            className={cn(
              "w-full justify-center",
              isAdminModeActive ? "text-primary" : "text-muted-foreground"
            )}
            title={isAdminModeActive ? 'Admin Mode ON' : 'User Mode'}
          >
            {isAdminModeActive ? <Eye className="w-5 h-5" /> : <EyeOff className="w-5 h-5" />}
          </Button>
        )}
        
        {!isManufacturerView && (
          <Button
            variant="ghost"
            size="sm"
            onClick={() => setCollapsed(!collapsed)}
            className="w-full justify-center text-muted-foreground hover:text-foreground hover:bg-secondary/50"
          >
            {collapsed ? <ChevronRight className="w-5 h-5" /> : <ChevronLeft className="w-5 h-5" />}
          </Button>
        )}
        
        <button 
          onClick={handleSignOut}
          className={cn(
            'flex items-center gap-3 px-4 py-3 rounded-lg w-full transition-all duration-300',
            'text-muted-foreground hover:text-destructive hover:bg-destructive/10 border border-transparent hover:border-destructive/30'
          )}
        >
          <LogOut className="w-5 h-5" />
          {!collapsed && <span className="font-medium text-sm">Sign Out</span>}
        </button>
      </div>
      
      {/* Level 1 Cert Modal */}
      <Level1CertModal 
        isOpen={isCertModalOpen} 
        onClose={() => setIsCertModalOpen(false)} 
      />
    </aside>
  );
}
