import {
  Accordion,
  AccordionContent,
  AccordionItem,
  AccordionTrigger,
  Button,
  Card,
  toast,
} from '@/components/ui'
import { LandingFooter } from './footer'
import { LandingHeader } from './header'
import { Reveal } from './reveal'

const whyCards = [
  {
    title: 'Explore the vision',
    body: 'A clear roadmap for premium and practical learning built for ambitious professionals across Africa.',
    icon: '/landing/rocket.svg',
    iconBg: 'bg-[#eef2ff]',
    link: 'Explore the roadmap →',
  },
  {
    title: 'Community-led growth',
    body: 'A private, high-trust network of peers, mentors, and collaborators who move faster together.',
    icon: '/landing/globe-why.svg',
    iconBg: 'bg-[#eef2ff]',
    link: 'Join the community →',
  },
  {
    title: 'Curated resources',
    body: 'Actionable templates, playbooks, and learning tools designed to help you build, learn, and grow.',
    icon: '/landing/handshake.svg',
    iconBg: 'bg-[#fdf0e6]',
    link: 'See resources →',
  },
]

const stats = [
  { value: 'Jan 2027', label: 'Launch window', sub: 'Opening soon' },
  { value: '3 pillars', label: 'Explore', sub: 'Community and resources' },
  { value: 'Built for', label: 'African ambition', sub: 'Context-first learning' },
  { value: 'Early access', label: 'Waitlist now open', sub: 'Limited slots' },
]

const steps = [
  {
    n: '01',
    title: 'Explore the ecosystem',
    body: 'Navigate a clear roadmap for the learning tracks, outcomes, and opportunities UOP Academy is building for future-ready growth.',
  },
  {
    n: '02',
    title: 'Join a high-trust community',
    body: 'Connect with learners, mentors, and operators who are shaping a more practical, collaborative way to grow.',
  },
  {
    n: '03',
    title: 'Access practical resources',
    body: 'Use playbooks, templates, and learning tools designed to turn momentum into action from the very start.',
  },
]

const programs = [
  {
    tag: 'Coming soon',
    title: 'AI & Digital Fluency',
    description: 'Build confidence with modern tools, workflows, and decision-making for the AI era.',
    weeks: 'Launch 2027',
    image: '/landing/program-1.jpg',
  },
  {
    tag: 'Coming soon',
    title: 'Product & Design Thinking',
    description: 'Learn to research, prototype, and ship solutions that solve real-life problems.',
    weeks: 'Launch 2027',
    image: '/landing/program-2.jpg',
  },
  {
    tag: 'Coming soon',
    title: 'Digital Growth & Strategy',
    description: 'Turn business insight into execution with data, storytelling, and modern marketing systems.',
    weeks: 'Launch 2027',
    image: '/landing/program-3.jpg',
  },
  {
    tag: 'Coming soon',
    title: 'Career Acceleration Studio',
    description: 'Build a sharper portfolio, stronger positioning, and the momentum to land your next role.',
    weeks: 'Launch 2027',
    image: '/landing/program-4.jpg',
  },
]

const testimonials = [
  {
    quote:
      'The energy is already there. We are building a learning ecosystem that feels smarter, more human, and far more relevant to African ambition.',
    name: 'Early community member',
    role: 'Design & product learner',
    image: '/landing/kwame.jpg',
  },
  {
    quote:
      'A strong academy should help people move from expertise to opportunity. That is the standard we are building toward.',
    name: 'Strategy partner',
    role: 'Career ecosystem advisor',
    image: '/landing/amara.jpg',
  },
  {
    quote:
      'The future of work is not abstract. It is practical, portfolio-led, and community-powered. That is the culture UOP is preparing to unlock.',
    name: 'Founding supporter',
    role: 'Innovation leader',
    image: '/landing/ngozi.jpg',
  },
]

const instructors = [
  { name: 'Mentor network', role: 'Industry leaders', image: '/landing/chidi.jpg' },
  { name: 'Founding advisors', role: 'Experiential operators', image: '/landing/emeka.jpg' },
  { name: 'Product guides', role: 'Applied experts', image: '/landing/fatima.jpg' },
  { name: 'Career coaches', role: 'Hiring partners', image: '/landing/tunde.jpg' },
  { name: 'Community hosts', role: 'Peer learning leads', image: '/landing/aisha.jpg' },
]

