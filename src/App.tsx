import { Toaster } from "@/components/ui/toaster";
import { Toaster as Sonner } from "@/components/ui/sonner";
import { TooltipProvider } from "@/components/ui/tooltip";
import { QueryClient, QueryClientProvider } from "@tanstack/react-query";
import { BrowserRouter, Routes, Route, Navigate } from "react-router-dom";
import { useEffect } from "react";

import Dashboard from "./pages/Dashboard";
import Courses from "./pages/Courses";
import Lesson from "./pages/Lesson";
import AppointmentSettingPracticePage from "./pages/AppointmentSettingPracticePage";
import LessonLegacyRedirect from "./pages/LessonLegacyRedirect";
import Todos from "./pages/Todos";
import AdminDashboard from "./pages/admin/AdminDashboard";
import Members from "./pages/admin/Members";
import CourseBuilder from "./pages/admin/CourseBuilder";
import TodosManager from "./pages/admin/TodosManager";
import ProductsManager from "./pages/admin/ProductsManager";
import TemplateSubmissions from "./pages/admin/TemplateSubmissions";
import Feedback from "./pages/admin/Feedback";
import DirectoryAdmin from "./pages/admin/DirectoryAdmin";
import QRCodesAdmin from "./pages/admin/QRCodes";
import AccessLog from "./pages/admin/AccessLog";
import AionConversations from "./pages/admin/AionConversations";
import AdsManager from "./pages/admin/AdsManager";
import PushNotifications from "./pages/admin/PushNotifications";
import SupportInbox from "./pages/admin/SupportInbox";
import MemberAccess from "./pages/admin/MemberAccess";
import Support from "./pages/Support";
import AionPage from "./pages/AionPage";
import Login from "./pages/Login";
import SignIn from "./pages/SignIn";
import CreateAccount from "./pages/CreateAccount";
import ResetPassword from "./pages/ResetPassword";
import NotFound from "./pages/NotFound";
import OrderHairSystem from "./pages/OrderHairSystem";
import Products from "./pages/Products";
import ColorRingCheckout from "./pages/ColorRingCheckout";
import Training from "./pages/Training";
import SettingUpYourYelp from "./pages/lessons/SettingUpYourYelp";
import SettingUpYourFacebook from "./pages/lessons/SettingUpYourFacebook";

import Agreement from "./pages/Agreement";
import ScheduleCall from "./pages/ScheduleCall";
import Orders from "./pages/Orders";
import Billing from "./pages/Billing";
import CustomHairSystemRequest from "./pages/CustomHairSystemRequest";
import ManufacturerOrders from "./pages/ManufacturerOrders";
import Marketing from "./pages/Marketing";
import SocialMediaPost from "./pages/SocialMediaPost";

import Rewards from "./pages/Rewards";
import RewardsJoin from "./pages/RewardsJoin";
import QRRedirect from "./pages/QRRedirect";
import CardView from "./pages/CardView";
import ClientHub from "./pages/ClientHub";
import BusinessCardSetup from "./pages/BusinessCardSetup";
import HairSystemChecklist from "./pages/HairSystemChecklist";
import MyLinks from "./pages/MyLinks";
import GHLCallback from "./pages/GHLCallback";
import FacebookCallback from "./pages/FacebookCallback";
import Ads from "./pages/Ads";
import WebsiteEditor from "./pages/WebsiteEditor";
import GuidedWebsiteBuilder from "./pages/GuidedWebsiteBuilder";
import FindASpecialist from "./pages/FindASpecialist";
import Affiliates from "./pages/Affiliates";
import ContentRewards from "./pages/ContentRewards";
import BonusEarningsRedirect from "./pages/BonusEarningsRedirect";
import Refer, { ReferThankYou } from "./pages/Refer";
import AffiliatesAdmin from "./pages/admin/AffiliatesAdmin";
import HairSystemTestCheckout from "./pages/admin/HairSystemTestCheckout";
import Terms from "./pages/Terms";
import Privacy from "./pages/Privacy";
import DataDeletion from "./pages/DataDeletion";
import { ProtectedRoute } from "./components/auth/ProtectedRoute";
import { AuthProvider } from "./contexts/AuthContext";
import { LocaleProvider } from "./lib/i18n/LocaleProvider";
import { AccessLogger } from "./components/AccessLogger";
import { NotificationPrompt } from "./components/notifications/NotificationPrompt";
import { AionFloatingAssistant } from "./components/aion/AionFloatingAssistant";
import { APPOINTMENT_SETTING_PRACTICE_PATH } from "./data/appointmentSettingPractice";

const queryClient = new QueryClient();

const DIRECTORY_HOST = "find.menshairexpert.com";
const isDirectoryHost = () => {
  if (typeof window === "undefined") return false;
  const host = window.location.hostname;
  const search = window.location.search;
  // Allow ?directory=1 query param to preview the directory app on any domain
  return host === DIRECTORY_HOST || search.includes("directory=1");
};

