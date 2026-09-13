import type { ComponentType } from "react";
import boraAutomatizarIcon from "../../assets/bora-automatizar.png";
import { AmazonIcon, LinkedinIcon, SalesforceIcon, SlackIcon } from "./brandIcons";
import SiFacebook from "@icons-pack/react-simple-icons/icons/SiFacebook";
import SiGoogle from "@icons-pack/react-simple-icons/icons/SiGoogle";
import SiInstagram from "@icons-pack/react-simple-icons/icons/SiInstagram";
import SiYoutube from "@icons-pack/react-simple-icons/icons/SiYoutube";
import SiX from "@icons-pack/react-simple-icons/icons/SiX";
import SiTiktok from "@icons-pack/react-simple-icons/icons/SiTiktok";
import SiPinterest from "@icons-pack/react-simple-icons/icons/SiPinterest";
import SiReddit from "@icons-pack/react-simple-icons/icons/SiReddit";
import SiMailchimp from "@icons-pack/react-simple-icons/icons/SiMailchimp";
import SiIntercom from "@icons-pack/react-simple-icons/icons/SiIntercom";
import SiHubspot from "@icons-pack/react-simple-icons/icons/SiHubspot";
import SiTelegram from "@icons-pack/react-simple-icons/icons/SiTelegram";
import SiMessenger from "@icons-pack/react-simple-icons/icons/SiMessenger";
import SiZoho from "@icons-pack/react-simple-icons/icons/SiZoho";
import SiYelp from "@icons-pack/react-simple-icons/icons/SiYelp";
import SiZendesk from "@icons-pack/react-simple-icons/icons/SiZendesk";
import SiGotomeeting from "@icons-pack/react-simple-icons/icons/SiGotomeeting";
import SiZoom from "@icons-pack/react-simple-icons/icons/SiZoom";
import SiGmail from "@icons-pack/react-simple-icons/icons/SiGmail";
import SiSpotify from "@icons-pack/react-simple-icons/icons/SiSpotify";
import SiSnapchat from "@icons-pack/react-simple-icons/icons/SiSnapchat";
import SiGooglemaps from "@icons-pack/react-simple-icons/icons/SiGooglemaps";
import {
  Search,
  Compass,
  Users,
  Building2,
  TrendingUp,
  Megaphone,
  Mail,
  Workflow,
  Droplet,
  Flame,
  MessageCircle,
  Bot,
  Smartphone,
  Wind,
  Star,
  Newspaper,
  Presentation,
  Video,
  Flag,
  Tv,
  BookOpen,
  GraduationCap,
  Radio,
  PenLine,
  Briefcase,
  IdCard,
  Phone,
  FileText,
  QrCode,
  Download as DownloadIcon,
  CloudUpload,
  ListChecks,
  PlayCircle,
  Calendar,
  UserCircle,
  CheckCircle2,
  DollarSign,
  ClipboardCheck,
  CalendarCheck,
  Handshake,
  MousePointerClick,
  ArrowDownUp,
  MousePointer2,
  CalendarClock,
  ListPlus,
  MessageSquare,
  FileQuestion,
  AppWindow,
  ShoppingCart,
  Tag,
  type LucideIcon,
} from "lucide-react";

export type NodeCategory = "source" | "page" | "action";

type IconComponent = ComponentType<{
  size?: number;
  color?: string;
  strokeWidth?: number;
}>;

export interface SourceItem {
  category: "source";
  id: string;
  label: string;
  group: string;
  /** Ícone vetorial (marca via simple-icons ou genérico lucide). */
  icon?: IconComponent;
  /** Logo própria (PNG/SVG importado) — usada no lugar de `icon` quando presente. */
  image?: string;
  color: string;
  paid?: boolean;
}

export interface PageItem {
  category: "page";
  id: string;
  label: string;
  group: "Pages";
  bodyIcon: LucideIcon;
  lines: 0 | 2 | 3;
  cta?: string;
}

export interface ActionItem {
  category: "action";
  id: string;
  label: string;
  group: string;
  icon: LucideIcon;
  color: string;
}

export type CatalogItem = SourceItem | PageItem | ActionItem;

