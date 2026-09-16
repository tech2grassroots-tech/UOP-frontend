import {
  Accordion,
  AccordionContent,
  AccordionItem,
  AccordionTrigger,
  Button,
  Card,
} from '@/components/ui'
import { LandingFooter } from './footer'
import { LandingHeader } from './header'
import { Reveal } from './reveal'

const whyCards = [
  {
    title: 'Accelerated Growth',
    body: 'Curricula designed by industry leaders to get you job-ready in months, not years. Focus on practical, applied knowledge.',
    icon: '/landing/rocket.svg',
    iconBg: 'bg-[#eef2ff]',
  },
  {
    title: 'African Innovation',
    body: 'Contextualized learning that addresses real-world challenges and opportunities unique to the African continent.',
    icon: '/landing/globe-why.svg',
    iconBg: 'bg-[#eef2ff]',
    link: 'Learn our approach →',
  },
  {
    title: 'Expert Mentorship',
    body: 'Direct access to a network of seasoned professionals who provide guidance, feedback, and career advocacy.',
    icon: '/landing/handshake.svg',
    iconBg: 'bg-[#fdf0e6]',
  },
]

const stats = [
  { value: '3,200+', label: 'Graduates placed', sub: 'across 12 countries' },
  { value: '4 months', label: 'Average to job-ready', sub: 'from zero to hired' },
  { value: '80+', label: 'Employer partners', sub: 'actively hiring UOP grads' },
  { value: '92%', label: 'Placement rate', sub: 'within 6 months of graduation' },
]

const steps = [
  {
    n: '01',
    title: 'Choose a track',
    body: "Browse 30+ career tracks aligned to Africa's fastest-growing industries.",
  },
  {
    n: '02',
    title: 'Learn with mentors',
    body: 'Live sessions and async feedback from professionals shipping in the field.',
  },
  {
    n: '03',
    title: 'Build real projects',
    body: 'Graduate with a portfolio of work that employers can evaluate immediately.',
  },
  {
    n: '04',
    title: 'Get placed',
    body: 'Our career team connects you directly with 80+ hiring partners continent-wide.',
  },
]

const programs = [
  {
    tag: 'Most popular',
    title: 'AI Literacy & Prompt Engineering',
    description: 'Work confidently with AI tools in any industry role.',
    weeks: '6 weeks',
    image: '/landing/program-1.jpg',
  },
  {
    tag: 'High demand',
    title: 'Robotics & Embedded Coding',
    description: 'Build and program physical systems for African manufacturing.',
    weeks: '12 weeks',
    image: '/landing/program-2.jpg',
  },
  {
    tag: 'New',
    title: 'Digital Marketing & Growth',
    description: 'Drive measurable growth for African businesses using data.',
    weeks: '8 weeks',
    image: '/landing/program-3.jpg',
  },
  {
    tag: 'New',
    title: 'Animation & Motion Design',
    description: 'Produce broadcast-quality animation for global content studios.',
    weeks: '10 weeks',
    image: '/landing/program-4.jpg',
  },
]

const testimonials = [
  {
    quote:
      "I'd been trying to break into tech for two years. UOP's curriculum was the first thing that actually felt built for someone in Accra, not Silicon Valley. Landed my role 3 months after graduating.",
    name: 'Kwame Mensah',
    role: 'Now a Frontend Developer at Paystack',
    image: '/landing/kwame.jpg',
  },
  {
    quote:
      "The mentors weren't just lecturers — they were practicing professionals who opened doors. My mentor made one intro that led directly to my current job offer.",
    name: 'Amara Diallo',
    role: 'Product Designer at Flutterwave',
    image: '/landing/amara.jpg',
  },
  {
    quote:
      "UOP doesn't teach UX in the abstract. Every brief was grounded in real African user research. My portfolio looked nothing like generic bootcamp work — and employers noticed.",
    name: 'Ngozi Eze',
    role: 'UX Researcher at Andela',
    image: '/landing/ngozi.jpg',
  },
]

