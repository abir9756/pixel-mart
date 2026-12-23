// ---------------------------------------------------------------------------
// Dummy content for the PixelMart home page.
//
// Every section reads its content from this file. Swapping the marketplace to
// real API data later only means replacing these arrays — the UI components do
// not need to change.
// ---------------------------------------------------------------------------

import {
  AudioWaveform,
  Box,
  Code2,
  Headphones,
  Image as ImageIcon,
  LayoutGrid,
  Leaf,
  Monitor,
  Mountain,
  Music,
  Shapes,
  ShieldCheck,
  Sparkles,
  UserPlus,
  Zap,
} from "lucide-react"

// Top navigation. `active` renders the dark "Home" pill from the design.
export const navLinks = [
  { label: "Home", href: "/", active: true },
  { label: "Explore Products", href: "/explore", hasDropdown: true },
  { label: "About", href: "/about" },
  { label: "Contact", href: "/contact" },
]

// Small overlapping avatars shown next to "Trusted by 100K+ users".
export const heroAvatars = [
  { name: "Alex Rivera", initials: "AR", gradient: "from-sky-400 to-blue-600" },
  { name: "Sarah Chen", initials: "SC", gradient: "from-rose-400 to-pink-600" },
  {
    name: "David Kim",
    initials: "DK",
    gradient: "from-emerald-400 to-teal-600",
  },
  {
    name: "Emma Wilson",
    initials: "EW",
    gradient: "from-amber-400 to-orange-600",
  },
]

// Popular category cards. `tint` colors the icon tile, `slug` is the future
// category route.
export const categories = [
  {
    name: "Design Assets",
    count: "12K+ Products",
    slug: "design-assets",
    icon: Monitor,
    tint: "bg-sky-50 text-sky-500 dark:bg-sky-500/10 dark:text-sky-400",
  },
  {
    name: "Development Tools",
    count: "14K+ Products",
    slug: "development-tools",
    icon: Code2,
    tint: "bg-blue-50 text-blue-600 dark:bg-blue-500/10 dark:text-blue-400",
  },
  {
    name: "Photos & Graphics",
    count: "10K+ Products",
    slug: "photos-graphics",
    icon: ImageIcon,
    tint: "bg-emerald-50 text-emerald-500 dark:bg-emerald-500/10 dark:text-emerald-400",
  },
  {
    name: "Music & Audio",
    count: "8K+ Products",
    slug: "music-audio",
    icon: Music,
    tint: "bg-violet-50 text-violet-500 dark:bg-violet-500/10 dark:text-violet-400",
  },
  {
    name: "Templates",
    count: "11K+ Products",
    slug: "templates",
    icon: LayoutGrid,
    tint: "bg-orange-50 text-orange-500 dark:bg-orange-500/10 dark:text-orange-400",
  },
  {
    name: "3D Assets",
    count: "7K+ Products",
    slug: "3d-assets",
    icon: Box,
    tint: "bg-indigo-50 text-indigo-500 dark:bg-indigo-500/10 dark:text-indigo-400",
  },
]

// Featured products. `art` describes the generated thumbnail: a Tailwind
// gradient plus a large icon, so the page does not depend on extra images.
export const featuredProducts = [
  {
    name: "Modern UI Kit",
    category: "UI Templates",
    rating: 4.8,
    reviews: "2.1k",
    price: 24,
    oldPrice: 40,
    art: {
      gradient: "from-indigo-500 via-purple-500 to-fuchsia-500",
      icon: LayoutGrid,
    },
  },
  {
    name: "Nature Photo Pack",
    category: "Photos",
    rating: 4.8,
    reviews: "1.5k",
    price: 16,
    oldPrice: 28,
    art: {
      gradient: "from-sky-300 via-cyan-400 to-emerald-500",
      icon: Mountain,
    },
  },
  {
    name: "VS Code Theme",
    category: "Themes",
    rating: 4.9,
    reviews: "3.2k",
    price: 12,
    oldPrice: 20,
    art: {
      gradient: "from-slate-800 via-slate-900 to-indigo-950",
      icon: Code2,
    },
  },
  {
    name: "3D Icon Set",
    category: "Icons",
    rating: 4.7,
    reviews: "1.8k",
    price: 14,
    oldPrice: 24,
    art: {
      gradient: "from-fuchsia-400 via-rose-400 to-amber-300",
      icon: Shapes,
    },
  },
  {
    name: "Stock Photos",
    category: "Photos",
    rating: 4.8,
    reviews: "1.7k",
    price: 18,
    oldPrice: 30,
    art: {
      gradient: "from-lime-200 via-emerald-300 to-teal-500",
      icon: Leaf,
    },
  },
  {
    name: "Sound Effects",
    category: "Audio",
    rating: 4.7,
    reviews: "1.2k",
    price: 10,
    oldPrice: 16,
    art: {
      gradient: "from-violet-600 via-purple-700 to-indigo-900",
      icon: AudioWaveform,
    },
  },
]

