"use client";

import Link from "next/link";
import { useState, type FormEvent } from "react";
import { SAMPLE_TIME_SLOTS } from "@/lib/booking-config";
import { formatDate } from "@/utils/format-date";
import type { PublicService, PublicSettings } from "@/types/content";
import type { PublicPageContent } from "@prisma/client";

const STEPS = ["Service", "Date & time", "Your details", "Review", "Payment"];

type BookingContentProps = {
  page: PublicPageContent;
  services: PublicService[];
  settings: PublicSettings;
};

type ContactDetails = {
  name: string;
  email: string;
  phone: string;
};

function formatMoney(cents: number, currency: string): string {
  return new Intl.NumberFormat("en", {
    style: "currency",
    currency,
  }).format(cents / 100);
}

export function BookingContent({
  page,
  services,
  settings,
}: BookingContentProps) {
  const [step, setStep] = useState(0);
  const [serviceSlug, setServiceSlug] = useState("");
  const [date, setDate] = useState("");
  const [time, setTime] = useState("");
  const [details, setDetails] = useState<ContactDetails>({
    name: "",
    email: "",
    phone: "",
  });
  const [error, setError] = useState("");

  const selectedService = services.find(
    (service) => service.slug === serviceSlug,
  );
  const depositCents = selectedService
    ? Math.round(
        (selectedService.feeCents * settings.depositPercent) / 100,
      )
    : 0;
  const balanceCents = selectedService
    ? selectedService.feeCents - depositCents
    : 0;

  function isStepComplete(): boolean {
    if (step === 0 && !selectedService) {
      setError("Choose a service to continue.");
      return false;
    }

    if (step === 1) {
      if (!date || !time) {
        setError("Choose an example date and time to continue.");
        return false;
      }

      const selectedDate = new Date(`${date}T00:00:00`);
      const today = new Date();
      today.setHours(0, 0, 0, 0);

      if (selectedDate < today) {
        setError("Choose today or a future date.");
        return false;
      }
    }

    if (step === 2) {
      if (!details.name.trim()) {
        setError("Enter your name to continue.");
        return false;
      }

      if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(details.email.trim())) {
        setError("Enter a valid email address to continue.");
        return false;
      }
    }

    setError("");
    return true;
  }

  function handleContinue(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    if (isStepComplete()) {
      setStep((currentStep) => Math.min(currentStep + 1, STEPS.length - 1));
    }
  }

  function handleBack() {
    setError("");
    setStep((currentStep) => Math.max(currentStep - 1, 0));
  }

  function handleReset() {
    setStep(0);
    setServiceSlug("");
    setDate("");
    setTime("");
    setDetails({ name: "", email: "", phone: "" });
    setError("");
  }

  return (
    <div className="editorial-page">
      <section className="booking-page">
        <header className="booking-heading">
          <p className="eyebrow">{page.eyebrow}</p>
          <h1>{page.title}</h1>
          <p>{page.description || settings.bookingBody}</p>
        </header>

        {!settings.bookingEnabled ? (
          <div className="booking-demo-notice" role="status">
            <strong>Online booking is not currently open.</strong>{" "}
            Please contact the practice to ask about availability.
            <p>
              <Link className="editorial-link" href="/contact">
                Contact the practice <span aria-hidden="true">↗</span>
              </Link>
            </p>
          </div>
        ) : (
          <>
        <div className="booking-demo-notice" role="note">
          <strong>Demonstration only.</strong> Dates and time slots are examples.
          No calendar or payment service is connected.
        </div>

        <nav aria-label="Booking steps" className="booking-progress">
          {STEPS.map((label, index) => (
            <div
              aria-current={step === index ? "step" : undefined}
              className={`booking-progress-step${step === index ? " is-current" : ""}${step > index ? " is-complete" : ""}`}
              key={label}
            >
              <span>{step > index ? "✓" : `0${index + 1}`}</span>
              <span>{label}</span>
            </div>
          ))}
        </nav>

        <form className="booking-form" noValidate onSubmit={handleContinue}>
          {step === 0 && (
            <fieldset className="booking-step">
              <legend>What kind of support are you looking for?</legend>
              <p className="step-help">
                You can change your choice later. Every service fee shown here
                is a sample amount.
              </p>
              <div className="booking-service-options">
                {services.map((service) => (
                  <label
                    className={`booking-service-option${serviceSlug === service.slug ? " is-selected" : ""}`}
                    key={service.slug}
                  >
                    <input
                      checked={serviceSlug === service.slug}
                      name="service"
                      onChange={() => {
                        setServiceSlug(service.slug);
                        setError("");
                      }}
                      type="radio"
                      value={service.slug}
                    />
                    <span className="booking-option-copy">
                      <span className="booking-option-title">
                        {service.title}
                      </span>
                      <span>{service.shortDescription}</span>
                    </span>
                    <span className="booking-option-price">
                      {formatMoney(service.feeCents, service.currency)}
                      <small>example fee</small>
                    </span>
                  </label>
                ))}
              </div>
            </fieldset>
          )}

          {step === 1 && (
            <section aria-labelledby="date-step-title" className="booking-step">
              <h2 id="date-step-title">Choose an example date and time.</h2>
              <p className="step-help">
                These sample slots are for preview only and are not connected
                to a calendar. Times are shown in your local time.
              </p>
              <label className="field-label" htmlFor="booking-date">
                Appointment date
              </label>
              <input
                className="form-input date-input"
                id="booking-date"
                onChange={(event) => {
                  setDate(event.target.value);
                  setTime("");
                  setError("");
                }}
                required
                type="date"
                value={date}
              />
              <fieldset className="time-slot-fieldset">
                <legend>Available sample times</legend>
                <div className="time-slot-list">
                  {SAMPLE_TIME_SLOTS.map((slot) => (
                    <button
                      aria-pressed={time === slot}
                      className={`time-slot${time === slot ? " is-selected" : ""}`}
                      disabled={!date}
                      key={slot}
                      onClick={() => {
                        setTime(slot);
                        setError("");
                      }}
                      type="button"
                    >
                      {slot}
                    </button>
                  ))}
                </div>
                {!date && (
                  <p className="field-hint">
                    Choose a date to view the sample times.
                  </p>
                )}
              </fieldset>
            </section>
          )}

          {step === 2 && (
            <section aria-labelledby="details-step-title" className="booking-step">
              <h2 id="details-step-title">A few contact details.</h2>
              <p className="step-help">
                These details are only kept in this tab while you explore the
                preview. Please do not include sensitive health information.
              </p>
              <div className="booking-fields">
                <label className="field-label" htmlFor="client-name">
                  Name
                  <input
                    autoComplete="name"
                    className="form-input"
                    id="client-name"
                    onChange={(event) =>
                      setDetails((current) => ({
                        ...current,
                        name: event.target.value,
                      }))
                    }
                    required
                    value={details.name}
                  />
                </label>
                <label className="field-label" htmlFor="client-email">
                  Email address
                  <input
                    autoComplete="email"
                    className="form-input"
                    id="client-email"
                    onChange={(event) =>
                      setDetails((current) => ({
                        ...current,
                        email: event.target.value,
                      }))
                    }
                    required
                    type="email"
                    value={details.email}
                  />
                </label>
                <label className="field-label" htmlFor="client-phone">
                  Phone number <span className="optional-label">Optional</span>
                  <input
                    autoComplete="tel"
                    className="form-input"
                    id="client-phone"
                    onChange={(event) =>
                      setDetails((current) => ({
                        ...current,
                        phone: event.target.value,
                      }))
                    }
                    type="tel"
                    value={details.phone}
                  />
                </label>
              </div>
            </section>
          )}

          {step === 3 && selectedService && (
            <section aria-labelledby="review-step-title" className="booking-step">
              <h2 id="review-step-title">Take a moment to review.</h2>
              <p className="step-help">
                This summary is for your reference only. It does not reserve an
                appointment or contact the practice.
              </p>
              <dl className="booking-summary">
                <div>
                  <dt>Service</dt>
                  <dd>{selectedService.title}</dd>
                </div>
                <div>
                  <dt>Date and time</dt>
                  <dd>
                    {formatDate(date)} · {time}
                  </dd>
                </div>
                <div>
                  <dt>Name</dt>
                  <dd>{details.name}</dd>
                </div>
                <div>
                  <dt>Email</dt>
                  <dd>{details.email}</dd>
                </div>
                {details.phone && (
                  <div>
                    <dt>Phone</dt>
                    <dd>{details.phone}</dd>
                  </div>
                )}
                <div>
                  <dt>Example session fee</dt>
                  <dd>                  {formatMoney(
                    selectedService.feeCents,
                    selectedService.currency,
                  )}</dd>
                </div>
                <div className="summary-deposit">
                  <dt>
                    Example deposit ({settings.depositPercent}%)
                  </dt>
                  <dd>
                    {formatMoney(depositCents, selectedService.currency)}
                  </dd>
                </div>
                <div>
                  <dt>Remaining balance</dt>
                  <dd>
                    {formatMoney(balanceCents, selectedService.currency)}
                  </dd>
                </div>
              </dl>
            </section>
          )}

          {step === 4 && selectedService && (
            <section aria-labelledby="payment-step-title" className="booking-step">
              <h2 id="payment-step-title">Payment preview.</h2>
              <p className="step-help">
                The deposit calculation below uses the configurable percentage
                in the project settings. No payment is requested or taken.
              </p>
              <div className="payment-preview">
                <p className="eyebrow">Example deposit</p>
                <p className="payment-amount">
                  {formatMoney(depositCents, selectedService.currency)}
                </p>
                <p>
                  {settings.depositPercent}% of the sample session fee of{" "}
                  {formatMoney(
                    selectedService.feeCents,
                    selectedService.currency,
                  )}
                  .
                </p>
                <div className="payment-unavailable" role="status">
                  <strong>Checkout is not connected.</strong>
                  <span>
                    No appointment has been booked and no payment can be made
                    here.
                  </span>
                </div>
                <Link className="editorial-link" href="/contact">
                  Read the contact information <span aria-hidden="true">↗</span>
                </Link>
              </div>
            </section>
          )}

          {error && (
            <p className="booking-error" role="alert">
              {error}
            </p>
          )}

          <div className="booking-controls">
            {step > 0 && (
              <button
                className="booking-back"
                onClick={handleBack}
                type="button"
              >
                <span aria-hidden="true">←</span> Back
              </button>
            )}
            {step < 4 && (
              <button className="booking-continue" type="submit">
                {step === 3 ? "Continue to payment preview" : "Continue"}
                <span aria-hidden="true">→</span>
              </button>
            )}
            {step === 4 && (
              <button
                className="booking-continue"
                onClick={handleReset}
                type="button"
              >
                Start another preview <span aria-hidden="true">↻</span>
              </button>
            )}
          </div>
        </form>

        {services.length === 0 && (
          <p className="content-empty" role="status">
            Booking preview services have not been configured.
          </p>
        )}

        <p className="booking-privacy-note">
          Your entries are not transmitted to a server and disappear when this
          page is refreshed or closed. See the{" "}
          <Link href="/privacy">privacy policy</Link>.
        </p>
          </>
        )}
      </section>
    </div>
  );
}