const instructors = [
  { name: 'Dr. Chidi Eze', role: 'Ex-Google Africa', image: '/landing/chidi.jpg' },
  { name: 'Emeka Okafor', role: 'Meta Engineering', image: '/landing/emeka.jpg' },
  { name: 'Fatima Al-Hassan', role: 'Microsoft Africa', image: '/landing/fatima.jpg' },
  { name: 'Tunde Adesanya', role: 'Paystack Staff', image: '/landing/tunde.jpg' },
  { name: 'Aisha Kamara', role: 'Flutterwave Design', image: '/landing/aisha.jpg' },
]

const partners = ['Google', 'Microsoft', 'Adobe', 'Paystack', 'Flutterwave', 'M-KOPA', 'Safaricom']

const faqs = [
  {
    q: 'Do I need a technical background to start?',
    a: 'No. Flagship tracks include foundations, and mentors help you close gaps as you go.',
  },
  {
    q: 'How much time should I set aside each week?',
    a: 'Most learners commit 8–12 hours a week across lessons, projects, and live sessions.',
  },
  {
    q: 'Are programs self-paced or cohort-based?',
    a: 'Core content is on-demand. Cohorts add deadlines, mentor reviews, and community standups.',
  },
  {
    q: 'What does the pay-as-you-learn model mean?',
    a: 'You enroll module by module so you invest as you progress, not in one large upfront fee.',
  },
  {
    q: 'Will I get a certificate?',
    a: 'Yes. Completing a flagship program unlocks a verifiable certificate and portfolio review.',
  },
  {
    q: 'Can I talk to an advisor before enrolling?',
    a: 'Absolutely — use Talk to an advisor and we will help you pick the right track.',
  },
]