const DirectoryApp = () => (
  <BrowserRouter>
    <Routes>
      <Route path="/" element={<FindASpecialist />} />
      <Route path="*" element={<Navigate to="/" replace />} />
    </Routes>
  </BrowserRouter>
);

const MemberApp = () => (
  <AuthProvider>
    <BrowserRouter>
      <AccessLogger />
      <NotificationPrompt />
      <AionFloatingAssistant />
      <Routes>
        <Route path="/" element={<Navigate to="/login" replace />} />
        <Route path="/login" element={<Login />} />
        <Route path="/signin" element={<SignIn />} />
        <Route path="/create" element={<CreateAccount />} />
        <Route path="/reset-password" element={<ResetPassword />} />
        <Route path="/reset-password/*" element={<ResetPassword />} />
        <Route path="/terms" element={<Terms />} />
        <Route path="/privacy" element={<Privacy />} />
        <Route path="/data-deletion" element={<DataDeletion />} />
        <Route path="/agreement" element={<ProtectedRoute skipAgreementCheck><Agreement /></ProtectedRoute>} />
        <Route path="/auth" element={<Navigate to="/login" replace />} />

        <Route path="/start-here" element={<Navigate to="/courses/hair-system" replace />} />
        <Route path="/dashboard" element={<ProtectedRoute><Dashboard /></ProtectedRoute>} />
        {/* Training is the single course entry point; always open the two-path chooser. */}
        <Route path="/courses" element={<Navigate to="/courses/hair-system?choose=1" replace />} />
        <Route path="/courses/hair-system" element={<ProtectedRoute><Courses courseType="hair-system" /></ProtectedRoute>} />
        <Route path="/courses/business" element={<ProtectedRoute><Courses courseType="business" /></ProtectedRoute>} />
        <Route path={APPOINTMENT_SETTING_PRACTICE_PATH} element={<ProtectedRoute><AppointmentSettingPracticePage /></ProtectedRoute>} />
        <Route path="/courses/:courseType/lesson/:lessonId" element={<ProtectedRoute><Lesson /></ProtectedRoute>} />
        <Route path="/courses/lesson/:lessonId" element={<ProtectedRoute><Lesson /></ProtectedRoute>} />
        <Route path="/courses/business/lesson/setting-up-your-yelp" element={<ProtectedRoute><SettingUpYourYelp /></ProtectedRoute>} />
        <Route path="/courses/business/lesson/setting-up-your-facebook" element={<ProtectedRoute><SettingUpYourFacebook /></ProtectedRoute>} />
        <Route path="/lesson/:lessonId" element={<ProtectedRoute><LessonLegacyRedirect /></ProtectedRoute>} />
        <Route path="/todos" element={<ProtectedRoute><Todos /></ProtectedRoute>} />
        <Route path="/order-hair-system" element={<ProtectedRoute><OrderHairSystem /></ProtectedRoute>} />
        <Route path="/request-custom-order" element={<ProtectedRoute><CustomHairSystemRequest /></ProtectedRoute>} />
        <Route path="/products" element={<ProtectedRoute><Products /></ProtectedRoute>} />
        <Route path="/products/color-ring" element={<ProtectedRoute><ColorRingCheckout /></ProtectedRoute>} />
        <Route path="/training" element={<ProtectedRoute><Training /></ProtectedRoute>} />
        
        <Route path="/schedule-call" element={<ProtectedRoute><ScheduleCall /></ProtectedRoute>} />
        <Route path="/orders" element={<ProtectedRoute><Orders /></ProtectedRoute>} />
        <Route path="/billing" element={<ProtectedRoute><Billing /></ProtectedRoute>} />
        <Route path="/marketing" element={<ProtectedRoute><Marketing /></ProtectedRoute>} />
        <Route path="/social-media-post" element={<ProtectedRoute><SocialMediaPost /></ProtectedRoute>} />
        <Route path="/aion" element={<ProtectedRoute><AionPage /></ProtectedRoute>} />
        <Route path="/support" element={<ProtectedRoute><Support /></ProtectedRoute>} />
        <Route path="/ads" element={<ProtectedRoute><Ads /></ProtectedRoute>} />
        <Route path="/website-editor" element={<Navigate to="/website" replace />} />
        <Route path="/website" element={<ProtectedRoute><WebsiteEditor /></ProtectedRoute>} />
        <Route path="/my-website" element={<ProtectedRoute><GuidedWebsiteBuilder /></ProtectedRoute>} />

        <Route path="/affiliates" element={<ProtectedRoute><Affiliates /></ProtectedRoute>} />
        <Route path="/content-rewards" element={<ProtectedRoute><ContentRewards /></ProtectedRoute>} />
        <Route path="/bonus-earnings" element={<BonusEarningsRedirect />} />
        <Route path="/refer/:code/call" element={<Refer linkType="call" />} />
        <Route path="/refer/:code/pay" element={<Refer linkType="pay" />} />
        <Route path="/refer/:code/both" element={<Refer linkType="both" />} />
        <Route path="/refer/:code/thank-you" element={<ReferThankYou />} />

        <Route path="/rewards" element={<ProtectedRoute><Rewards /></ProtectedRoute>} />
        <Route path="/checklist" element={<ProtectedRoute><HairSystemChecklist /></ProtectedRoute>} />
        <Route path="/checklist/:listId" element={<ProtectedRoute><HairSystemChecklist /></ProtectedRoute>} />
        <Route path="/rewards/join/:userId" element={<RewardsJoin />} />
        <Route path="/r/:shortCode" element={<QRRedirect />} />
        <Route path="/integrations/crm/callback" element={<GHLCallback />} />
        <Route path="/integrations/ghl/callback" element={<GHLCallback />} />
        <Route path="/integrations/facebook/callback" element={<ProtectedRoute><FacebookCallback /></ProtectedRoute>} />
        <Route path="/card/:shortCode" element={<CardView />} />
        <Route path="/client/:userId" element={<ClientHub />} />
        <Route path="/business-card" element={<ProtectedRoute><BusinessCardSetup /></ProtectedRoute>} />
        <Route path="/find-a-pro" element={<FindASpecialist />} />
        <Route path="/my-links" element={<ProtectedRoute><MyLinks /></ProtectedRoute>} />
        <Route path="/newtimes" element={<ManufacturerOrders />} />
        <Route path="/new-times-web" element={<ManufacturerOrders hidePrivateDetails />} />

        <Route path="/admin" element={<ProtectedRoute requireAdmin><AdminDashboard /></ProtectedRoute>} />
        <Route path="/admin/orders" element={<ProtectedRoute requireAdmin><ManufacturerOrders adminView /></ProtectedRoute>} />
        <Route path="/admin/members" element={<ProtectedRoute requireAdmin><Members /></ProtectedRoute>} />
        <Route path="/admin/courses" element={<ProtectedRoute requireAdmin><CourseBuilder /></ProtectedRoute>} />
        <Route path="/admin/todos" element={<ProtectedRoute requireAdmin><TodosManager /></ProtectedRoute>} />
        <Route path="/admin/products" element={<ProtectedRoute requireAdmin><ProductsManager /></ProtectedRoute>} />
        <Route path="/admin/templates" element={<ProtectedRoute requireAdmin><TemplateSubmissions /></ProtectedRoute>} />
        <Route path="/admin/feedback" element={<ProtectedRoute requireAdmin><Feedback /></ProtectedRoute>} />
        <Route path="/admin/directory" element={<ProtectedRoute requireAdmin><DirectoryAdmin /></ProtectedRoute>} />
        <Route path="/admin/qr-codes" element={<ProtectedRoute requireAdmin><QRCodesAdmin /></ProtectedRoute>} />
        <Route path="/admin/access-log" element={<ProtectedRoute requireAdmin><AccessLog /></ProtectedRoute>} />
        <Route path="/admin/aion" element={<ProtectedRoute requireAdmin><AionConversations /></ProtectedRoute>} />
        <Route path="/admin/ads" element={<ProtectedRoute requireAdmin><AdsManager /></ProtectedRoute>} />
        <Route path="/admin/notifications" element={<ProtectedRoute requireAdmin><PushNotifications /></ProtectedRoute>} />
        <Route path="/admin/affiliates" element={<ProtectedRoute requireAdmin><AffiliatesAdmin /></ProtectedRoute>} />
        <Route path="/admin/hair-system-test" element={<ProtectedRoute requireAdmin><HairSystemTestCheckout /></ProtectedRoute>} />
        <Route path="/admin/support" element={<ProtectedRoute requireAdmin><SupportInbox /></ProtectedRoute>} />
        <Route path="/admin/member-access" element={<ProtectedRoute requireAdmin><MemberAccess /></ProtectedRoute>} />

        <Route path="*" element={<NotFound />} />
      </Routes>
    </BrowserRouter>
  </AuthProvider>
);

const App = () => {
  useEffect(() => {
    const root = document.documentElement;
    if (isDirectoryHost()) {
      root.classList.add("light-theme");
      root.classList.remove("dark");
    } else {
      root.classList.remove("light-theme");
    }
  }, []);

  return (
    <QueryClientProvider client={queryClient}>
      <LocaleProvider>
        <TooltipProvider>
          <Toaster />
          <Sonner />
          {isDirectoryHost() ? <DirectoryApp /> : <MemberApp />}
        </TooltipProvider>
      </LocaleProvider>
    </QueryClientProvider>
  );
};

export default App;
