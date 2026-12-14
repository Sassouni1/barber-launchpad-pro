import { NavLink, useNavigate, useLocation } from 'react-router-dom';
import { useState, useEffect, useRef } from 'react';
import { revealInScrollParent } from '@/lib/revealInScroll';
import { Bot, CreditCard, Menu, ChevronDown, ChevronRight, CalendarCheck, Award } from 'lucide-react';
import { 
  LayoutDashboard, 
  BookOpen, 
  ListTodo, 
  Scissors,
  Package,
  Target,
  LogOut,
  Users,
  FileEdit,
  Phone,
  Megaphone,
  Globe,
  Eye,
  Shield,
  Factory,
  User,
  ExternalLink,
  ClipboardCheck,
  MapPin,
  MessageSquare,
} from 'lucide-react';
import { cn } from '@/lib/utils';
import { supabase } from '@/integrations/supabase/client';
import { toast } from 'sonner';
import { useAuth } from '@/hooks/useAuth';
import { useIsNewAccount } from '@/hooks/useIsNewAccount';
import { useSupportUnreadCount } from '@/hooks/useSupportMessages';
import { SupportNewPill } from '@/components/layout/SupportUnreadMarker';
import { useTrainingGamesUnlocked } from '@/hooks/useTrainingGamesUnlocked';
import { useChecklistLists } from '@/hooks/useChecklistLists';
import { isMetaReviewer, markReviewerMenuShown, shouldAutoOpenReviewerMenu } from '@/lib/metaReviewerLanding';
import { canAccessSecondWebsite, myWebsiteMenuPath } from '@/lib/myWebsiteAccess';
import {
  Dialog,
  DialogContent,
  DialogHeader,
  DialogTitle,
} from '@/components/ui/dialog';
import { Input } from '@/components/ui/input';
import { Avatar, AvatarFallback, AvatarImage } from '@/components/ui/avatar';
import { ScrollArea } from '@/components/ui/scroll-area';
import { useQuery } from '@tanstack/react-query';
import {
  Sheet,
  SheetContent,
  SheetHeader,
  SheetTitle,
  SheetTrigger,
  SheetClose,
} from '@/components/ui/sheet';
import {
  Collapsible,
  CollapsibleContent,
  CollapsibleTrigger,
} from '@/components/ui/collapsible';
import { Logo } from '@/components/ui/Logo';
import { Level1CertModal } from '@/components/certification/Level1CertModal';
import { OPEN_LEVEL_1_CERT_EVENT } from '@/lib/level1CertNavigation';
import { LanguageToggle } from '@/lib/i18n/LocaleProvider';
import { MOBILE_NAV_OPEN_ATTR } from '@/lib/aionAssistantPaths';

interface MobileNavProps {
  isAdminView?: boolean;
}

function useMobileMembers() {
  return useQuery({
    queryKey: ['mobile-view-members'],
    queryFn: async () => {
      const { data, error } = await supabase
        .from('profiles')
        .select('id, email, full_name, avatar_url')
        .order('full_name', { ascending: true });
      if (error) throw error;
      return data || [];
    },
  });
}

function NavRow({ to, icon: Icon, label, onClick, dataTour }: { to: string; icon: React.ComponentType<{ className?: string }>; label: string; onClick?: () => void; dataTour?: string }) {
  const location = useLocation();
  return (
    <NavLink
      to={to}
      data-tour={dataTour}
      onClick={onClick}
      className={({ isActive }) => {
        const active = to === '/dashboard#profile' ? location.pathname === '/dashboard' && location.hash === '#profile'
          : to === '/dashboard' ? isActive && location.hash !== '#profile' : isActive;
        return cn(
          'flex items-center gap-3 w-full px-3 py-3 rounded-xl transition-all text-sm font-medium',
          active
            ? 'bg-primary/10 text-primary'
            : 'text-muted-foreground hover:text-foreground hover:bg-secondary/50'
        );
      }}
    >
      <Icon className="w-5 h-5" />
      <span>{label}</span>
    </NavLink>
  );
}

