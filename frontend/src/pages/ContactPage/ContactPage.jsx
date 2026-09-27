import React, { useState } from 'react';
import { Mail, Phone, MapPin, Send, CheckCircle2 } from 'lucide-react';
import { Button, FormField, Input, Card, CardContent } from '../../components/ui';

const ContactPage = () => {
  const [formData, setFormData] = useState({
    name: '',
    email: '',
    message: '',
  });
  const [status, setStatus] = useState('');

  const handleChange = (e) => {
    const { name, value } = e.target;
    setFormData((prevState) => ({
      ...prevState,
      [name]: value,
    }));
  };

  const handleSubmit = (e) => {
    e.preventDefault();
    setStatus('sending');
    setTimeout(() => {
      setStatus('sent');
      setFormData({ name: '', email: '', message: '' });
      setTimeout(() => setStatus(''), 4000);
    }, 1200);
  };

  return (
    <div className="py-12 sm:py-16 w-full bg-[var(--color-bg-canvas)] text-[var(--color-text-primary)] transition-colors duration-200">
      <div className="container-fluid max-w-5xl">
        {/* Header */}
        <div className="text-center max-w-2xl mx-auto mb-12 space-y-3">
          <span className="text-xs font-semibold uppercase tracking-wider text-[var(--color-primary)]">
            Contact Support
          </span>
          <h1 className="text-3xl sm:text-4xl font-black tracking-tight text-[var(--color-text-primary)] m-0">
            Get in Touch With Us
          </h1>
          <p className="text-sm sm:text-base text-[var(--color-text-muted)] leading-relaxed">
            Have questions about courses, enterprise hiring, or our AI school initiatives? Our friendly team is here to assist.
          </p>
        </div>

        <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 lg:gap-12 items-start">
          {/* Left Column: Contact Cards */}
          <div className="lg:col-span-5 space-y-4">
            <Card>
              <CardContent className="p-5 flex items-start gap-4">
                <div className="p-3 rounded-[var(--radius-md)] bg-[var(--color-primary-subtle)] text-[var(--color-primary)] shrink-0">
                  <Mail size={22} />
                </div>
                <div>
                  <h3 className="font-bold text-base text-[var(--color-text-primary)] m-0">Email Support</h3>
                  <p className="text-xs text-[var(--color-text-muted)] mt-0.5 mb-1.5">
                    Our team typically replies within 24 hours.
                  </p>
                  <a
                    href="mailto:contact@eskillveda.com"
                    className="text-sm font-semibold text-[var(--color-primary)] hover:underline"
                  >
                    contact@eskillveda.com
                  </a>
                </div>
              </CardContent>
            </Card>

            <Card>
              <CardContent className="p-5 flex items-start gap-4">
                <div className="p-3 rounded-[var(--radius-md)] bg-emerald-500/15 text-emerald-600 dark:text-emerald-400 shrink-0">
                  <Phone size={22} />
                </div>
                <div>
                  <h3 className="font-bold text-base text-[var(--color-text-primary)] m-0">Phone & WhatsApp</h3>
                  <p className="text-xs text-[var(--color-text-muted)] mt-0.5 mb-1.5">
                    Mon-Fri from 9:00 AM to 6:00 PM IST.
                  </p>
                  <a
                    href="tel:8792179152"
                    className="text-sm font-semibold text-[var(--color-primary)] hover:underline"
                  >
                    +91 8792179152
                  </a>
                </div>
              </CardContent>
            </Card>

            <Card>
              <CardContent className="p-5 flex items-start gap-4">
                <div className="p-3 rounded-[var(--radius-md)] bg-amber-500/15 text-amber-600 dark:text-amber-400 shrink-0">
                  <MapPin size={22} />
                </div>
                <div>
                  <h3 className="font-bold text-base text-[var(--color-text-primary)] m-0">Office Headquarters</h3>
                  <p className="text-xs text-[var(--color-text-muted)] mt-0.5 mb-1.5">
                    Come visit our team.
                  </p>
                  <p className="text-xs text-[var(--color-text-secondary)] leading-relaxed m-0 font-medium">
                    Ground Floor, Vedant Complex,
                    <br />
                    Sontola, Assam, India
                  </p>
                </div>
              </CardContent>
            </Card>
          </div>

          {/* Right Column: Contact Form */}
          <div className="lg:col-span-7">
            <Card className="p-6 sm:p-8">
              <form onSubmit={handleSubmit} className="space-y-5">
                <FormField label="Full Name" required>
                  <Input
                    type="text"
                    name="name"
                    placeholder="Enter your name"
                    value={formData.name}
                    onChange={handleChange}
                    required
                  />
                </FormField>

                <FormField label="Email Address" required>
                  <Input
                    type="email"
                    name="email"
                    placeholder="you@company.com"
                    value={formData.email}
                    onChange={handleChange}
                    required
                  />
                </FormField>

                <div className="flex flex-col gap-1.5">
                  <label
                    htmlFor="message"
                    className="text-xs font-semibold tracking-wide text-[var(--color-text-secondary)] uppercase"
                  >
                    Your Query / Message <span className="text-[var(--color-error)]">*</span>
                  </label>
                  <textarea
                    id="message"
                    name="message"
                    rows={5}
                    placeholder="Please describe your question or inquiry in detail..."
                    value={formData.message}
                    onChange={handleChange}
                    required
                    className="w-full bg-[var(--color-bg-surface)] text-[var(--color-text-primary)] border border-[var(--color-border-subtle)] rounded-[var(--radius-md)] p-3 text-sm focus:outline-none focus:border-[var(--color-primary)] focus:ring-2 focus:ring-[var(--color-primary-subtle)] transition-colors placeholder:text-[var(--color-text-muted)]"
                  />
                </div>

                <Button
                  type="submit"
                  size="lg"
                  variant="primary"
                  className="w-full"
                  isLoading={status === 'sending'}
                  rightIcon={<Send size={16} />}
                >
                  {status === 'sending' ? 'Sending Message...' : 'Send Message'}
                </Button>

                {status === 'sent' && (
                  <div className="p-3 rounded-[var(--radius-md)] bg-emerald-500/15 border border-emerald-500/20 text-emerald-600 dark:text-emerald-400 text-xs font-semibold flex items-center gap-2">
                    <CheckCircle2 size={16} className="shrink-0" />
                    <span>Thank you! Your message has been sent successfully. We will reach out soon.</span>
                  </div>
                )}
              </form>
            </Card>
          </div>
        </div>
      </div>
    </div>
  );
};

export default ContactPage;
