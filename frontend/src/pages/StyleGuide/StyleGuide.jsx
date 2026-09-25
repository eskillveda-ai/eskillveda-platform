import React, { useState } from 'react';
import {
  Button,
  Input,
  FormField,
  Card,
  CardHeader,
  CardTitle,
  CardDescription,
  CardContent,
  CardFooter,
  Badge,
  Skeleton,
  Modal,
  ModalHeader,
  ModalTitle,
  ModalDescription,
  ModalContent,
  ModalFooter,
} from '../../components/ui';
import { useTheme } from '../../contexts/ThemeContext';
import { Sun, Moon, Sparkles, Mail, CheckCircle2, AlertTriangle, ArrowRight } from 'lucide-react';

const StyleGuide = () => {
  const { theme, toggleTheme } = useTheme();
  const [modalOpen, setModalOpen] = useState(false);
  const [buttonLoading, setButtonLoading] = useState(false);
  const [inputValue, setInputValue] = useState('');

  const triggerLoading = () => {
    setButtonLoading(true);
    setTimeout(() => setButtonLoading(false), 2000);
  };

  return (
    <div className="container-fluid py-12 space-y-12">
      {/* Header Banner */}
      <div className="flex flex-col md:flex-row md:items-center justify-between gap-6 pb-6 border-b border-[var(--color-border-subtle)]">
        <div>
          <div className="flex items-center gap-2 mb-2">
            <Badge variant="pro">Design System</Badge>
            <Badge variant="ai">v2.0 Modernized</Badge>
          </div>
          <h1 className="text-3xl sm:text-4xl font-extrabold tracking-tight m-0">
            eSkillVeda Design System & Primitives
          </h1>
          <p className="text-[var(--color-text-secondary)] mt-2 max-w-2xl">
            Single source of truth for semantic design tokens, WCAG AA compliance, and production-grade atomic UI components.
          </p>
        </div>

        <div className="flex items-center gap-3">
          <Button
            variant="secondary"
            onClick={toggleTheme}
            leftIcon={theme === 'dark' ? <Sun size={18} className="text-amber-400" /> : <Moon size={18} className="text-blue-600" />}
          >
            {theme === 'dark' ? 'Switch to Light' : 'Switch to Dark'}
          </Button>
        </div>
      </div>

      {/* 1. Theme Tokens Showcase */}
      <section className="space-y-4">
        <h2 className="text-xl font-bold tracking-tight">1. Semantic Color Tokens</h2>
        <div className="grid grid-cols-2 sm:grid-cols-3 md:grid-cols-6 gap-3">
          <div className="p-4 rounded-[var(--radius-lg)] bg-[var(--color-primary)] text-white shadow-sm">
            <p className="text-xs font-semibold uppercase opacity-80">Primary</p>
            <p className="text-sm font-bold mt-1">Brand Blue</p>
          </div>
          <div className="p-4 rounded-[var(--radius-lg)] bg-[var(--color-accent)] text-slate-950 shadow-sm">
            <p className="text-xs font-semibold uppercase opacity-80">Accent</p>
            <p className="text-sm font-bold mt-1">eSkill Gold</p>
          </div>
          <div className="p-4 rounded-[var(--radius-lg)] bg-[var(--color-bg-surface)] border border-[var(--color-border-subtle)] shadow-sm">
            <p className="text-xs font-semibold uppercase text-[var(--color-text-muted)]">Surface</p>
            <p className="text-sm font-bold mt-1 text-[var(--color-text-primary)]">Card / Panel</p>
          </div>
          <div className="p-4 rounded-[var(--radius-lg)] bg-[var(--color-success)] text-white shadow-sm">
            <p className="text-xs font-semibold uppercase opacity-80">Success</p>
            <p className="text-sm font-bold mt-1">Emerald</p>
          </div>
          <div className="p-4 rounded-[var(--radius-lg)] bg-[var(--color-warning)] text-white shadow-sm">
            <p className="text-xs font-semibold uppercase opacity-80">Warning</p>
            <p className="text-sm font-bold mt-1">Amber</p>
          </div>
          <div className="p-4 rounded-[var(--radius-lg)] bg-[var(--color-error)] text-white shadow-sm">
            <p className="text-xs font-semibold uppercase opacity-80">Error</p>
            <p className="text-sm font-bold mt-1">Crimson</p>
          </div>
        </div>
      </section>

      {/* 2. Buttons Primitive */}
      <section className="space-y-4">
        <h2 className="text-xl font-bold tracking-tight">2. Atomic Buttons (CVA Variants & States)</h2>
        <div className="p-6 rounded-[var(--radius-lg)] bg-[var(--color-bg-surface)] border border-[var(--color-border-subtle)] space-y-6">
          <div>
            <p className="text-xs font-semibold uppercase text-[var(--color-text-muted)] mb-3">Variants</p>
            <div className="flex flex-wrap gap-3 items-center">
              <Button variant="primary">Primary</Button>
              <Button variant="secondary">Secondary</Button>
              <Button variant="outline">Outline</Button>
              <Button variant="ghost">Ghost</Button>
              <Button variant="accent">Accent Gold</Button>
              <Button variant="gradient" leftIcon={<Sparkles size={16} />}>Gradient</Button>
              <Button variant="danger">Danger</Button>
            </div>
          </div>

          <div>
            <p className="text-xs font-semibold uppercase text-[var(--color-text-muted)] mb-3">Sizes</p>
            <div className="flex flex-wrap gap-3 items-center">
              <Button size="sm">Small (sm)</Button>
              <Button size="md">Medium (md)</Button>
              <Button size="lg" rightIcon={<ArrowRight size={18} />}>Large (lg)</Button>
            </div>
          </div>

          <div>
            <p className="text-xs font-semibold uppercase text-[var(--color-text-muted)] mb-3">Interactive States</p>
            <div className="flex flex-wrap gap-3 items-center">
              <Button onClick={triggerLoading} isLoading={buttonLoading}>
                Click to Test Spinner
              </Button>
              <Button disabled>Disabled State</Button>
            </div>
          </div>
        </div>
      </section>

      {/* 3. Badges */}
      <section className="space-y-4">
        <h2 className="text-xl font-bold tracking-tight">3. Badges</h2>
        <div className="flex flex-wrap gap-2.5 p-6 rounded-[var(--radius-lg)] bg-[var(--color-bg-surface)] border border-[var(--color-border-subtle)]">
          <Badge variant="default">Default</Badge>
          <Badge variant="pro">Pro Member</Badge>
          <Badge variant="ai">AI Powered</Badge>
          <Badge variant="success">Enrolled</Badge>
          <Badge variant="warning">In Progress</Badge>
          <Badge variant="danger">Expired</Badge>
          <Badge variant="outline">Certificated</Badge>
        </div>
      </section>

      {/* 4. Form Fields & Inputs */}
      <section className="space-y-4">
        <h2 className="text-xl font-bold tracking-tight">4. Accessible Form Fields & Inputs</h2>
        <div className="grid grid-cols-1 md:grid-cols-2 gap-6 p-6 rounded-[var(--radius-lg)] bg-[var(--color-bg-surface)] border border-[var(--color-border-subtle)]">
          <FormField label="Email Address" required helperText="We'll never share your email with anyone.">
            <Input
              type="email"
              placeholder="you@eskillveda.com"
              leftIcon={<Mail size={16} />}
              value={inputValue}
              onChange={(e) => setInputValue(e.target.value)}
            />
          </FormField>

          <FormField label="Error State Simulation" error="Please enter a valid password (minimum 8 characters)">
            <Input type="password" defaultValue="123" />
          </FormField>
        </div>
      </section>

      {/* 5. Composable Cards */}
      <section className="space-y-4">
        <h2 className="text-xl font-bold tracking-tight">5. Composable Cards</h2>
        <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
          <Card interactive>
            <CardHeader>
              <div className="flex items-center justify-between mb-1">
                <Badge variant="ai">Full Stack AI</Badge>
                <span className="text-xs text-[var(--color-text-muted)]">12 Weeks</span>
              </div>
              <CardTitle>AI Application Engineering</CardTitle>
              <CardDescription>Master generative AI models and deployment architectures.</CardDescription>
            </CardHeader>
            <CardContent>
              <p className="text-sm text-[var(--color-text-secondary)]">
                Interactive hands-on labs with real-world industry mentors from top tech companies.
              </p>
            </CardContent>
            <CardFooter>
              <span className="font-bold text-[var(--color-primary)]">Free with Pro</span>
              <Button size="sm" variant="primary">Enroll Now</Button>
            </CardFooter>
          </Card>

          <Card>
            <CardHeader>
              <CardTitle>Accessible Dialog Trigger</CardTitle>
              <CardDescription>WCAG compliant modal with keyboard focus trap and backdrop blur.</CardDescription>
            </CardHeader>
            <CardContent>
              <p className="text-sm text-[var(--color-text-secondary)]">
                Opens directly via HTML portal, listens to Escape key dismissal, and prevents body scroll.
              </p>
            </CardContent>
            <CardFooter>
              <Button variant="outline" onClick={() => setModalOpen(true)}>Open Modal Dialog</Button>
            </CardFooter>
          </Card>

          <Card>
            <CardHeader>
              <CardTitle>Skeleton Shimmer State</CardTitle>
              <CardDescription>Zero-CLS loading state placeholder.</CardDescription>
            </CardHeader>
            <CardContent className="space-y-3">
              <Skeleton className="h-4 w-3/4" />
              <Skeleton className="h-4 w-full" />
              <Skeleton className="h-4 w-1/2" />
            </CardContent>
            <CardFooter>
              <Skeleton className="h-8 w-24 rounded-[var(--radius-md)]" />
            </CardFooter>
          </Card>
        </div>
      </section>

      {/* Interactive Modal */}
      <Modal isOpen={modalOpen} onClose={() => setModalOpen(false)}>
        <ModalHeader>
          <div className="flex items-center gap-2">
            <CheckCircle2 className="text-[var(--color-success)]" size={20} />
            <ModalTitle>Component System Active</ModalTitle>
          </div>
          <ModalDescription>
            The atomic primitive architecture is now active across the eSkillVeda platform.
          </ModalDescription>
        </ModalHeader>
        <ModalContent>
          <p className="text-sm text-[var(--color-text-secondary)]">
            Every component inherits unified design tokens, supports instant theme switching without flicker, and enforces keyboard accessibility.
          </p>
        </ModalContent>
        <ModalFooter>
          <Button variant="secondary" onClick={() => setModalOpen(false)}>Close</Button>
          <Button variant="primary" onClick={() => setModalOpen(false)}>Confirm</Button>
        </ModalFooter>
      </Modal>
    </div>
  );
};

export default StyleGuide;