// ---------------------------------------------------------------------------
// Sources — de onde o tráfego vem. Ícone de marca quando existe no pacote de
// logos; senão um ícone genérico numa cor consistente com a marca.
// ---------------------------------------------------------------------------

export const SOURCES: SourceItem[] = [
  // Paid
  { category: "source", id: "facebook-ad", label: "Facebook Ad", group: "Paid", icon: SiFacebook, color: "#0866FF", paid: true },
  { category: "source", id: "google-ads", label: "Google Ads", group: "Paid", icon: SiGoogle, color: "#4285F4", paid: true },
  { category: "source", id: "instagram-ad", label: "Instagram Ad", group: "Paid", icon: SiInstagram, color: "#E4405F", paid: true },
  { category: "source", id: "bing-ads", label: "Bing Ads", group: "Paid", icon: Search, color: "#00809D", paid: true },
  { category: "source", id: "linkedin-ad", label: "Linkedin Ad", group: "Paid", icon: LinkedinIcon, color: "#0A66C2", paid: true },
  { category: "source", id: "youtube-ads", label: "Youtube Ads", group: "Paid", icon: SiYoutube, color: "#FF0000", paid: true },
  { category: "source", id: "x-ads", label: "X Ads", group: "Paid", icon: SiX, color: "#000000", paid: true },
  { category: "source", id: "tiktok-ads", label: "Tiktok Ads", group: "Paid", icon: SiTiktok, color: "#000000", paid: true },
  { category: "source", id: "pinterest-ads", label: "Pinterest Ads", group: "Paid", icon: SiPinterest, color: "#BD081C", paid: true },
  { category: "source", id: "reddit-ads", label: "Reddit Ads", group: "Paid", icon: SiReddit, color: "#FF4500", paid: true },

  // Search
  { category: "source", id: "all-search", label: "All Search", group: "Search", icon: Search, color: "#64748B" },
  { category: "source", id: "bing", label: "Bing", group: "Search", icon: Search, color: "#00809D" },
  { category: "source", id: "google", label: "Google", group: "Search", icon: SiGoogle, color: "#4285F4" },
  { category: "source", id: "youtube-search", label: "Youtube", group: "Search", icon: SiYoutube, color: "#FF0000" },

  // Social
  { category: "source", id: "facebook-organic", label: "Facebook", group: "Social", icon: SiFacebook, color: "#0866FF" },
  { category: "source", id: "pinterest-organic", label: "Pinterest", group: "Social", icon: SiPinterest, color: "#BD081C" },
  { category: "source", id: "reddit-organic", label: "Reddit", group: "Social", icon: SiReddit, color: "#FF4500" },
  { category: "source", id: "instagram-organic", label: "Instagram", group: "Social", icon: SiInstagram, color: "#E4405F" },
  { category: "source", id: "linkedin-organic", label: "Linkedin", group: "Social", icon: LinkedinIcon, color: "#0A66C2" },
  { category: "source", id: "tiktok-organic", label: "Tiktok", group: "Social", icon: SiTiktok, color: "#000000" },
  { category: "source", id: "x-organic", label: "X", group: "Social", icon: SiX, color: "#000000" },

  // Other
  { category: "source", id: "email", label: "Email", group: "Other", icon: Mail, color: "#3B82F6" },
  { category: "source", id: "direct", label: "Direct", group: "Other", icon: Compass, color: "#64748B" },
  { category: "source", id: "affiliates", label: "Affiliates", group: "Other", icon: Users, color: "#8B5CF6" },

  // CRMs
  { category: "source", id: "ontraport", label: "Ontraport", group: "CRMs", icon: Building2, color: "#114B7A" },
  { category: "source", id: "keap", label: "Keap", group: "CRMs", icon: Flame, color: "#E58426" },
  { category: "source", id: "mailchimp", label: "Mailchimp", group: "CRMs", icon: SiMailchimp, color: "#FFE01B" },
  { category: "source", id: "pipedrive", label: "Pipedrive", group: "CRMs", icon: TrendingUp, color: "#017737" },
  { category: "source", id: "intercom", label: "Intercom", group: "CRMs", icon: SiIntercom, color: "#1F8DED" },
  { category: "source", id: "marketo", label: "Marketo", group: "CRMs", icon: Megaphone, color: "#5C4A9E" },
  { category: "source", id: "constant-contact", label: "Constant C...", group: "CRMs", icon: Mail, color: "#1E4B96" },
  { category: "source", id: "active-campaign", label: "Active Cam...", group: "CRMs", icon: Workflow, color: "#004282" },
  { category: "source", id: "hubspot", label: "Hubspot", group: "CRMs", icon: SiHubspot, color: "#FF7A59" },
  { category: "source", id: "drip", label: "Drip", group: "CRMs", icon: Droplet, color: "#EF4136" },
  { category: "source", id: "salesforce", label: "Salesforce", group: "CRMs", icon: SalesforceIcon, color: "#00A1E0" },
  { category: "source", id: "bora-automatizar", label: "Bora Automatizar", group: "CRMs", image: boraAutomatizarIcon, color: "#2563EB" },

  // Messaging
  { category: "source", id: "chat-box", label: "Chat Box", group: "Messaging", icon: MessageCircle, color: "#3B82F6" },
  { category: "source", id: "slack", label: "Slack", group: "Messaging", icon: SlackIcon, color: "#4A154B" },
  { category: "source", id: "telegram", label: "Telegram", group: "Messaging", icon: SiTelegram, color: "#26A5E4" },
  { category: "source", id: "messenger", label: "Messenger", group: "Messaging", icon: SiMessenger, color: "#0866FF" },
  { category: "source", id: "sms", label: "Sms", group: "Messaging", icon: Smartphone, color: "#22C55E" },
  { category: "source", id: "chatbot", label: "Chatbot", group: "Messaging", icon: Bot, color: "#0EA5E9" },

  // Other Sites
  { category: "source", id: "zoho", label: "Zoho", group: "Other Sites", icon: SiZoho, color: "#C8202F" },
  { category: "source", id: "yelp", label: "Yelp", group: "Other Sites", icon: SiYelp, color: "#D32323" },
  { category: "source", id: "zendesk", label: "Zendesk", group: "Other Sites", icon: SiZendesk, color: "#03363D" },
  { category: "source", id: "drift", label: "Drift", group: "Other Sites", icon: Wind, color: "#FF6A3D" },
  { category: "source", id: "gotomeeting", label: "Go To Meet...", group: "Other Sites", icon: SiGotomeeting, color: "#F68D2E" },
  { category: "source", id: "amazon", label: "Amazon", group: "Other Sites", icon: AmazonIcon, color: "#FF9900" },
  { category: "source", id: "zoom", label: "Zoom", group: "Other Sites", icon: SiZoom, color: "#2D8CFF" },
  { category: "source", id: "gmail", label: "Gmail", group: "Other Sites", icon: SiGmail, color: "#EA4335" },
  { category: "source", id: "spotify", label: "Spotify", group: "Other Sites", icon: SiSpotify, color: "#1ED760" },
  { category: "source", id: "snapchat", label: "Snapchat", group: "Other Sites", icon: SiSnapchat, color: "#FFFC00" },
  { category: "source", id: "clutch", label: "Clutch", group: "Other Sites", icon: Star, color: "#EE3424" },
  { category: "source", id: "google-maps", label: "Google Maps", group: "Other Sites", icon: SiGooglemaps, color: "#4285F4" },

  // Offline
  { category: "source", id: "job-interview", label: "Job Interview", group: "Offline", icon: Users, color: "#0EA5E9" },
  { category: "source", id: "print-ad", label: "Print Ad", group: "Offline", icon: Newspaper, color: "#64748B" },
  { category: "source", id: "conference", label: "Conference", group: "Offline", icon: Presentation, color: "#8B5CF6" },
  { category: "source", id: "online-meeting", label: "Online Meeting", group: "Offline", icon: Video, color: "#3B82F6" },
  { category: "source", id: "banner", label: "Banner", group: "Offline", icon: Flag, color: "#A855F7" },
  { category: "source", id: "direct-mail", label: "Direct Mail", group: "Offline", icon: Mail, color: "#3B82F6" },
  { category: "source", id: "tv-ad", label: "Tv Ad", group: "Offline", icon: Tv, color: "#334155" },
  { category: "source", id: "biz-directory", label: "Biz Directory", group: "Offline", icon: BookOpen, color: "#0EA5E9" },
  { category: "source", id: "workshop", label: "Workshop Course", group: "Offline", icon: GraduationCap, color: "#14B8A6" },
  { category: "source", id: "radio", label: "Radio", group: "Offline", icon: Radio, color: "#F97316" },
  { category: "source", id: "guest-blog", label: "Guest Blog", group: "Offline", icon: PenLine, color: "#22C55E" },
  { category: "source", id: "job-site", label: "Job Site", group: "Offline", icon: Briefcase, color: "#3B82F6" },
  { category: "source", id: "meeting", label: "Meeting", group: "Offline", icon: Users, color: "#22C55E" },
  { category: "source", id: "billboard", label: "Billboard", group: "Offline", icon: Flag, color: "#8B5CF6" },
  { category: "source", id: "business-card", label: "Business Card", group: "Offline", icon: IdCard, color: "#0EA5E9" },
  { category: "source", id: "career-site", label: "Career Site", group: "Offline", icon: GraduationCap, color: "#3B82F6" },
  { category: "source", id: "phone", label: "Phone", group: "Offline", icon: Phone, color: "#22C55E" },
  { category: "source", id: "report", label: "Report", group: "Offline", icon: FileText, color: "#64748B" },
  { category: "source", id: "qr-code", label: "Qr Code", group: "Offline", icon: QrCode, color: "#334155" },
];

