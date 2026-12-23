// PixelMart home page.
//
// The page is assembled from one component per section so each block can be
// found quickly:
//   1. SiteHeader       – navigation, search, cart, auth
//   2. HeroSection      – headline, search, CTA, illustration
//   3. CategoriesSection– six popular categories
//   4. FeaturedProducts – product grid with wishlist toggles
//   5. TrendingProducts – compact trending row
//   6. CreatorsSection  – featured creators
//   7. WhyChooseSection – benefits + seller CTA
//   8. TestimonialsSection – customer reviews
//   9. CtaSection       – final conversion banner
//  10. SiteFooter       – links, contact, newsletter
import { SiteHeader } from "@/components/site-header"
import { SiteFooter } from "@/components/site-footer"
import { HeroSection } from "@/components/home/hero-section"
import { CategoriesSection } from "@/components/home/categories-section"
import { FeaturedProducts } from "@/components/home/featured-products"
import { TrendingProducts } from "@/components/home/trending-products"
import { CreatorsSection } from "@/components/home/creators-section"
import { WhyChooseSection } from "@/components/home/why-choose-section"
import { TestimonialsSection } from "@/components/home/testimonials-section"
import { CtaSection } from "@/components/home/cta-section"

export default function Page() {
  return (
    <div className="flex min-h-svh flex-col bg-background">
      <SiteHeader />

      <main className="flex-1">
        <HeroSection />
        <CategoriesSection />
        <FeaturedProducts />
        <TrendingProducts />
        <CreatorsSection />
        <WhyChooseSection />
        <TestimonialsSection />
        <CtaSection />
      </main>

      <SiteFooter />
    </div>
  )
}