export function MobileNav({ isAdminView = false }: MobileNavProps) {
  const navigate = useNavigate();
  const location = useLocation();
  const { user, isAdmin: userIsAdmin, isManufacturer } = useAuth();
  const reviewerOnAds = isMetaReviewer(user) && location.pathname === '/ads';
  const isNewAccount = useIsNewAccount();
  const { data: supportUnreadCount = 0 } = useSupportUnreadCount();
  const { unlocked: allQuizzesPassed } = useTrainingGamesUnlocked();
  const websiteMenuPath = myWebsiteMenuPath(user?.id);
  const restrictNav = isNewAccount && !allQuizzesPassed;

  
  // Only the supplier order page uses the supplier menu; manufacturers also get the member menu elsewhere.
  const isManufacturerView = location.pathname === '/newtimes';
  const [viewOpen, setViewOpen] = useState(false);
  const [isCertModalOpen, setIsCertModalOpen] = useState(false);
  const [memberPickerOpen, setMemberPickerOpen] = useState(false);
  const [memberSearch, setMemberSearch] = useState('');
  const [impersonating, setImpersonating] = useState<string | null>(null);
  const { data: members = [], isLoading } = useMobileMembers();
  const [menuOpen, setMenuOpen] = useState(false);

  // While the menu is open, the floating Aion assistant hides so it cannot cover menu rows.
  useEffect(() => {
    if (!menuOpen) return;
    document.body.setAttribute(MOBILE_NAV_OPEN_ATTR, 'true');
    return () => document.body.removeAttribute(MOBILE_NAV_OPEN_ATTR);
  }, [menuOpen]);

  useEffect(() => {
    const openCert = () => {
      if (!window.matchMedia('(max-width: 767px)').matches) return;
      setMenuOpen(false);
      setIsCertModalOpen(true);
    };
    window.addEventListener(OPEN_LEVEL_1_CERT_EVENT, openCert);
    return () => window.removeEventListener(OPEN_LEVEL_1_CERT_EVENT, openCert);
  }, []);

  const [checklistsOpen, setChecklistsOpen] = useState(false);
  const [productsOpen, setProductsOpen] = useState(false);
  const [marketingOpen, setMarketingOpen] = useState(false);
  const [bonusEarningsOpen, setBonusEarningsOpen] = useState(false);
  const [supportOpen, setSupportOpen] = useState(false);
  const supportSectionRef = useRef<HTMLDivElement>(null);
  // Opening Get Support near the bottom of the menu: scroll the menu (not the page) so all choices show.
  const handleSupportOpenChange = (open: boolean) => {
    setSupportOpen(open);
    if (open) requestAnimationFrame(() => requestAnimationFrame(() => revealInScrollParent(supportSectionRef.current)));
  };
  const { data: checklistLists = [] } = useChecklistLists();

  // Meta reviewer only: keep Growth Tools expanded on /ads, and open the menu
  // once on the first narrow-screen landing after sign-in. Dismissal is normal.
  useEffect(() => {
    if (reviewerOnAds) setMarketingOpen(true);
  }, [reviewerOnAds]);

  useEffect(() => {
    const storage = typeof window !== 'undefined' ? window.sessionStorage : null;
    if (!user || !shouldAutoOpenReviewerMenu({ user, pathname: location.pathname, state: location.state, storage })) return;
    // Marked shown on first landing (any width) so refresh/back never reopens it.
    markReviewerMenuShown(user.id, storage);
    if (!window.matchMedia('(max-width: 767px)').matches) return;
    setMarketingOpen(true);
    setMenuOpen(true);
  }, [user, location.pathname, location.state]);

  const handleSignOut = async () => {
    try {
      await supabase.auth.signOut();
      toast.success('Signed out successfully');
      navigate('/login');
    } catch (error: any) {
      toast.error('Error signing out');
    }
  };

  const filteredMembers = members.filter(m =>
    m.full_name?.toLowerCase().includes(memberSearch.toLowerCase()) ||
    m.email?.toLowerCase().includes(memberSearch.toLowerCase())
  );

  const handleImpersonate = async (userId: string, name: string) => {
    setImpersonating(userId);
    try {
      const { data, error } = await supabase.functions.invoke('impersonate-user', {
        body: { target_user_id: userId },
      });
      if (error) throw error;
      if (!data?.access_token || !data?.refresh_token) {
        throw new Error(data?.error || 'Invalid response from server');
      }

      const { error: sessionError } = await supabase.auth.setSession({
        access_token: data.access_token,
        refresh_token: data.refresh_token,
      });
      if (sessionError) throw sessionError;

      toast.success(`Switching to ${name}...`);
      setMemberPickerOpen(false);

      // Reload the member-facing app so every query picks up the new session.
      window.location.href = '/dashboard';
    } catch (err: any) {
      toast.error(err.message || 'Failed to view as user');
    } finally {
      setImpersonating(null);
    }
  };

  const closeMenu = () => setMenuOpen(false);

  // Allow guided walkthroughs to open the mobile menu.
  useEffect(() => {
    const handler = () => setMenuOpen(true);
    window.addEventListener('tour:open-mobile-menu', handler);
    return () => window.removeEventListener('tour:open-mobile-menu', handler);
  }, []);


  const adminLinks = [
    { to: '/admin', icon: LayoutDashboard, label: 'Overview' },
    { to: '/admin/orders', icon: Package, label: 'Order Management' },
    { to: '/admin/members', icon: Users, label: 'Members' },
    { to: '/admin/member-access', icon: Shield, label: 'Member Access' },
    { to: '/admin/support', icon: MessageSquare, label: 'Member Support' },
    { to: '/admin/courses', icon: FileEdit, label: 'Courses' },
    { to: '/admin/todos', icon: ListTodo, label: 'Todos' },
    { to: '/admin/products', icon: Package, label: 'Products' },
    { to: '/admin/directory', icon: MapPin, label: 'Specialist Directory' },
    { to: '/admin/access-log', icon: Shield, label: 'Access Log' },
    { to: '/admin/affiliates', icon: Users, label: 'Affiliates' },
  ];

  const currentViewLabel = isAdminView ? 'Admin' : 'Member';

  // Manufacturer-only (non-admin): show minimal top bar
  if (isManufacturerView) {
    return (
      <>
        <div className="md:hidden bg-background/95 backdrop-blur-sm border-b border-border px-4 h-14 flex items-center justify-between">
          <Sheet open={menuOpen} onOpenChange={setMenuOpen}>
            <SheetTrigger asChild>
              <button className="p-2 rounded-lg hover:bg-secondary/50 transition-colors">
                <Menu className="w-6 h-6" />
              </button>
            </SheetTrigger>
            <SheetContent side="left" className="w-[280px] p-0 flex flex-col">
              <SheetHeader className="p-4 border-b border-border">
                <SheetTitle className="text-left">
                  <Logo size="sm" />
                </SheetTitle>
              </SheetHeader>
              <div className="flex-1 overflow-auto p-4 space-y-2">
                <NavRow to="/newtimes" icon={Package} label="Orders" onClick={closeMenu} />
                {isManufacturer && !userIsAdmin && <NavRow to="/dashboard" icon={LayoutDashboard} label="Member Dashboard" onClick={closeMenu} />}
                {userIsAdmin && (
                  <>
                    <div className="border-t border-border my-2" />
                    <p className="text-xs font-semibold text-muted-foreground uppercase tracking-wider px-3 mb-1">Switch View</p>
                    <button
                      onClick={() => { closeMenu(); navigate('/admin'); }}
                      className="flex items-center gap-3 w-full px-3 py-3 rounded-xl transition-all text-sm font-medium text-muted-foreground hover:text-foreground hover:bg-secondary/50"
                    >
                      <Shield className="w-5 h-5" />
                      <span>Admin</span>
                    </button>
                    <button
                      onClick={() => { closeMenu(); navigate('/dashboard'); }}
                      className="flex items-center gap-3 w-full px-3 py-3 rounded-xl transition-all text-sm font-medium text-muted-foreground hover:text-foreground hover:bg-secondary/50"
                    >
                      <Users className="w-5 h-5" />
                      <span>Member</span>
                    </button>
                  </>
                )}
              </div>
              <div className="p-4 border-t border-border">
                <button
                  onClick={() => { closeMenu(); handleSignOut(); }}
                  className="flex items-center gap-3 w-full px-3 py-3 rounded-xl transition-all text-sm font-medium text-muted-foreground hover:text-destructive hover:bg-destructive/10"
                >
                  <LogOut className="w-5 h-5" />
                  <span>Sign Out</span>
                </button>
              </div>
            </SheetContent>
          </Sheet>
          <Logo size="sm" />
          <LanguageToggle className="px-2 py-1" />
        </div>

        <Dialog open={memberPickerOpen} onOpenChange={setMemberPickerOpen}>
          <DialogContent className="glass-card border-border/50 max-w-md">
            <DialogHeader>
              <DialogTitle className="font-display text-xl">View as Member</DialogTitle>
            </DialogHeader>
            <div className="space-y-4">
              <Input
                placeholder="Search by name or email..."
                value={memberSearch}
                onChange={(e) => setMemberSearch(e.target.value)}
                className="bg-secondary/50"
              />
              <ScrollArea className="h-72">
                {isLoading ? (
                  <p className="text-center text-muted-foreground py-8">Loading members...</p>
                ) : filteredMembers.length === 0 ? (
                  <p className="text-center text-muted-foreground py-8">No members found</p>
                ) : (
                  <div className="space-y-1">
                    {filteredMembers.map((member) => (
                      <button
                        key={member.id}
                        onClick={() => handleImpersonate(member.id, member.full_name || member.email || 'User')}
                        disabled={impersonating === member.id}
                        className="flex items-center gap-3 w-full px-3 py-2.5 rounded-lg text-sm text-foreground hover:bg-secondary/50 transition-all disabled:opacity-50"
                      >
                        <Avatar className="w-8 h-8">
                          <AvatarImage src={member.avatar_url || ''} />
                          <AvatarFallback className="text-xs">
                            {member.full_name?.charAt(0) || member.email?.charAt(0) || '?'}
                          </AvatarFallback>
                        </Avatar>
                        <div className="text-left flex-1 min-w-0">
                          <p className="font-medium truncate">{member.full_name || 'No Name'}</p>
                          <p className="text-xs text-muted-foreground truncate">{member.email}</p>
                        </div>
                        <ExternalLink className="w-3.5 h-3.5 text-muted-foreground flex-shrink-0" />
                      </button>
                    ))}
                  </div>
                )}
              </ScrollArea>
            </div>
          </DialogContent>
        </Dialog>
      </>
    );
  }

  return (
    <>
      {/* Mobile Top Bar */}
      <div className="md:hidden bg-background/95 backdrop-blur-sm border-b border-border px-4 h-14 flex items-center justify-between sticky top-0 z-40">
        <Sheet open={menuOpen} onOpenChange={setMenuOpen}>
          <SheetTrigger asChild>
            <button className="p-2 -ml-2 rounded-lg hover:bg-secondary/50 transition-colors">
              <Menu className="w-6 h-6" />
            </button>
          </SheetTrigger>
          <SheetContent side="left" className="w-[300px] sm:w-[340px] p-0 flex flex-col">
            <SheetHeader className="p-4 border-b border-border">
              <SheetTitle className="text-left">
                <Logo size="sm" />
              </SheetTitle>
            </SheetHeader>

            <ScrollArea className="flex-1">
              <div className="p-4 space-y-1">
                {!isAdminView && (
                  <>
                    {/* Member Links */}
                    {isManufacturer && !userIsAdmin && <NavRow to="/newtimes" icon={Package} label="Supplier Orders" onClick={closeMenu} />}
                    <NavRow to="/dashboard" icon={LayoutDashboard} label="Dashboard" onClick={closeMenu} />
                    <NavRow to="/courses" icon={BookOpen} label="Training" onClick={closeMenu} />
                    {!restrictNav && (
                      <NavRow to="/training" icon={Target} label="Training Games" onClick={closeMenu} />
                    )}

                    {/* Checklists */}
                    <Collapsible open={checklistsOpen} onOpenChange={setChecklistsOpen}>
                      <CollapsibleTrigger asChild>
                        <button
                          className={cn(
                            'flex items-center justify-between w-full px-3 py-3 rounded-xl transition-all text-sm font-medium',
                            location.pathname.startsWith('/checklist')
                              ? 'bg-primary/10 text-primary'
                              : 'text-muted-foreground hover:text-foreground hover:bg-secondary/50'
                          )}
                        >
                          <div className="flex items-center gap-3">
                            <ClipboardCheck className="w-5 h-5" />
                            <span>Checklists</span>
                          </div>
                          <ChevronDown className={cn('w-4 h-4 transition-transform', checklistsOpen && 'rotate-180')} />
                        </button>
                      </CollapsibleTrigger>
                      <CollapsibleContent className="pl-4 space-y-1 mt-1">
                        {checklistLists.filter(list => !list.title.toLowerCase().includes('consultation')).map((list) => (
                          <NavLink
                            key={list.id}
                            to={`/checklist/${list.id}`}
                            onClick={closeMenu}
                            className={({ isActive }) => cn(
                              'flex items-center gap-3 w-full px-3 py-2.5 rounded-lg text-sm transition-all',
                              isActive ? 'bg-primary/10 text-primary' : 'text-muted-foreground hover:text-foreground hover:bg-secondary/50'
                            )}
                          >
                            <ClipboardCheck className="w-4 h-4" />
                            <span className="font-medium">{list.title.replace(' Checklist', '')}</span>
                          </NavLink>
                        ))}
                      </CollapsibleContent>
                    </Collapsible>

                    {/* Growth Tools */}
                    <Collapsible open={marketingOpen} onOpenChange={setMarketingOpen}>
                      <CollapsibleTrigger asChild>
                        <button
                          className={cn(
                            'flex items-center justify-between w-full px-3 py-3 rounded-xl transition-all text-sm font-medium',
                            ['/marketing', '/social-media-post', '/my-links', '/ads', '/business-card', '/my-website', '/website'].some(p => location.pathname.startsWith(p))
                              ? 'bg-primary/10 text-primary'
                              : 'text-muted-foreground hover:text-foreground hover:bg-secondary/50'
                          )}
                        >
                          <div className="flex items-center gap-3">
                            <Megaphone className="w-5 h-5" />
                            <span>Growth Tools</span>
                          </div>
                          <ChevronDown className={cn('w-4 h-4 transition-transform', marketingOpen && 'rotate-180')} />
                        </button>
                      </CollapsibleTrigger>
                      <CollapsibleContent className="pl-4 space-y-1 mt-1">
                        <NavLink to="/marketing" onClick={closeMenu} className={({ isActive }) => cn('flex items-center gap-3 w-full px-3 py-2.5 rounded-lg text-sm transition-all', isActive ? 'bg-primary/10 text-primary' : 'text-muted-foreground hover:text-foreground hover:bg-secondary/50')}>
                          <Megaphone className="w-4 h-4" />
                          <span className="font-medium">AI Social Media</span>
                        </NavLink>
                        <NavLink to="/social-media-post" onClick={closeMenu} className={({ isActive }) => cn('flex items-center gap-3 w-full px-3 py-2.5 rounded-lg text-sm transition-all', isActive ? 'bg-primary/10 text-primary' : 'text-muted-foreground hover:text-foreground hover:bg-secondary/50')}>
                          <Megaphone className="w-4 h-4" />
                          <span className="font-medium">Content Library</span>
                        </NavLink>
                        <NavLink to="/my-links" onClick={closeMenu} className={({ isActive }) => cn('flex items-center gap-3 w-full px-3 py-2.5 rounded-lg text-sm transition-all', isActive ? 'bg-primary/10 text-primary' : 'text-muted-foreground hover:text-foreground hover:bg-secondary/50')}>
                          <CreditCard className="w-4 h-4" />
                          <span className="font-medium">My Links</span>
                        </NavLink>
                        <NavLink to="/ads" onClick={closeMenu} className={({ isActive }) => cn('flex items-center gap-3 w-full px-3 py-2.5 rounded-lg text-sm transition-all', isActive ? 'bg-primary/10 text-primary' : 'text-muted-foreground hover:text-foreground hover:bg-secondary/50', isActive && reviewerOnAds && 'relative bg-primary/20 border border-primary/70 gold-glow-subtle font-semibold')}>
                          <Megaphone className="w-4 h-4" />
                          <span className="font-medium">Ads</span>
                          {reviewerOnAds && (
                            <span className="absolute left-0 top-1/2 -translate-y-1/2 w-1 h-6 gold-gradient rounded-r-full" />
                          )}
                        </NavLink>
                        <NavLink to="/business-card" onClick={closeMenu} className={({ isActive }) => cn('flex items-center gap-3 w-full px-3 py-2.5 rounded-lg text-sm transition-all', isActive ? 'bg-primary/10 text-primary' : 'text-muted-foreground hover:text-foreground hover:bg-secondary/50')}>
                          <CreditCard className="w-4 h-4" />
                          <span className="font-medium">Digital Business Card</span>
                        </NavLink>
                        {websiteMenuPath && <NavRow to={websiteMenuPath} icon={Globe} label="My Website" onClick={closeMenu} />}
                        {canAccessSecondWebsite(user?.email, userIsAdmin) && <NavRow to="/my-website?second=1" icon={Globe} label="Build Website" onClick={closeMenu} />}
                      </CollapsibleContent>
                    </Collapsible>

                    {/* Order Hair & Products */}
                    <Collapsible open={productsOpen} onOpenChange={setProductsOpen}>
                      <CollapsibleTrigger asChild>
                        <button
                          className={cn(
                            'flex items-center justify-between w-full px-3 py-3 rounded-xl transition-all text-sm font-medium',
                            ['/products', '/products/color-ring', '/order-hair-system', '/request-custom-order', '/orders', '/billing'].includes(location.pathname)
                              ? 'bg-primary/10 text-primary'
                              : 'text-muted-foreground hover:text-foreground hover:bg-secondary/50'
                          )}
                        >
                          <div className="flex items-center gap-3">
                            <Package className="w-5 h-5" />
                            <span>Order Hair & Products</span>
                          </div>
                          <ChevronDown className={cn('w-4 h-4 transition-transform', productsOpen && 'rotate-180')} />
                        </button>
                      </CollapsibleTrigger>
                      <CollapsibleContent className="pl-4 space-y-1 mt-1">
                        <NavLink to="/order-hair-system" onClick={closeMenu} className={({ isActive }) => cn('flex items-center gap-3 w-full px-3 py-2.5 rounded-lg text-sm transition-all', isActive ? 'bg-primary/10 text-primary' : 'text-muted-foreground hover:text-foreground hover:bg-secondary/50')}>
                          <Scissors className="w-4 h-4" />
                          <span className="font-medium">Order Hair System</span>
                        </NavLink>
                        <NavLink to="/request-custom-order" onClick={closeMenu} className={({ isActive }) => cn('flex items-center gap-3 w-full px-3 py-2.5 rounded-lg text-sm transition-all', isActive ? 'bg-primary/10 text-primary' : 'text-muted-foreground hover:text-foreground hover:bg-secondary/50')}>
                          <FileEdit className="w-4 h-4" />
                          <span className="font-medium">Request Custom Order</span>
                        </NavLink>
                        <a href="https://thebarberlaunch.com/womens-hair" target="_blank" rel="noopener noreferrer" onClick={closeMenu} className="flex items-center gap-3 w-full rounded-lg px-3 py-2.5 text-sm text-muted-foreground transition-all hover:bg-secondary/50 hover:text-foreground">
                          <ExternalLink className="w-4 h-4" />
                          <span className="font-medium">Women's Hair Catalogue</span>
                        </a>
                        <NavLink to="/products" onClick={closeMenu} className={({ isActive }) => cn('flex items-center gap-3 w-full px-3 py-2.5 rounded-lg text-sm transition-all', isActive ? 'bg-primary/10 text-primary' : 'text-muted-foreground hover:text-foreground hover:bg-secondary/50')}>
                          <Package className="w-4 h-4" />
                          <span className="font-medium">Browse Products</span>
                        </NavLink>
                        <NavLink to="/orders" onClick={closeMenu} className={({ isActive }) => cn('flex items-center gap-3 w-full px-3 py-2.5 rounded-lg text-sm transition-all', isActive ? 'bg-primary/10 text-primary' : 'text-muted-foreground hover:text-foreground hover:bg-secondary/50')}>
                          <Package className="w-4 h-4" />
                          <span className="font-medium">Order Receipts</span>
                        </NavLink>
                        <NavLink to="/billing" onClick={closeMenu} className={({ isActive }) => cn('flex items-center gap-3 w-full px-3 py-2.5 rounded-lg text-sm transition-all', isActive ? 'bg-primary/10 text-primary' : 'text-muted-foreground hover:text-foreground hover:bg-secondary/50')}>
                          <CreditCard className="w-4 h-4" />
                          <span className="font-medium">Billing</span>
                        </NavLink>
                      </CollapsibleContent>
                    </Collapsible>

                    {/* Level 1 Cert */}
                    <button
                      onClick={() => { setIsCertModalOpen(true); closeMenu(); }}
                      className={cn(
                        'flex items-center gap-3 w-full px-3 py-3 rounded-xl transition-all text-sm font-medium',
                        'text-muted-foreground hover:text-foreground hover:bg-secondary/50'
                      )}
                    >
                      <Award className="w-5 h-5" />
                      <span>Level 1 Cert</span>
                    </button>

                    {/* Bonus Earnings — top-level, sibling of Growth Tools */}
                    <Collapsible open={bonusEarningsOpen} onOpenChange={setBonusEarningsOpen}>
                      <CollapsibleTrigger asChild>
                        <button
                          className={cn(
                            'flex items-center justify-between w-full px-3 py-3 rounded-xl transition-all text-sm font-medium',
                            ['/affiliates', '/content-rewards'].some(p => location.pathname.startsWith(p))
                              ? 'bg-primary/10 text-primary'
                              : 'text-muted-foreground hover:text-foreground hover:bg-secondary/50'
                          )}
                        >
                          <div className="flex items-center gap-3">
                            <CreditCard className="w-5 h-5" />
                            <span>Bonus Earnings</span>
                          </div>
                          <ChevronDown className={cn('w-4 h-4 transition-transform', bonusEarningsOpen && 'rotate-180')} />
                        </button>
                      </CollapsibleTrigger>
                      <CollapsibleContent className="pl-4 space-y-1 mt-1">
                        <NavLink to="/affiliates" onClick={closeMenu} className={({ isActive }) => cn('flex items-center gap-3 w-full px-3 py-2.5 rounded-lg text-sm transition-all', isActive ? 'bg-primary/10 text-primary' : 'text-muted-foreground hover:text-foreground hover:bg-secondary/50')}>
                          <CreditCard className="w-4 h-4" />
                          <span className="font-medium">Affiliate Program</span>
                        </NavLink>
                        <NavLink to="/content-rewards" onClick={closeMenu} className={({ isActive }) => cn('flex items-center gap-3 w-full px-3 py-2.5 rounded-lg text-sm transition-all', isActive ? 'bg-primary/10 text-primary' : 'text-muted-foreground hover:text-foreground hover:bg-secondary/50')}>
                          <CreditCard className="w-4 h-4" />
                          <span className="font-medium">Content Rewards</span>
                        </NavLink>
                      </CollapsibleContent>
                    </Collapsible>

                    <NavRow to="/dashboard#profile" icon={User} label="My Profile" onClick={closeMenu} />

                    <div className="border-t border-border my-2" />

                    {/* Get Support */}
                    <Collapsible ref={supportSectionRef} open={supportOpen} onOpenChange={handleSupportOpenChange}>
                      <CollapsibleTrigger asChild>
                        <button
                          className={cn(
                            'flex items-center justify-between w-full px-3 py-3 rounded-xl transition-all text-sm font-medium',
                            ['/schedule-call', '/aion'].some(p => location.pathname.startsWith(p))
                              ? 'bg-primary/10 text-primary'
                              : 'text-muted-foreground hover:text-foreground hover:bg-secondary/50'
                          )}
                        >
                          <div className="flex items-center gap-3">
                            <Phone className="w-5 h-5" />
                            <span>Get Support</span>
                          </div>
                          <span className="flex items-center gap-2">
                            <SupportNewPill count={supportUnreadCount} />
                            <ChevronDown className={cn('w-4 h-4 transition-transform', supportOpen && 'rotate-180')} />
                          </span>
                        </button>
                      </CollapsibleTrigger>
                      <CollapsibleContent className="pl-4 space-y-1 mt-1">
                        <NavLink to="/schedule-call" onClick={closeMenu} className={({ isActive }) => cn('flex items-center gap-3 w-full px-3 py-2.5 rounded-lg text-sm transition-all', isActive ? 'bg-primary/10 text-primary' : 'text-muted-foreground hover:text-foreground hover:bg-secondary/50')}>
                          <CalendarCheck className="w-4 h-4" />
                          <span className="font-medium">Schedule a 1-on-1 Call</span>
                        </NavLink>
                        <NavLink to="/aion" onClick={closeMenu} className={({ isActive }) => cn('flex items-center gap-3 w-full px-3 py-2.5 rounded-lg text-sm transition-all', isActive ? 'bg-primary/10 text-primary' : 'text-muted-foreground hover:text-foreground hover:bg-secondary/50')}>
                          <Bot className="w-4 h-4" />
                          <span className="font-medium">Ask Aion AI</span>
                        </NavLink>
                        <NavLink to="/support" onClick={closeMenu} className={({ isActive }) => cn('flex items-center gap-3 w-full px-3 py-2.5 rounded-lg text-sm transition-all', isActive ? 'bg-primary/10 text-primary' : 'text-muted-foreground hover:text-foreground hover:bg-secondary/50')}>
                          <MessageSquare className="w-4 h-4" />
                          <span className="font-medium flex-1">Message Support</span>
                          {supportUnreadCount > 0 && (
                            <span className="flex h-5 min-w-5 items-center justify-center rounded-full bg-primary px-1.5 text-[11px] font-bold text-primary-foreground">
                              {supportUnreadCount}
                            </span>
                          )}
                        </NavLink>
                      </CollapsibleContent>
                    </Collapsible>
                  </>
                )}

                {isAdminView && adminLinks.map((link) => (
                  <NavRow key={link.to} to={link.to} icon={link.icon} label={link.label} onClick={closeMenu} />
                ))}
              </div>
            </ScrollArea>

            {/* Bottom actions */}
            <div className="p-4 border-t border-border space-y-2">
              {userIsAdmin && (
                <Collapsible open={viewOpen} onOpenChange={setViewOpen}>
                  <CollapsibleTrigger asChild>
                    <button
                      className={cn(
                        'flex items-center justify-between w-full px-3 py-3 rounded-xl transition-all text-sm font-medium',
                        'border border-primary/30 bg-primary/10 text-primary'
                      )}
                    >
                      <div className="flex items-center gap-3">
                        <Eye className="w-5 h-5" />
                        <span>View: {currentViewLabel}</span>
                      </div>
                      <ChevronDown className={cn('w-4 h-4 transition-transform', viewOpen && 'rotate-180')} />
                    </button>
                  </CollapsibleTrigger>
                  <CollapsibleContent className="pl-4 space-y-1 mt-1">
                    <button
                      onClick={() => { closeMenu(); navigate('/admin'); }}
                      className={cn(
                        'flex items-center gap-3 w-full px-3 py-2.5 rounded-lg text-sm transition-all',
                        isAdminView ? 'bg-primary/10 text-primary' : 'text-muted-foreground hover:text-foreground hover:bg-secondary/50'
                      )}
                    >
                      <Shield className="w-4 h-4" />
                      <span className="font-medium">Admin</span>
                    </button>
                    <button
                      onClick={() => { closeMenu(); navigate('/dashboard'); }}
                      className={cn(
                        'flex items-center gap-3 w-full px-3 py-2.5 rounded-lg text-sm transition-all',
                        !isAdminView ? 'bg-primary/10 text-primary' : 'text-muted-foreground hover:text-foreground hover:bg-secondary/50'
                      )}
                    >
                      <Users className="w-4 h-4" />
                      <span className="font-medium">Member</span>
                      <span className="text-xs text-muted-foreground ml-auto">(general)</span>
                    </button>
                    <button
                      onClick={() => { closeMenu(); setMemberPickerOpen(true); }}
                      className="flex items-center gap-3 w-full px-3 py-2.5 rounded-lg text-sm text-muted-foreground hover:text-foreground hover:bg-secondary/50 transition-all pl-10"
                    >
                      <User className="w-4 h-4" />
                      <span className="font-medium">Specific Member</span>
                      <ExternalLink className="w-3 h-3 ml-auto" />
                    </button>
                    <div className="border-t border-border my-1" />
                    <button
                      onClick={() => { closeMenu(); navigate('/newtimes'); }}
                      className="flex items-center gap-3 w-full px-3 py-2.5 rounded-lg text-sm text-muted-foreground hover:text-foreground hover:bg-secondary/50 transition-all"
                    >
                      <Factory className="w-4 h-4" />
                      <span className="font-medium">Supplier</span>
                    </button>
                  </CollapsibleContent>
                </Collapsible>
              )}
              <button
                onClick={() => { closeMenu(); handleSignOut(); }}
                className="flex items-center gap-3 w-full px-3 py-3 rounded-xl transition-all text-sm font-medium text-muted-foreground hover:text-destructive hover:bg-destructive/10"
              >
                <LogOut className="w-5 h-5" />
                <span>Sign Out</span>
              </button>
            </div>
          </SheetContent>
        </Sheet>

        <Logo size="sm" />

        <LanguageToggle className="px-2 py-1" />
      </div>

      {/* Member Picker Dialog */}
      <Dialog open={memberPickerOpen} onOpenChange={setMemberPickerOpen}>
        <DialogContent className="glass-card border-border/50 max-w-md">
          <DialogHeader>
            <DialogTitle className="font-display text-xl">View as Member</DialogTitle>
          </DialogHeader>
          <div className="space-y-4">
            <Input
              placeholder="Search by name or email..."
              value={memberSearch}
              onChange={(e) => setMemberSearch(e.target.value)}
              className="bg-secondary/50"
            />
            <ScrollArea className="h-72">
              {isLoading ? (
                <p className="text-center text-muted-foreground py-8">Loading members...</p>
              ) : filteredMembers.length === 0 ? (
                <p className="text-center text-muted-foreground py-8">No members found</p>
              ) : (
                <div className="space-y-1">
                  {filteredMembers.map((member) => (
                    <button
                      key={member.id}
                      onClick={() => handleImpersonate(member.id, member.full_name || member.email || 'User')}
                      disabled={impersonating === member.id}
                      className="flex items-center gap-3 w-full px-3 py-2.5 rounded-lg text-sm text-foreground hover:bg-secondary/50 transition-all disabled:opacity-50"
                    >
                      <Avatar className="w-8 h-8">
                        <AvatarImage src={member.avatar_url || ''} />
                        <AvatarFallback className="text-xs">
                          {member.full_name?.charAt(0) || member.email?.charAt(0) || '?'}
                        </AvatarFallback>
                      </Avatar>
                      <div className="text-left flex-1 min-w-0">
                        <p className="font-medium truncate">{member.full_name || 'No Name'}</p>
                        <p className="text-xs text-muted-foreground truncate">{member.email}</p>
                      </div>
                      <ExternalLink className="w-3.5 h-3.5 text-muted-foreground flex-shrink-0" />
                    </button>
                  ))}
                </div>
              )}
            </ScrollArea>
          </div>
        </DialogContent>
      </Dialog>

      <Level1CertModal
        isOpen={isCertModalOpen}
        onClose={() => setIsCertModalOpen(false)}
      />
    </>
  );
}
