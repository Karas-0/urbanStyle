import { useEffect } from 'react';
import { Link } from 'react-router-dom';
import { ArrowRight, Users, Award, Heart, Sparkles } from 'lucide-react';

const ABOUT_HERO = 'https://images.unsplash.com/photo-1441984904996-e0b6ba687e04?w=1600&q=80';
const TEAM_IMG = 'https://images.unsplash.com/photo-1556905055-8f358a7a47b2?w=800&q=80';

const VALUES = [
  {
    icon: Sparkles,
    title: 'Quality First',
    desc: 'We believe great style starts with exceptional materials and craftsmanship. Every piece we select meets our rigorous standards for quality and durability.',
  },
  {
    icon: Heart,
    title: 'Sustainable Fashion',
    desc: 'From ethical sourcing to eco-friendly packaging, we\'re committed to minimizing our environmental impact while maximizing style.',
  },
  {
    icon: Users,
    title: 'Community Focused',
    desc: 'Fashion is personal, and so is our approach. We build relationships with our customers, designers, and partners that go beyond transactions.',
  },
  {
    icon: Award,
    title: 'Timeless Design',
    desc: 'Trends come and go, but great design endures. We curate pieces that transcend seasons and remain relevant year after year.',
  },
];

export default function AboutPage() {
  useEffect(() => {
    document.title = 'About Us — UrbanStyle';
  }, []);

  return (
    <div className="bg-dark-900 pt-[72px]">

      {/* ── HERO ───────────────────────────────────── */}
      <section className="relative h-[70vh] flex items-center justify-center overflow-hidden">
        <div
          className="absolute inset-0 bg-cover bg-center"
          style={{ backgroundImage: `url(${ABOUT_HERO})` }}
        />
        <div className="absolute inset-0 bg-dark-900/60" />

        <div className="relative z-10 max-w-4xl mx-auto px-6 lg:px-8 text-center">
          <p className="text-accent text-xs tracking-[0.3em] uppercase font-medium mb-5">
            Our Story
          </p>
          <h1 className="font-display text-5xl md:text-7xl text-dark-50 leading-[1.05] mb-6">
            Redefining Modern<br />
            <em className="not-italic text-accent">Fashion</em>
          </h1>
          <p className="text-dark-300 text-lg leading-relaxed max-w-2xl mx-auto">
            Since 2022, UrbanStyle has been bringing contemporary fashion to discerning customers who value quality, sustainability, and timeless design.
          </p>
        </div>
      </section>

      {/* ── OUR STORY ───────────────────────────────────── */}
      <section className="max-w-5xl mx-auto px-6 lg:px-8 py-24">
        <div className="grid grid-cols-1 md:grid-cols-2 gap-16">
          <div>
            <h2 className="font-display text-4xl text-dark-50 mb-6">
              Where It All Started
            </h2>
            <div className="space-y-4 text-dark-400 leading-relaxed">
              <p>
                UrbanStyle was born from a simple frustration: finding contemporary fashion that balanced quality, sustainability, and affordability felt impossible. So we decided to create it ourselves.
              </p>
              <p>
                What started as a small online boutique in 2022 has grown into a destination for modern wardrobe essentials. We work directly with emerging designers and established brands who share our values of craftsmanship and ethical production.
              </p>
              <p>
                Today, we serve thousands of customers across the globe, but our mission remains unchanged: to make great fashion accessible, sustainable, and effortlessly stylish.
              </p>
            </div>
          </div>

          <div>
            <h2 className="font-display text-4xl text-dark-50 mb-6">
              Our Philosophy
            </h2>
            <div className="space-y-4 text-dark-400 leading-relaxed">
              <p>
                We believe fashion should be an expression of who you are, not a compromise. That's why we curate collections that work for real life — pieces that transition seamlessly from work to weekend, season to season.
              </p>
              <p>
                Every item in our store is chosen for its quality, design, and versatility. We prioritize natural materials, ethical manufacturing, and timeless silhouettes that won't end up in a landfill next year.
              </p>
              <p>
                Fashion is personal, and so is our service. Whether you're building a capsule wardrobe or hunting for that perfect statement piece, we're here to help you find it.
              </p>
            </div>
          </div>
        </div>
      </section>

      {/* ── VALUES ───────────────────────────────────── */}
      <section className="bg-dark-950 py-24">
        <div className="max-w-7xl mx-auto px-6 lg:px-8">
          <div className="text-center mb-16">
            <p className="text-accent text-xs tracking-[0.3em] uppercase font-medium mb-3">
              What Drives Us
            </p>
            <h2 className="font-display text-4xl md:text-5xl text-dark-50">
              Our Core Values
            </h2>
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-6">
            {VALUES.map(({ icon: Icon, title, desc }) => (
              <div
                key={title}
                className="bg-dark-900 border border-dark-800 rounded-2xl p-6 hover:border-accent/30 transition-colors"
              >
                <div className="w-12 h-12 bg-accent/10 rounded-xl flex items-center justify-center mb-4">
                  <Icon className="w-6 h-6 text-accent" />
                </div>
                <h3 className="font-display text-dark-50 text-xl mb-3">{title}</h3>
                <p className="text-dark-400 text-sm leading-relaxed">{desc}</p>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* ── TEAM ───────────────────────────────────── */}
      <section className="max-w-7xl mx-auto px-6 lg:px-8 py-24">
        <div className="grid grid-cols-1 lg:grid-cols-2 gap-16 items-center">
          <div className="relative">
            <img
              src={TEAM_IMG}
              alt="UrbanStyle team"
              className="w-full h-[500px] object-cover rounded-xl"
            />
            <div className="absolute inset-0 rounded-xl ring-1 ring-inset ring-accent/10 pointer-events-none" />
          </div>

          <div>
            <p className="text-accent text-xs tracking-[0.3em] uppercase font-medium mb-5">
              The Team
            </p>
            <h2 className="font-display text-4xl text-dark-50 mb-6">
              Meet the People<br />Behind the Brand
            </h2>
            <p className="text-dark-400 leading-relaxed mb-5">
              Our team is a mix of fashion veterans, sustainability advocates, and customer experience experts. We come from diverse backgrounds, but we share a common passion: making great fashion accessible.
            </p>
            <p className="text-dark-400 leading-relaxed mb-8">
              From our buyers who travel the world discovering new designers, to our customer service team who ensure every order is perfect, everyone at UrbanStyle is committed to your style journey.
            </p>
            <div className="flex items-center gap-4 pt-4 border-t border-dark-800">
              <div>
                <div className="text-accent font-display text-3xl font-bold">25+</div>
                <div className="text-dark-500 text-sm">Team Members</div>
              </div>
              <div className="w-px h-12 bg-dark-800" />
              <div>
                <div className="text-accent font-display text-3xl font-bold">10+</div>
                <div className="text-dark-500 text-sm">Countries</div>
              </div>
              <div className="w-px h-12 bg-dark-800" />
              <div>
                <div className="text-accent font-display text-3xl font-bold">5K+</div>
                <div className="text-dark-500 text-sm">Happy Customers</div>
              </div>
            </div>
          </div>
        </div>
      </section>

      {/* ── CTA ───────────────────────────────────── */}
      <section className="bg-dark-950 py-24">
        <div className="max-w-4xl mx-auto px-6 lg:px-8 text-center">
          <h2 className="font-display text-4xl md:text-5xl text-dark-50 mb-6">
            Ready to Define Your Style?
          </h2>
          <p className="text-dark-400 text-lg mb-10 max-w-2xl mx-auto">
            Explore our curated collections and discover pieces that speak to who you are.
          </p>
          <Link
            to="/shop"
            className="inline-flex items-center gap-2 bg-accent hover:bg-accent/90 text-dark-900 font-semibold px-8 py-4 rounded-lg transition-colors text-lg"
          >
            Shop Collection <ArrowRight className="w-5 h-5" />
          </Link>
        </div>
      </section>

    </div>
  );
}