// Compact cards in the "Trending Products" row.
export const trendingProducts = [
  {
    name: "Pro Design Bundle",
    price: 32,
    rating: 4.8,
    art: {
      gradient: "from-indigo-500 via-blue-600 to-sky-500",
      icon: LayoutGrid,
    },
  },
  {
    name: "Code Snippets Pack",
    price: 18,
    rating: 4.9,
    art: {
      gradient: "from-slate-700 via-slate-900 to-cyan-900",
      icon: Code2,
    },
  },
  {
    name: "Holographic Pack",
    price: 20,
    rating: 4.7,
    art: {
      gradient: "from-fuchsia-500 via-purple-500 to-cyan-400",
      icon: Sparkles,
    },
  },
  {
    name: "Business Templates",
    price: 26,
    rating: 4.8,
    art: {
      gradient: "from-rose-500 via-orange-400 to-amber-400",
      icon: LayoutGrid,
    },
  },
]

// Creator spotlight row. Initials are used because the project ships without
// profile photos.
export const featuredCreators = [
  {
    name: "Alex Rivera",
    products: "245 Products",
    initials: "AR",
    gradient: "from-sky-400 to-blue-600",
  },
  {
    name: "Sarah Chen",
    products: "198 Products",
    initials: "SC",
    gradient: "from-rose-400 to-pink-600",
  },
  {
    name: "David Kim",
    products: "176 Products",
    initials: "DK",
    gradient: "from-emerald-400 to-teal-600",
  },
  {
    name: "Emma Wilson",
    products: "142 Products",
    initials: "EW",
    gradient: "from-amber-400 to-orange-600",
  },
]

// Four benefit blurbs inside the "Why Choose PixelMart?" band.
export const whyChooseFeatures = [
  {
    title: "Secure Purchases",
    description: "Shop with confidence",
    icon: ShieldCheck,
  },
  {
    title: "Instant Downloads",
    description: "Get your files immediately",
    icon: Zap,
  },
  {
    title: "Creator-Friendly",
    description: "Grow your audience",
    icon: UserPlus,
  },
  {
    title: "Transparent Info",
    description: "Know what you get",
    icon: Headphones,
  },
]

// Customer reviews. `product` is the small gray tag at the bottom of the card.
export const testimonials = [
  {
    name: "Rahim Ahmed",
    initials: "RA",
    gradient: "from-sky-400 to-blue-600",
    rating: "5.0",
    quote: "Amazing platform! High-quality resources and super fast download.",
    product: "Modern UI Kit",
  },
  {
    name: "Nusrat Jahan",
    initials: "NJ",
    gradient: "from-rose-400 to-pink-600",
    rating: "5.0",
    quote: "The best place for digital assets. Highly recommended!",
    product: "3D Icon Pack",
  },
  {
    name: "Tanvir Hasan",
    initials: "TH",
    gradient: "from-emerald-400 to-teal-600",
    rating: "4.9",
    quote: "Great experience and excellent customer support.",
    product: "Code Theme",
  },
  {
    name: "Mehedi Hasan",
    initials: "MH",
    gradient: "from-amber-400 to-orange-600",
    rating: "5.0",
    quote: "Simple, fast and reliable. Love it!",
    product: "Business Templates",
  },
]

// Footer link columns.
export const quickLinks = [
  { label: "Home", href: "/" },
  { label: "Explore Products", href: "/explore" },
  { label: "About", href: "/about" },
  { label: "Contact", href: "/contact" },
]

export const supportLinks = [
  { label: "Help Center", href: "/help" },
  { label: "Privacy Policy", href: "/privacy" },
  { label: "Terms & Conditions", href: "/terms" },
  { label: "FAQ", href: "/faq" },
]