const partners = ['Google', 'Microsoft', 'Adobe', 'Paystack', 'Flutterwave', 'M-KOPA', 'Safaricom']

const faqs = [
  {
    q: 'When is UOP opening?',
    a: 'UOP is coming soon in January 2027. Early access is now open through the waitlist so you can be first to know when registration starts.',
  },
  {
    q: 'What is the experience like?',
    a: 'We are building a premium, context-aware learning environment rooted in practical work, community support, and curated resources for real-world growth.',
  },
  {
    q: 'Will there still be community and resources?',
    a: 'Yes. Community, resource hubs, and guided exploration are central to the experience we are designing for learners and partners alike.',
  },
  {
    q: 'Can I join the waitlist now?',
    a: 'Absolutely. Use the form below to reserve your place and receive launch updates as we approach January 2027.',
  },
  {
    q: 'Who is UOP for?',
    a: 'UOP is designed for ambitious learners, early-career professionals, and partners who want a more practical and purpose-driven path to growth.',
  },
  {
    q: 'Will there be mentorship?',
    a: 'Yes. Our experience is built to combine structured learning, access to expert guidance, and a strong peer community that supports progress.',
  },
]

export function LandingPage() {
  const handleWaitlistSubmit = async (event: React.FormEvent<HTMLFormElement>) => {
    event.preventDefault()

    const form = event.currentTarget
    const formData = new FormData(form)

    try {
      const response = await fetch(form.action, {
        method: 'POST',
        body: formData,
        headers: {
          Accept: 'application/json',
        },
      })

      if (!response.ok) {
        throw new Error('Submission failed')
      }

      form.reset()
      toast.success('You are on the waitlist. We will be in touch soon.')
    } catch {
      toast.error('Something went wrong. Please try again.')
    }
  }

  return (
    <div className="min-h-dvh overflow-x-clip bg-surface text-ink">
      <LandingHeader />

      <main>
        <section className="mx-auto max-w-[1060px] px-4 pb-6 pt-4 sm:px-6 sm:pb-8 sm:pt-8 lg:px-0">
          <Reveal>
            <div className="relative overflow-hidden rounded-[28px] border border-[#e6eaf2] bg-[#f7f8fb] shadow-[0_18px_50px_-34px_rgba(15,23,42,0.28)]">
              <div className="absolute inset-0 bg-[linear-gradient(135deg,rgba(255,255,255,0.96),rgba(244,246,251,0.95))]" />
              <div className="absolute -left-8 top-12 h-44 w-44 rounded-full border border-[#e3e8f4] bg-white/60 blur-3xl" />
              <div className="absolute -right-10 bottom-0 h-52 w-52 rounded-full border border-[#e4e8f4] bg-[#edf2ff]/70 blur-3xl" />

              <div className="relative grid gap-8 px-5 py-8 sm:px-8 sm:py-10 lg:grid-cols-[1.08fr_0.92fr] lg:px-10 lg:py-12">
                <div className="flex flex-col justify-center gap-6">
                  <div className="inline-flex w-fit items-center gap-2 rounded-full border border-[#dfe6f0] bg-white/80 px-3 py-1.5 shadow-[0_1px_3px_rgba(15,23,42,0.04)] backdrop-blur-sm">
                    <span className="inline-flex size-2.5 rounded-full bg-[#0f172a]" aria-hidden />
                    <span className="text-[11px] font-semibold uppercase tracking-[0.22em] text-[#0f172a]">
                      UOP Academy
                    </span>
                  </div>

                  <div className="space-y-4">
                    <p className="text-[12px] font-semibold uppercase tracking-[0.28em] text-[#5a677b]">
                      Coming January 2027
                    </p>
                    <h1 className="max-w-[560px] text-[32px] font-bold leading-[1.02] tracking-[-0.05em] text-[#0b1422] sm:text-[42px] md:text-[54px]">
                      A sharper path to growth,
                      <span className="mt-2 block text-[#38465d]">for the people building the future.</span>
                    </h1>
                    <p className="max-w-[500px] text-[15px] leading-[26px] text-[#4b5868] sm:text-[16px]">
                      We are preparing a premium learning experience built around Explore, Community,
                      and Resources — designed to help ambitious people learn with clarity,
                      confidence, and momentum.
                    </p>
                  </div>

                  <div className="flex flex-col gap-3 sm:flex-row sm:items-center">
                    <Button asChild variant="brand" size="lg" className="w-full rounded-[10px] sm:w-auto">
                      <a href="#waitlist">Join the waitlist</a>
                    </Button>
                    <Button asChild variant="secondary" size="lg" className="w-full rounded-[10px] sm:w-auto">
                      <a href="#resources">Explore the vision</a>
                    </Button>
                  </div>

                  <div className="flex flex-col gap-2 border-t border-[#e0e6f0] pt-4 text-[13px] text-[#49596f] sm:flex-row sm:items-center sm:gap-4">
                    <span className="font-semibold text-[#132033]">Early access:</span>
                    <span>Founders • Learners • Builders • Partners</span>
                  </div>
                </div>

                <div className="relative flex items-center justify-center lg:justify-end">
                  <div className="w-full max-w-[360px] rounded-[24px] border border-[#e4e9f2] bg-white/75 p-5 shadow-[0_12px_28px_-22px_rgba(15,23,42,0.25)] backdrop-blur-sm">
                    <div className="flex items-center justify-between gap-3 border-b border-[#edf1f7] pb-3">
                      <div>
                        <p className="text-[11px] font-semibold uppercase tracking-[0.22em] text-[#6b778a]">
                          Launch window
                        </p>
                        <p className="mt-2 text-[28px] font-bold tracking-[-0.05em] text-[#0d1728]">
                          Jan 2027
                        </p>
                      </div>
                      <div className="flex size-11 items-center justify-center rounded-full bg-[#edf2ff] text-[#1d4cc7]">
                        <img src="/landing/chart.svg" alt="" className="size-5" />
                      </div>
                    </div>

                    <div className="mt-4 space-y-3">
                      <div className="flex items-center justify-between rounded-2xl border border-[#edf1f7] bg-[#f9fafc] px-3 py-2.5">
                        <span className="text-[11px] font-semibold uppercase tracking-[0.18em] text-[#68788d]">
                          Explore
                        </span>
                        <span className="text-[12px] font-medium text-[#1d4cc7]">Roadmap</span>
                      </div>
                      <div className="flex items-center justify-between rounded-2xl border border-[#edf1f7] bg-[#f9fafc] px-3 py-2.5">
                        <span className="text-[11px] font-semibold uppercase tracking-[0.18em] text-[#68788d]">
                          Community
                        </span>
                        <span className="text-[12px] font-medium text-[#1d4cc7]">Network</span>
                      </div>
                      <div className="flex items-center justify-between rounded-2xl border border-[#edf1f7] bg-[#f9fafc] px-3 py-2.5">
                        <span className="text-[11px] font-semibold uppercase tracking-[0.18em] text-[#68788d]">
                          Resources
                        </span>
                        <span className="text-[12px] font-medium text-[#1d4cc7]">Tools</span>
                      </div>
                    </div>

                    <div className="mt-4 rounded-2xl border border-[#e1e7f4] bg-gradient-to-r from-[#f8faff] to-[#f2f6ff] p-3">
                      <p className="text-[11px] font-semibold uppercase tracking-[0.18em] text-[#6c7d94]">
                        Experience
                      </p>
                      <p className="mt-2 text-[17px] font-semibold text-[#0d1728]">Structured, real, and community-led.</p>
                    </div>
                  </div>
                </div>
              </div>
            </div>
          </Reveal>
        </section>

        <section className="mx-auto max-w-[1060px] px-4 py-12 sm:px-6 sm:py-16 lg:px-0" id="community">
          <div className="mx-auto max-w-[560px] text-center">
            <h2 className="text-[26px] font-bold leading-8 text-ink sm:text-[32px] sm:leading-10">
              Built for people who want more than theory.
            </h2>
            <p className="mt-3 text-[15px] leading-6 text-ink-muted sm:text-[16px]">
              UOP is being shaped around the things that matter most: thoughtful learning,
              real momentum, and a strong professional community that helps you move forward.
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
                      href="#resources"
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

        <section className="mx-auto max-w-[1060px] px-4 py-12 sm:px-6 sm:py-16 lg:px-0" id="resources">
          <div className="mx-auto max-w-[500px] text-center">
            <p className="text-[12px] font-semibold uppercase tracking-[0.22em] text-[#586a80]">
              The UOP platform
            </p>
            <h2 className="mt-3 text-[26px] font-bold leading-8 text-ink sm:text-[32px] sm:leading-10">
              A clearer path to growth.
            </h2>
            <p className="mt-3 text-[15px] leading-6 text-ink-muted sm:text-[16px]">
              We are designing a learning environment where people can explore ideas, build real capability,
              and grow inside a strong community with resources that actually support progression.
            </p>
          </div>
          <div className="mt-9 grid gap-4 sm:mt-10 md:grid-cols-2 xl:grid-cols-4">
            {steps.map((step, i) => (
              <Reveal key={step.n} delay={i * 70}>
                <article className="group h-full cursor-default rounded-[22px] border border-border bg-surface p-6 shadow-card transition-[transform,box-shadow,border-color,background-color] duration-300 ease-out hover:-translate-y-1 hover:border-[#dfe7f7] hover:shadow-[0_14px_30px_-20px_rgba(17,24,39,0.25)]">
                  <div className="mb-5 flex items-center justify-between gap-3">
                    <span className="inline-flex size-11 items-center justify-center rounded-[12px] bg-[#eef4ff] text-[#2347b7]">
                      <img src="/landing/rocket.svg" alt="" className="size-5" />
                    </span>
                    <span className="text-[22px] font-bold text-[#1b3b82]">{step.n}</span>
                  </div>
                  <h3 className="text-[16px] font-semibold text-ink">{step.title}</h3>
                  <p className="mt-2 text-[13px] leading-5 text-ink-muted">{step.body}</p>
                </article>
              </Reveal>
            ))}
          </div>
        </section>

        <section className="mx-auto max-w-[1060px] px-4 py-12 sm:px-6 sm:py-16 lg:px-0" id="programs">
          <div className="flex flex-col gap-4 sm:flex-row sm:items-end sm:justify-between">
            <div>
              <h2 className="text-[26px] font-bold leading-8 text-ink sm:text-[32px] sm:leading-10">
                What we&apos;re preparing.
              </h2>
              <p className="mt-2 text-[15px] leading-6 text-ink-muted sm:text-[16px]">
                A future-ready learning experience shaped around practical outcomes and modern careers.
              </p>
            </div>
            <Button variant="link" size="md" asChild className="self-start text-[14px] text-brand sm:self-auto">
              <a href="#waitlist">Get on the waitlist →</a>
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

        <section className="mx-auto max-w-[1060px] px-4 py-12 sm:px-6 sm:py-16 lg:px-0">
          <div className="text-center">
            <h2 className="text-[26px] font-bold leading-8 text-ink sm:text-[32px] sm:leading-10">
              Still building — but the direction is clear.
            </h2>
            <p className="mt-3 text-[15px] leading-6 text-ink-muted sm:text-[16px]">
              The foundation is being shaped around practical outcomes, quality guidance, and a thriving peer network.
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

        <section className="mx-auto max-w-[1060px] px-4 py-12 sm:px-6 sm:py-16 lg:px-0">
          <div className="mx-auto max-w-[520px] text-center">
            <h2 className="text-[26px] font-bold leading-8 text-ink sm:text-[32px] sm:leading-10">
              Guided by people who have done the work.
            </h2>
            <p className="mt-3 text-[15px] leading-6 text-ink-muted sm:text-[16px]">
              We are assembling the mentors, advisors, and operators who will help turn ambition into outcomes.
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
            Community partners and hiring organisations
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

        <section id="waitlist" className="mx-auto max-w-[1100px] px-4 py-8 sm:px-6 sm:py-10 lg:px-0">
          <div className="overflow-hidden rounded-[28px] border border-[#dfe5f1] bg-[#f7f9fc] p-5 shadow-[0_18px_45px_-32px_rgba(15,23,42,0.28)] sm:p-8 lg:p-10">
            <div className="mb-8 flex flex-col gap-4 border-b border-[#e3e8f2] pb-6 lg:flex-row lg:items-end lg:justify-between">
              <div className="max-w-[680px]">
                <span className="inline-flex items-center rounded-full border border-[#dfe7f7] bg-white px-2.5 py-1 text-[11px] font-semibold uppercase tracking-[0.24em] text-[#1c4ec5]">
                  UOP Founding Community
                </span>
                <h2 className="mt-4 text-[30px] font-bold leading-[1.05] tracking-[-0.05em] text-[#0b1422] sm:text-[40px] lg:text-[48px]">
                  Be Among the First to Build the Future.
                </h2>
              </div>
              <div className="rounded-2xl border border-[#dfe5f1] bg-white px-4 py-3 text-sm text-[#4b5868] shadow-[0_8px_20px_-20px_rgba(15,23,42,0.3)]">
                <div className="text-[11px] font-semibold uppercase tracking-[0.18em] text-[#64748b]">
                  Launching
                </div>
                <div className="mt-1 text-[20px] font-bold tracking-[-0.04em] text-[#0d1728]">
                  January 2027
                </div>
              </div>
            </div>

            <form
              id="waitlist-form"
              action="https://formspree.io/f/meaanake"
              method="POST"
              onSubmit={handleWaitlistSubmit}
              className="space-y-6"
            >
              <div className="grid gap-6 lg:grid-cols-2">
                <div className="space-y-6 rounded-[22px] border border-[#e3e8f1] bg-white p-4 sm:p-5">
                  <div>
                    <p className="mb-3 text-[12px] font-semibold uppercase tracking-[0.18em] text-[#586a80]">
                      1. Which best describes you?
                    </p>
                    <div className="grid gap-2 sm:grid-cols-2">
                      {['Student / young professional', 'Teacher / school leader', 'Professional / entrepreneur', 'Organization / potential partner'].map((option) => (
                        <label key={option} className="flex items-center gap-2 rounded-xl border border-[#e2e8f0] bg-[#f9fafc] px-3 py-2.5 text-[14px] text-[#223043]">
                          <input type="radio" name="best_describes_you" value={option} className="h-4 w-4 accent-[#1d4cc7]" />
                          <span>{option}</span>
                        </label>
                      ))}
                    </div>
                  </div>

                  <div>
                    <p className="mb-3 text-[12px] font-semibold uppercase tracking-[0.18em] text-[#586a80]">
                      2. What stage are you currently in?
                    </p>
                    <div className="grid gap-2 sm:grid-cols-2">
                      {['Secondary school', 'University / tertiary institution', 'Graduate / job seeker', 'Working professional / entrepreneur', 'Educator / parent / other'].map((option) => (
                        <label key={option} className="flex items-center gap-2 rounded-xl border border-[#e2e8f0] bg-[#f9fafc] px-3 py-2.5 text-[14px] text-[#223043]">
                          <input type="radio" name="current_stage" value={option} className="h-4 w-4 accent-[#1d4cc7]" />
                          <span>{option}</span>
                        </label>
                      ))}
                    </div>
                  </div>

                  <div>
                    <p className="mb-3 text-[12px] font-semibold uppercase tracking-[0.18em] text-[#586a80]">
                      3. What are your biggest development challenges? (Select up to 2)
                    </p>
                    <div className="grid gap-2 sm:grid-cols-2">
                      {['Career direction', 'Skills gap', 'Confidence / self-belief', 'Access to mentors', 'Finding opportunities', 'Digital / AI skills', 'Funding / affordability', 'Other'].map((option) => (
                        <label key={option} className="flex items-center gap-2 rounded-xl border border-[#e2e8f0] bg-[#f9fafc] px-3 py-2.5 text-[14px] text-[#223043]">
                          <input type="checkbox" name="development_challenges" value={option} className="h-4 w-4 accent-[#1d4cc7]" />
                          <span>{option}</span>
                        </label>
                      ))}
                    </div>
                  </div>

                  <div>
                    <p className="mb-3 text-[12px] font-semibold uppercase tracking-[0.18em] text-[#586a80]">
                      4. How serious is your biggest challenge?
                    </p>
                    <div className="space-y-2">
                      {['Minor — I can manage it', 'Moderate — it sometimes holds me back', 'Serious — it regularly limits my progress'].map((option) => (
                        <label key={option} className="flex items-center gap-2 rounded-xl border border-[#e2e8f0] bg-[#f9fafc] px-3 py-2.5 text-[14px] text-[#223043]">
                          <input type="radio" name="challenge_seriousness" value={option} className="h-4 w-4 accent-[#1d4cc7]" />
                          <span>{option}</span>
                        </label>
                      ))}
                    </div>
                  </div>
                </div>

                <div className="space-y-6 rounded-[22px] border border-[#e3e8f1] bg-white p-4 sm:p-5">
                  <div>
                    <p className="mb-3 text-[12px] font-semibold uppercase tracking-[0.18em] text-[#586a80]">
                      5. Where do you currently get learning, career guidance or opportunities?
                    </p>
                    <div className="grid gap-2">
                      {['YouTube / social media', 'Online course platforms', 'School / university', 'Mentors / personal networks', "I don't have a reliable source"].map((option) => (
                        <label key={option} className="flex items-center gap-2 rounded-xl border border-[#e2e8f0] bg-[#f9fafc] px-3 py-2.5 text-[14px] text-[#223043]">
                          <input type="radio" name="learning_source" value={option} className="h-4 w-4 accent-[#1d4cc7]" />
                          <span>{option}</span>
                        </label>
                      ))}
                    </div>
                  </div>

                  <div>
                    <p className="mb-3 text-[12px] font-semibold uppercase tracking-[0.18em] text-[#586a80]">
                      6. Which UOP benefit would be most valuable to you?
                    </p>
                    <div className="grid gap-2">
                      {['Discovering my purpose and career path', 'Practical skills and innovation projects', 'Access to experienced global mentors', 'Personalized scholarships, jobs and opportunities', 'AI learning support and growth tracking'].map((option) => (
                        <label key={option} className="flex items-center gap-2 rounded-xl border border-[#e2e8f0] bg-[#f9fafc] px-3 py-2.5 text-[14px] text-[#223043]">
                          <input type="radio" name="most_valuable_benefit" value={option} className="h-4 w-4 accent-[#1d4cc7]" />
                          <span>{option}</span>
                        </label>
                      ))}
                    </div>
                  </div>

                  <div>
                    <p className="mb-3 text-[12px] font-semibold uppercase tracking-[0.18em] text-[#586a80]">
                      7. What payment arrangement would make participation possible?
                    </p>
                    <div className="grid gap-2 sm:grid-cols-2">
                      {['Free or fully sponsored', 'Affordable pay-per-course', 'Low monthly subscription', 'School / employer-sponsored', 'Not sure yet'].map((option) => (
                        <label key={option} className="flex items-center gap-2 rounded-xl border border-[#e2e8f0] bg-[#f9fafc] px-3 py-2.5 text-[14px] text-[#223043]">
                          <input type="radio" name="payment_arrangement" value={option} className="h-4 w-4 accent-[#1d4cc7]" />
                          <span>{option}</span>
                        </label>
                      ))}
                    </div>
                  </div>

                  <div>
                    <p className="mb-3 text-[12px] font-semibold uppercase tracking-[0.18em] text-[#586a80]">
                      8. How would you like to be involved? (Select all that apply)
                    </p>
                    <div className="grid gap-2 sm:grid-cols-2">
                      {['Learn as a student', 'Mentor or guide others', 'Join the community', 'Partner with UOP', 'Refer a learner', 'Support scholarships'].map((option) => (
                        <label key={option} className="flex items-center gap-2 rounded-xl border border-[#e2e8f0] bg-[#f9fafc] px-3 py-2.5 text-[14px] text-[#223043]">
                          <input type="checkbox" name="involvement" value={option} className="h-4 w-4 accent-[#1d4cc7]" />
                          <span>{option}</span>
                        </label>
                      ))}
                    </div>
                  </div>
                </div>
              </div>

              <div className="rounded-[22px] border border-[#e1e7f0] bg-white p-4 sm:p-5">
                <p className="mb-4 text-[12px] font-semibold uppercase tracking-[0.18em] text-[#586a80]">
                  9. Your basic details
                </p>
                <div className="grid gap-4 md:grid-cols-3">
                  <div className="md:col-span-1">
                    <label htmlFor="waitlist-name" className="mb-1.5 block text-[12px] font-semibold text-[#1d2430]">
                      Full name
                    </label>
                    <input
                      id="waitlist-name"
                      name="name"
                      type="text"
                      autoComplete="name"
                      required
                      placeholder="Full name"
                      className="h-[44px] w-full rounded-xl border border-[#dfe5f1] bg-[#f8fafc] px-3 text-[14px] text-[#1c2431] placeholder:text-[#8a94a6] outline-none transition-shadow focus-visible:shadow-[0_0_0_3px_rgba(29,76,199,0.12)]"
                    />
                  </div>

                  <div className="md:col-span-1">
                    <label htmlFor="waitlist-email" className="mb-1.5 block text-[12px] font-semibold text-[#1d2430]">
                      Email address
                    </label>
                    <input
                      id="waitlist-email"
                      name="email"
                      type="email"
                      autoComplete="email"
                      required
                      placeholder="Email address"
                      className="h-[44px] w-full rounded-xl border border-[#dfe5f1] bg-[#f8fafc] px-3 text-[14px] text-[#1c2431] placeholder:text-[#8a94a6] outline-none transition-shadow focus-visible:shadow-[0_0_0_3px_rgba(29,76,199,0.12)]"
                    />
                  </div>

                  <div className="md:col-span-1">
                    <label htmlFor="waitlist-location" className="mb-1.5 block text-[12px] font-semibold text-[#1d2430]">
                      City, state and country
                    </label>
                    <input
                      id="waitlist-location"
                      name="location"
                      type="text"
                      placeholder="City, state and country"
                      className="h-[44px] w-full rounded-xl border border-[#dfe5f1] bg-[#f8fafc] px-3 text-[14px] text-[#1c2431] placeholder:text-[#8a94a6] outline-none transition-shadow focus-visible:shadow-[0_0_0_3px_rgba(29,76,199,0.12)]"
                    />
                  </div>
                </div>

                <div className="mt-4 flex items-center gap-2 text-[14px] text-[#223043]">
                  <input id="under18" name="under_18" type="checkbox" className="h-4 w-4 accent-[#1d4cc7]" />
                  <label htmlFor="under18">I am under 18 years old</label>
                </div>
              </div>

              <div className="rounded-[22px] border border-[#e1e7f0] bg-white p-4 sm:p-5">
                <p className="mb-3 text-[12px] font-semibold uppercase tracking-[0.18em] text-[#586a80]">
                  10. In one sentence, what would make UOP truly valuable to you?
                </p>
                <textarea
                  name="valuable_sentence"
                  rows={4}
                  placeholder="I wish there was a platform that could help me..."
                  className="w-full rounded-xl border border-[#dfe5f1] bg-[#f8fafc] px-3 py-2.5 text-[14px] text-[#1c2431] placeholder:text-[#8a94a6] outline-none transition-shadow focus-visible:shadow-[0_0_0_3px_rgba(29,76,199,0.12)]"
                />

                <div className="mt-4 space-y-3 text-[14px] text-[#223043]">
                  <label className="flex items-start gap-2">
                    <input type="checkbox" name="privacy_consent" className="mt-1 h-4 w-4 accent-[#1d4cc7]" />
                    <span>
                      I agree that UOP may use my responses for programme research and contact me about my selected interest, subject to its privacy notice.
                    </span>
                  </label>
                  <label className="flex items-start gap-2">
                    <input type="checkbox" name="future_updates" className="mt-1 h-4 w-4 accent-[#1d4cc7]" />
                    <span>Send me future UOP programme updates.</span>
                  </label>
                </div>
              </div>

              <div className="flex flex-col gap-3 border-t border-[#e3e8f2] pt-5 sm:flex-row sm:items-center sm:justify-between">
                <div className="flex flex-col gap-3 sm:flex-row sm:items-center">
                  <input type="hidden" name="_subject" value="UOP Academy founding community waitlist" />
                  <input type="hidden" name="_template" value="table" />
                  <Button type="submit" variant="brand" size="lg" className="w-full rounded-[12px] sm:w-auto">
                    Join the community
                  </Button>
                </div>
              </div>
            </form>
          </div>
        </section>

        <section className="mx-auto max-w-[720px] px-4 py-12 sm:px-6 sm:py-16 lg:px-0">
          <div className="text-center">
            <h2 className="text-[26px] font-bold leading-8 text-ink sm:text-[32px] sm:leading-10">
              Questions we expect early on
            </h2>
            <p className="mt-3 text-[15px] leading-6 text-ink-muted sm:text-[16px]">
              Clear answers before we open the doors.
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
