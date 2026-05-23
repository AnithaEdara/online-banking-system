import { Link } from 'react-router-dom'
import { motion } from 'framer-motion'
import { ArrowRight, Shield, Zap, BarChart3, Globe, Lock } from 'lucide-react'
import { PageTransition, Button, Card } from '../../components/ui'
import { ROUTES } from '../../constants'

const features = [
  { icon: Zap, title: 'Instant Transfers', desc: 'Move money between accounts in real-time with zero friction.' },
  { icon: Shield, title: 'Bank-Grade Security', desc: 'JWT authentication, encrypted sessions, and fraud monitoring.' },
  { icon: BarChart3, title: 'Smart Analytics', desc: 'Visualize spending patterns and portfolio performance.' },
  { icon: Globe, title: 'Global Reach', desc: 'Manage beneficiaries and international-ready accounts.' },
  { icon: Lock, title: 'Privacy First', desc: 'Your data stays protected with enterprise compliance.' },
]

export default function Landing() {
  return (
    <PageTransition>
      <section className="relative overflow-hidden rounded-3xl border border-white/10 bg-gradient-to-br from-[#0A1628] via-[#0A1628] to-[#060D18] px-8 py-24 text-white md:px-16">
        <motion.div
          className="absolute -right-32 -top-32 h-96 w-96 rounded-full bg-[#C9A227]/20 blur-3xl"
          animate={{ scale: [1, 1.1, 1], opacity: [0.3, 0.5, 0.3] }}
          transition={{ duration: 8, repeat: Infinity }}
        />
        <motion.div
          initial={{ opacity: 0, y: 30 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.7 }}
          className="relative z-10 max-w-3xl"
        >
          <p className="text-sm uppercase tracking-[0.3em] text-[#C9A227]">Nova Bank</p>
          <h1 className="mt-4 text-5xl font-bold leading-tight md:text-6xl">
            Private wealth, <span className="gold-gradient-text">elevated</span>
          </h1>
          <p className="mt-6 text-lg text-slate-300">
            Experience enterprise-grade online banking with premium analytics, seamless transfers,
            and a dashboard designed for discerning clients.
          </p>
          <div className="mt-10 flex flex-wrap gap-4">
            <Link to={ROUTES.REGISTER}>
              <Button className="px-8 py-3 text-base" leftIcon={<ArrowRight className="h-4 w-4" />}>
                Open Account
              </Button>
            </Link>
            <Link to={ROUTES.LOGIN}>
              <Button variant="secondary" className="px-8 py-3 text-base text-white">
                Sign In
              </Button>
            </Link>
          </div>
        </motion.div>
      </section>

      <section id="features" className="mt-16 grid gap-6 md:grid-cols-2 lg:grid-cols-3">
        {features.map(({ icon: Icon, title, desc }, i) => (
          <motion.div
            key={title}
            initial={{ opacity: 0, y: 20 }}
            whileInView={{ opacity: 1, y: 0 }}
            viewport={{ once: true }}
            transition={{ delay: i * 0.1 }}
          >
            <Card className="h-full transition hover:border-[#C9A227]/30 hover:shadow-lg hover:shadow-[#C9A227]/5">
              <div className="flex h-12 w-12 items-center justify-center rounded-xl bg-[#C9A227]/15 text-[#C9A227]">
                <Icon className="h-6 w-6" />
              </div>
              <h3 className="mt-4 text-lg font-semibold">{title}</h3>
              <p className="mt-2 text-sm text-[var(--text-muted)]">{desc}</p>
            </Card>
          </motion.div>
        ))}
      </section>

      <section className="mt-16 rounded-3xl border border-[#C9A227]/20 bg-gradient-to-r from-[#C9A227]/10 to-transparent p-12 text-center">
        <h2 className="text-3xl font-bold">Ready to experience premium banking?</h2>
        <p className="mt-4 text-[var(--text-muted)]">Join thousands of clients who trust Nova Bank.</p>
        <Link to={ROUTES.REGISTER} className="mt-8 inline-block">
          <Button className="px-10 py-3">Get Started Today</Button>
        </Link>
      </section>
    </PageTransition>
  )
}