// ---------------------------------------------------------------------------
// Pages — miniatura de página (chrome de navegador + corpo + CTA opcional).
// ---------------------------------------------------------------------------

export const PAGES: PageItem[] = [
  { category: "page", id: "generic-page", label: "Generic Page", group: "Pages", bodyIcon: BookOpen, lines: 3 },
  { category: "page", id: "download", label: "Download", group: "Pages", bodyIcon: CloudUpload, lines: 0, cta: "DOWNLOAD" },
  { category: "page", id: "opt-in", label: "Opt In", group: "Pages", bodyIcon: DownloadIcon, lines: 2, cta: "OPT IN" },
  { category: "page", id: "order-page", label: "Order Page", group: "Pages", bodyIcon: BookOpen, lines: 0, cta: "BUY NOW" },
  { category: "page", id: "sales-page", label: "Sales Page", group: "Pages", bodyIcon: BookOpen, lines: 0, cta: "CALL TO ACTION" },
  { category: "page", id: "sales-page-vsl", label: "Sales Page VSL", group: "Pages", bodyIcon: PlayCircle, lines: 0, cta: "CALL TO ACTION" },
  { category: "page", id: "calendar", label: "Calendar", group: "Pages", bodyIcon: Calendar, lines: 0 },
  { category: "page", id: "survey", label: "Survey", group: "Pages", bodyIcon: ListChecks, lines: 2, cta: "CALL TO ACTION" },
  { category: "page", id: "upsell-oto", label: "Upsell Oto", group: "Pages", bodyIcon: PlayCircle, lines: 0, cta: "BUY NOW" },
  { category: "page", id: "webinar-live", label: "Webinar Live", group: "Pages", bodyIcon: UserCircle, lines: 2 },
  { category: "page", id: "webinar-replay", label: "Webinar Replay", group: "Pages", bodyIcon: PlayCircle, lines: 0, cta: "BUY NOW" },
  { category: "page", id: "blog-post", label: "Blog Post", group: "Pages", bodyIcon: Newspaper, lines: 3 },
  { category: "page", id: "members-area", label: "Members Area", group: "Pages", bodyIcon: UserCircle, lines: 3 },
  { category: "page", id: "thank-you", label: "Thank You", group: "Pages", bodyIcon: CheckCircle2, lines: 2, cta: "CALL TO ACTION" },
  { category: "page", id: "popup", label: "Popup", group: "Pages", bodyIcon: BookOpen, lines: 0, cta: "CALL TO ACTION" },
];

