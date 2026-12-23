// ---------------------------------------------------------------------------
// Dashboard navigation + seller overview content.
//
// Buyer pages (/dashboard/buyer, /dashboard/buyer/purchases, reviews, profile,
// become-seller) read real MongoDB data in their own Server Components.
// The seller overview still uses the demo config below until seller tools are
// connected to the database.
// ---------------------------------------------------------------------------
import {
  BarChart3,
  CircleDollarSign,
  Code2,
  LayoutDashboard,
  LayoutGrid,
  Mountain,
  Package,
  PlusCircle,
  ReceiptText,
  Shapes,
  ShieldCheck,
  ShoppingBag,
  ShoppingCart,
  Star,
  Store,
  TrendingUp,
  User,
} from "lucide-react"

// Sidebar links. Each role gets only the links that make sense for its access.
export const dashboardNavByRole = {
  buyer: [
    { label: "Dashboard", href: "/dashboard/buyer", icon: LayoutDashboard },
    {
      label: "My Purchases",
      href: "/dashboard/buyer/purchases",
      icon: ShoppingCart,
    },
    { label: "My Reviews", href: "/dashboard/buyer/reviews", icon: Star },
    { label: "Profile", href: "/dashboard/buyer/profile", icon: User },
    {
      label: "Become a Seller",
      href: "/dashboard/buyer/become-seller",
      icon: Store,
    },
  ],
  seller: [
    { label: "Overview", href: "/dashboard/seller", icon: LayoutDashboard },
    {
      label: "Recent Sales",
      href: "/dashboard/seller#recent-sales",
      icon: ReceiptText,
    },
    {
      label: "Account Access",
      href: "/dashboard/seller#access",
      icon: ShieldCheck,
    },
    { label: "Marketplace", href: "/", icon: Store },
  ],
}

// Seller overview data (/dashboard/seller).
export const sellerDashboard = {
  role: "seller",
  eyebrow: "Seller account",
  title: "Your seller dashboard",
  description:
    "Keep an eye on your store, revenue and recent sales. Manage your digital products from one place.",
  headerIcon: PlusCircle,
  primaryAction: {
    label: "View Recent Sales",
    href: "#recent-sales",
    icon: TrendingUp,
  },
  stats: [
    {
      label: "Total Revenue",
      value: "$1,284.50",
      hint: "+18% from last month",
      icon: CircleDollarSign,
      tint: "bg-emerald-50 text-emerald-600 dark:bg-emerald-500/10 dark:text-emerald-300",
    },
    {
      label: "Products Listed",
      value: "9",
      hint: "3 featured in trending",
      icon: Package,
      tint: "bg-sky-50 text-sky-600 dark:bg-sky-500/10 dark:text-sky-300",
    },
    {
      label: "Orders Received",
      value: "23",
      hint: "+5 this week",
      icon: ShoppingBag,
      tint: "bg-brand/10 text-brand dark:bg-brand/15",
    },
    {
      label: "Store Views",
      value: "1,420",
      hint: "Last 30 days",
      icon: BarChart3,
      tint: "bg-violet-50 text-violet-600 dark:bg-violet-500/10 dark:text-violet-300",
    },
  ],
  itemsSectionId: "recent-sales",
  itemsTitle: "Recent Sales",
  itemsDescription: "The latest orders customers placed in your store.",
  itemsViewAllLabel: "View your marketplace",
  items: [
    {
      id: "SL-1042",
      title: "Modern UI Kit",
      meta: "Buyer: Sarah K. • Today, 10:24 AM",
      amount: "$24.00",
      status: "Paid",
      statusTone: "success",
      icon: LayoutGrid,
      gradient: "from-indigo-500 via-purple-500 to-fuchsia-500",
    },
    {
      id: "SL-1041",
      title: "3D Icon Set",
      meta: "Buyer: Michael R. • 3 hours ago",
      amount: "$14.00",
      status: "Paid",
      statusTone: "success",
      icon: Shapes,
      gradient: "from-fuchsia-400 via-rose-400 to-amber-300",
    },
    {
      id: "SL-1040",
      title: "VS Code Theme",
      meta: "Buyer: Ayesha M. • Yesterday",
      amount: "$12.00",
      status: "Pending",
      statusTone: "pending",
      icon: Code2,
      gradient: "from-slate-800 via-slate-900 to-indigo-950",
    },
    {
      id: "SL-1039",
      title: "Nature Photo Pack",
      meta: "Buyer: Daniel P. • 2 days ago",
      amount: "$16.00",
      status: "Paid",
      statusTone: "success",
      icon: Mountain,
      gradient: "from-sky-300 via-cyan-400 to-emerald-500",
    },
  ],
  accessSectionId: "access",
  accessTitle: "Seller access",
  accessDescription:
    "You are signed in with a Seller account. This gives you a storefront to publish and sell your digital products.",
  accessItems: [
    "Publish and manage digital products",
    "Track sales and customer orders",
    "See revenue and payout summaries",
    "Promote products in your storefront",
  ],
  accessNote:
    "Your Buyer features are still available too — you can shop and download from the marketplace anytime.",
  accessAction: { label: "Visit marketplace", href: "/" },
}