export function LandingPage() {
  return (
    <div className="min-h-dvh overflow-x-clip bg-surface text-ink">
      <LandingHeader />

      <main>
        {/* Hero — Figma 110:1550 */}
        <section className="mx-auto max-w-[1060px] px-4 pb-6 pt-4 sm:px-6 sm:pb-8 sm:pt-8 lg:px-0">
          <Reveal>
          <div
            className="grid overflow-hidden rounded-[16px] sm:min-h-[480px] sm:rounded-[20px] lg:grid-cols-[1.15fr_0.85fr]"
            style={{
              backgroundImage:
                'linear-gradient(150.86deg, rgb(238, 242, 255) 0%, rgb(219, 225, 255) 60%, rgb(199, 212, 255) 100%)',
            }}
          >
            <div className="flex flex-col justify-center gap-6 px-5 py-8 sm:px-10 sm:py-12">
              {/* Figma pill badge — white + border + brand text */}
              <div className="inline-flex w-fit max-w-full items-center gap-2 rounded-full border border-border bg-white px-3 py-1.5 shadow-[0_1px_2px_rgba(0,0,0,0.04)]">
                <svg
                  viewBox="0 0 14 14"
                  fill="none"
                  aria-hidden
                  className="size-3.5 shrink-0"
                >
                  <circle cx="7" cy="7" r="5.25" stroke="#316BF3" strokeWidth="0.875" />
                  <path
                    d="M4.67 7c0-2.04.87-3.5 2.33-5.25C8.45 3.5 9.32 4.96 9.32 7S8.45 10.49 7 12.24C5.54 10.49 4.67 9.04 4.67 7Z"
                    stroke="#316BF3"
                    strokeWidth="0.875"
                  />
                  <path d="M2.04 5.25h9.9M2.04 8.74h9.9" stroke="#316BF3" strokeWidth="0.875" />
                </svg>
                <span className="whitespace-nowrap text-[12px] font-semibold leading-[18px] text-brand">
                  Africa&apos;s Premier Digital Academy
                </span>
              </div>

              <h1 className="text-[32px] font-bold leading-[1.12] tracking-[-1px] text-ink sm:text-[40px] sm:leading-[1.1] md:text-[48px] md:leading-[52.8px]">
                <span className="block">Your Purpose,</span>
                <span className="block text-brand">Powered by Excellence.</span>
              </h1>

              <p className="max-w-[400px] text-[15px] leading-[24px] text-ink-muted sm:text-[16px] sm:leading-[26px]">
                Accelerate your career with world-class education designed for the modern African
                professional. Master high-demand skills, connect with industry leaders, and shape
                the future of innovation on the continent.
              </p>

              <div>
                <Button variant="primary" size="lg" className="w-full rounded-[10px] sm:w-auto">
                  Join Now
                  <img src="/landing/arrow.svg" alt="" className="size-4 brightness-0 invert" />
                </Button>
              </div>

              <div className="flex items-center gap-3">
                <div className="flex shrink-0 items-center">
                  {['/landing/avatar-1.jpg', '/landing/avatar-2.jpg', '/landing/avatar-3.jpg'].map(
                    (src, i) => (
                      <img
                        key={src}
                        src={src}
                        alt=""
                        className={`size-8 rounded-full border-2 border-white object-cover ${i > 0 ? '-ml-2' : ''}`}
                      />
                    ),
                  )}
                </div>
                <p className="min-w-0 text-[13px] font-medium leading-[19.5px] text-ink-muted">
                  10,000+ professionals already learning
                </p>
              </div>
            </div>

            <div className="relative hidden aspect-[4/3] min-h-[220px] sm:aspect-auto sm:min-h-[340px] md:block lg:min-h-full">
              <img
                src="/landing/hero.jpg"
                alt="Professionals collaborating"
                className="absolute inset-0 size-full object-cover"
              />
              <div className="absolute right-3 bottom-3 left-3 flex max-w-[220px] items-center gap-3 rounded-[12px] bg-white px-4 py-3 shadow-[0px_4px_10px_rgba(0,0,0,0.12)] transition-transform duration-300 hover:-translate-y-0.5 sm:right-6 sm:bottom-6 sm:left-auto sm:min-w-[180px]">
                <div className="flex size-9 shrink-0 items-center justify-center rounded-full bg-brand-tint">
                  <img src="/landing/chart.svg" alt="" className="size-[18px]" />
                </div>
                <div className="min-w-0">
                  <p className="text-[12px] font-semibold leading-[18px] text-ink">Career Growth</p>
                  <p className="text-[11px] leading-[16.5px] text-ink-muted">92% placement rate</p>
                  <div className="mt-1.5 h-1 w-[120px] max-w-full overflow-hidden rounded-full bg-avatar">
                    <div className="h-full w-[92%] rounded-full bg-brand" />
                  </div>
                </div>
              </div>
            </div>
          </div>
          </Reveal>
        </section>

        {/* Why Choose */}
        <section className="mx-auto max-w-[1060px] px-4 py-12 sm:px-6 sm:py-16 lg:px-0" id="community">
          <div className="mx-auto max-w-[500px] text-center">
            <h2 className="text-[26px] font-bold leading-8 text-ink sm:text-[32px] sm:leading-10">Why Choose UOP?</h2>
            <p className="mt-3 text-[15px] leading-6 text-ink-muted sm:text-[16px]">
              We bridge the gap between traditional academia and the dynamic needs of the modern tech
              ecosystem.
            </p>
          </div>
          <div className="mt-8 grid gap-4 md:grid-cols-3">
            {whyCards.map((card, i) => (
              <Reveal key={card.title} delay={i * 80}>
                <article
                  className="group flex h-full cursor-default flex-col gap-4 rounded-2xl border border-border bg-surface p-6 shadow-card transition-[background-color,border-color,box-shadow,transform,color] duration-300 ease-out hover:-translate-y-1 hover:border-transparent hover:bg-brand-dark hover:shadow-[var(--shadow-card-hover)] active:border-transparent active:bg-brand-dark sm:p-7"
                >
                  <span
                    className={`inline-flex size-12 items-center justify-center rounded-[10px] transition-colors duration-300 ${card.iconBg} group-hover:bg-white/15`}
                  >
                    <img
                      src={card.icon}
                      alt=""
                      className="size-[22px] transition-[filter] duration-300 group-hover:brightness-0 group-hover:invert"
                    />
                  </span>
                  <div>
                    <h3 className="text-[18px] font-semibold leading-[27px] text-ink transition-colors duration-300 group-hover:text-on-brand group-active:text-on-brand">
                      {card.title}
                    </h3>
                    <p className="mt-2 text-[14px] leading-[22px] text-ink-muted transition-colors duration-300 group-hover:text-white/70 group-active:text-white/70">
                      {card.body}
                    </p>
                  </div>
                  {card.link ? (
                    <a
                      href="#programs"
                      className="mt-auto text-[13px] font-semibold text-brand-secondary transition-colors duration-300 group-hover:text-brand"
                    >
                      {card.link}
                    </a>
                  ) : (
                    <span className="mt-auto h-5" aria-hidden />
                  )}
                </article>
              </Reveal>
            ))}
          </div>
        </section>

        {/* Stats */}
        <section className="border-y border-border bg-surface py-8 sm:py-10">
          <div className="mx-auto grid max-w-[1060px] gap-3 px-4 sm:grid-cols-2 sm:gap-4 sm:px-6 lg:grid-cols-4 lg:px-0">
            {stats.map((stat, i) => (
              <Reveal key={stat.label} delay={i * 60}>
                <Card className="rounded-md p-5 shadow-card transition-[transform,box-shadow,border-color] duration-300 ease-out hover:-translate-y-0.5 hover:border-brand/30 hover:shadow-[var(--shadow-card-hover)]">
                  <div className="mb-1 flex size-6 items-center justify-center rounded-full bg-brand-tint">
                    <img src="/landing/rocket.svg" alt="" className="size-3" />
                  </div>
                  <p className="text-[28px] font-bold leading-[35px] text-ink">{stat.value}</p>
                  <p className="text-[13px] font-semibold leading-[19.5px] text-ink">{stat.label}</p>
                  <p className="text-[12px] leading-[18px] text-ink-muted">{stat.sub}</p>
                </Card>
              </Reveal>
            ))}
          </div>
        </section>

        {/* How it works */}
        <section className="mx-auto max-w-[1060px] px-4 py-12 sm:px-6 sm:py-16 lg:px-0" id="resources">
          <div className="mx-auto max-w-[424px] text-center">
            <h2 className="text-[26px] font-bold leading-8 text-ink sm:text-[32px] sm:leading-10">How it works</h2>
            <p className="mt-3 text-[15px] leading-6 text-ink-muted sm:text-[16px]">
              Four steps from where you are to where you want to be.
            </p>
          </div>
          <div className="mt-8 grid gap-4 sm:mt-10 sm:grid-cols-2 lg:grid-cols-4">
            {steps.map((step, i) => (
              <Reveal key={step.n} delay={i * 70}>
                <article className="group h-full cursor-default rounded-2xl border border-border bg-surface p-6 shadow-card transition-[background-color,border-color,box-shadow,transform] duration-300 ease-out hover:-translate-y-1 hover:border-transparent hover:bg-brand-dark hover:shadow-[var(--shadow-card-hover)] active:border-transparent active:bg-brand-dark">
                  <div className="mb-4 flex items-center gap-3">
                    <span className="inline-flex size-11 items-center justify-center rounded-[10px] bg-[#eef2ff] transition-colors duration-300 group-hover:bg-white/15">
                      <img
                        src="/landing/rocket.svg"
                        alt=""
                        className="size-5 transition-[filter] duration-300 group-hover:brightness-0 group-hover:invert"
                      />
                    </span>
                    <span className="text-[22px] font-bold text-brand-secondary transition-colors duration-300 group-hover:text-brand">
                      {step.n}
                    </span>
                  </div>
                  <h3 className="text-[14px] font-semibold text-ink transition-colors duration-300 group-hover:text-on-brand">
                    {step.title}
                  </h3>
                  <p className="mt-2 text-[13px] leading-5 text-ink-muted transition-colors duration-300 group-hover:text-white/65">
                    {step.body}
                  </p>
                </article>
              </Reveal>
            ))}
          </div>
        </section>

        {/* Flagship programs — Figma exact structure */}
        <section className="mx-auto max-w-[1060px] px-4 py-12 sm:px-6 sm:py-16 lg:px-0" id="programs">
          <div className="flex flex-col gap-4 sm:flex-row sm:items-end sm:justify-between">
            <div>
              <h2 className="text-[26px] font-bold leading-8 text-ink sm:text-[32px] sm:leading-10">Flagship programs</h2>
              <p className="mt-2 text-[15px] leading-6 text-ink-muted sm:text-[16px]">
                Concrete skills. Measurable outcomes. Designed for where you&apos;re headed.
              </p>
            </div>
            <Button variant="link" size="md" asChild className="self-start text-[14px] text-brand sm:self-auto">
              <a href="#programs">View all programs →</a>
            </Button>
          </div>

          <div className="mt-8 grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
            {programs.map((program, i) => (
              <Reveal key={program.title} delay={i * 70}>
                <article className="group flex h-full flex-col overflow-hidden rounded-md border border-border bg-surface transition-[transform,box-shadow,border-color] duration-300 ease-out hover:-translate-y-1 hover:border-brand/25 hover:shadow-[var(--shadow-card-hover)]">
                  <div className="relative flex h-[154px] flex-col justify-between px-5 py-2.5">
                    <img
                      src={program.image}
                      alt=""
                      className="absolute inset-0 size-full object-cover transition-transform duration-500 ease-out group-hover:scale-105"
                    />
                    <div className="absolute inset-0 bg-gradient-to-t from-black/55 to-black/10" />
                    <span className="relative z-[1] w-fit rounded-full bg-on-brand px-2 py-0.5 text-[10px] font-semibold uppercase tracking-[0.25px] text-brand">
                      {program.tag}
                    </span>
                    <h3 className="relative z-[1] max-w-[149px] text-[14px] font-bold leading-[1.25] text-on-brand">
                      {program.title}
                    </h3>
                  </div>
                  <div className="flex flex-1 flex-col">
                    <p className="border-b border-border p-2.5 text-[13px] leading-5 text-ink-muted">
                      {program.description}
                    </p>
                    <div className="m-2.5 flex h-[38px] items-center justify-between gap-3 rounded-[20px] bg-brand px-[15px] transition-colors duration-200 group-hover:bg-brand-secondary">
                      <span className="text-[12px] font-medium text-on-brand">{program.weeks}</span>
                      <Button
                        variant="inverse"
                        size="sm"
                        className="h-auto rounded-[15px] px-2.5 py-0.5 text-[12px] text-brand-secondary transition-colors hover:bg-brand-subtle active:bg-brand-tint/60"
                      >
                        Explore →
                      </Button>
                    </div>
                  </div>
                </article>
              </Reveal>
            ))}
          </div>
        </section>

        {/* Testimonials */}
        <section className="mx-auto max-w-[1060px] px-4 py-12 sm:px-6 sm:py-16 lg:px-0">
          <div className="text-center">
            <h2 className="text-[26px] font-bold leading-8 text-ink sm:text-[32px] sm:leading-10">Real outcomes, real people</h2>
            <p className="mt-3 text-[15px] leading-6 text-ink-muted sm:text-[16px]">
              From learners who were exactly where you are now.
            </p>
          </div>
          <div className="mt-8 grid gap-4 sm:mt-10 md:grid-cols-3">
            {testimonials.map((item, i) => (
              <Reveal key={item.name} delay={i * 80}>
                <Card className="flex h-full flex-col gap-4 rounded-2xl p-6 shadow-card transition-[transform,box-shadow] duration-300 ease-out hover:-translate-y-1 hover:shadow-[var(--shadow-card-hover)]">
                  <div className="flex gap-0.5">
                    {Array.from({ length: 5 }).map((_, star) => (
                      <img key={star} src="/landing/star.svg" alt="" className="size-3.5" />
                    ))}
                  </div>
                  <p className="flex-1 text-[14px] leading-[22px] text-ink">&ldquo;{item.quote}&rdquo;</p>
                  <div className="flex items-center gap-3 border-t border-border pt-3">
                    <img src={item.image} alt="" className="size-10 rounded-full object-cover" />
                    <div className="min-w-0">
                      <p className="text-[13px] font-semibold text-ink">{item.name}</p>
                      <p className="text-[12px] text-ink-muted">{item.role}</p>
                    </div>
                  </div>
                </Card>
              </Reveal>
            ))}
          </div>
        </section>

        {/* Instructors */}
        <section className="mx-auto max-w-[1060px] px-4 py-12 sm:px-6 sm:py-16 lg:px-0">
          <div className="mx-auto max-w-[520px] text-center">
            <h2 className="text-[26px] font-bold leading-8 text-ink sm:text-[32px] sm:leading-10">Learn from practitioners</h2>
            <p className="mt-3 text-[15px] leading-6 text-ink-muted sm:text-[16px]">
              Mentors who still ship — not theorists reading from a deck.
            </p>
          </div>
          <div className="mt-8 flex flex-wrap items-start justify-center gap-6 sm:mt-10 sm:gap-10">
            {instructors.map((person) => (
              <div key={person.name} className="flex w-[42%] max-w-32 flex-col items-center text-center sm:w-32">
                <img
                  src={person.image}
                  alt=""
                  className="size-16 rounded-full object-cover ring-2 ring-border sm:size-20"
                />
                <p className="mt-3 text-[13px] font-semibold text-ink">{person.name}</p>
                <p className="mt-1 text-[12px] text-ink-muted">{person.role}</p>
              </div>
            ))}
          </div>
          <p className="mt-10 text-center text-[12px] font-semibold uppercase tracking-wide text-ink-muted sm:mt-12">
            Hiring partner organisations
          </p>
          <div className="mt-5 flex flex-wrap items-center justify-center gap-2 sm:gap-3">
            {partners.map((name) => (
              <span
                key={name}
                className="rounded-full border border-border bg-surface-subtle px-3 py-1.5 text-[12px] font-semibold text-ink/40 sm:px-4 sm:py-2 sm:text-[13px]"
              >
                {name}
              </span>
            ))}
          </div>
        </section>

        {/* CTA */}
        <section className="mx-auto max-w-[1060px] px-4 py-6 sm:px-6 sm:py-8 lg:px-0">
          <Card tone="dark" className="rounded-2xl border-0 bg-brand-dark px-5 py-10 text-center sm:px-12 sm:py-14">
            <h2 className="mx-auto max-w-2xl text-[26px] font-bold leading-8 text-on-brand sm:text-[32px] sm:leading-10">
              Your career pivot starts here — not someday.
            </h2>
            <p className="mx-auto mt-4 max-w-xl text-[15px] leading-6 text-on-dark-muted sm:text-[16px]">
              Join 10,000+ professionals who chose purpose over comfort. Apply in 5 minutes — no CV
              required.
            </p>
            <div className="mt-8 flex flex-col items-stretch justify-center gap-3 sm:flex-row sm:flex-wrap sm:items-center">
              <Button variant="inverse" size="lg" className="w-full sm:w-auto">
                Start Learning
                <img src="/landing/arrow.svg" alt="" />
              </Button>
              <Button variant="on-dark" size="lg" className="w-full sm:w-auto">
                Talk to an advisor
              </Button>
            </div>
          </Card>
        </section>

        {/* FAQ */}
        <section className="mx-auto max-w-[720px] px-4 py-12 sm:px-6 sm:py-16 lg:px-0">
          <div className="text-center">
            <h2 className="text-[26px] font-bold leading-8 text-ink sm:text-[32px] sm:leading-10">Questions we hear every day</h2>
            <p className="mt-3 text-[15px] leading-6 text-ink-muted sm:text-[16px]">
              Straight answers before you enroll.
            </p>
          </div>
          <Accordion type="single" collapsible className="mt-8 sm:mt-10">
            {faqs.map((item) => (
              <AccordionItem key={item.q} value={item.q}>
                <AccordionTrigger className="text-left">{item.q}</AccordionTrigger>
                <AccordionContent>{item.a}</AccordionContent>
              </AccordionItem>
            ))}
          </Accordion>
        </section>
      </main>

      <LandingFooter />
    </div>
  )
}