// ---------------------------------------------------------------------------
// Actions — evento que dispara a mudança de etapa (losango colorido).
// ---------------------------------------------------------------------------

export const ACTIONS: ActionItem[] = [
  // Conversion
  { category: "action", id: "purchase", label: "Purchase", group: "Conversion Actions", icon: DollarSign, color: "#22C55E" },
  { category: "action", id: "form-completed", label: "Form Completed", group: "Conversion Actions", icon: ClipboardCheck, color: "#EAB308" },
  { category: "action", id: "schedule-call", label: "Schedule Call", group: "Conversion Actions", icon: CalendarCheck, color: "#3B82F6" },
  { category: "action", id: "deal-won", label: "Deal Won", group: "Conversion Actions", icon: Handshake, color: "#22C55E" },

  // Engagement
  { category: "action", id: "watch-video", label: "Watch Video", group: "Engagement Actions", icon: PlayCircle, color: "#EF4444" },
  { category: "action", id: "link-click", label: "Link Click", group: "Engagement Actions", icon: MousePointerClick, color: "#14B8A6" },
  { category: "action", id: "scroll", label: "Scroll", group: "Engagement Actions", icon: ArrowDownUp, color: "#3B82F6" },
  { category: "action", id: "button-click", label: "Button Click", group: "Engagement Actions", icon: MousePointer2, color: "#A855F7" },
  { category: "action", id: "deal-status", label: "Deal Status", group: "Engagement Actions", icon: Handshake, color: "#F97316" },

  // Integration
  { category: "action", id: "ghl-appointment", label: "GHL Appointment", group: "Integration Actions", icon: CalendarClock, color: "#3B82F6" },
  { category: "action", id: "ghl-order", label: "GHL Order", group: "Integration Actions", icon: DollarSign, color: "#22C55E" },
  { category: "action", id: "ghl-opportunity", label: "GHL Opportunity", group: "Integration Actions", icon: Handshake, color: "#F97316" },
  { category: "action", id: "ghl-opportunity-won", label: "GHL Opportunity Won", group: "Integration Actions", icon: Handshake, color: "#22C55E" },
  { category: "action", id: "hubspot-deal", label: "Hubspot Deal", group: "Integration Actions", icon: Handshake, color: "#F97316" },
  { category: "action", id: "hubspot-deal-won", label: "Hubspot Deal Won", group: "Integration Actions", icon: Handshake, color: "#22C55E" },

  // Custom
  { category: "action", id: "add-to-list", label: "Add To List", group: "Custom Actions", icon: ListPlus, color: "#64748B" },
  { category: "action", id: "contact", label: "Contact", group: "Custom Actions", icon: MessageSquare, color: "#1E293B" },
  { category: "action", id: "request-consultation", label: "Request Consultation", group: "Custom Actions", icon: FileText, color: "#A855F7" },
  { category: "action", id: "request-info", label: "Request Info", group: "Custom Actions", icon: FileQuestion, color: "#3B82F6" },
  { category: "action", id: "popup-action", label: "Popup", group: "Custom Actions", icon: AppWindow, color: "#EC4899" },
  { category: "action", id: "add-to-cart", label: "Add To Cart", group: "Custom Actions", icon: ShoppingCart, color: "#14B8A6" },
  { category: "action", id: "add-tag", label: "Add Tag", group: "Custom Actions", icon: Tag, color: "#F97316" },
];

const BY_CATEGORY: Record<NodeCategory, CatalogItem[]> = {
  source: SOURCES,
  page: PAGES,
  action: ACTIONS,
};

export function getCatalog(category: NodeCategory): CatalogItem[] {
  return BY_CATEGORY[category] ?? [];
}

export function findCatalogItem(
  category: NodeCategory,
  id: string,
): CatalogItem | undefined {
  return getCatalog(category).find((item) => item.id === id);
}

/** Agrupa mantendo a ordem em que os grupos aparecem no array de origem. */
export function groupByGroup<T extends { group: string }>(items: T[]): [string, T[]][] {
  const order: string[] = [];
  const map = new Map<string, T[]>();
  for (const item of items) {
    if (!map.has(item.group)) {
      map.set(item.group, []);
      order.push(item.group);
    }
    map.get(item.group)!.push(item);
  }
  return order.map((group) => [group, map.get(group)!]);
}
