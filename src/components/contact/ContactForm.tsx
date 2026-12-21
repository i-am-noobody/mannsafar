"use client";

import Link from "next/link";
import { useState, type FormEvent } from "react";

type ContactResponse = {
  error?: string;
};

export function ContactForm() {
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [error, setError] = useState("");
  const [submitted, setSubmitted] = useState(false);

  async function handleSubmit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    setError("");
    setIsSubmitting(true);

    const formElement = event.currentTarget;
    const formData = new FormData(formElement);
    const payload = {
      name: String(formData.get("name") ?? ""),
      email: String(formData.get("email") ?? ""),
      phone: String(formData.get("phone") ?? ""),
      message: String(formData.get("message") ?? ""),
      privacyConsent: formData.get("privacyConsent") === "on",
      website: String(formData.get("website") ?? ""),
    };

    try {
      const response = await fetch("/api/contact", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(payload),
      });
      const result = (await response.json()) as ContactResponse;

      if (!response.ok) {
        setError(result.error ?? "Your message could not be sent.");
        return;
      }

      setSubmitted(true);
      formElement.reset();
    } catch (submitError) {
      setError(
        submitError instanceof Error
          ? submitError.message
          : "Your message could not be sent. Please try again.",
      );
    } finally {
      setIsSubmitting(false);
    }
  }

  if (submitted) {
    return (
      <div className="contact-form-result" role="status">
        <h2>Your message has been saved.</h2>
        <p>
          The practice owner can review it in the private website dashboard.
          This website does not send an email confirmation.
        </p>
        <button
          className="text-button"
          onClick={() => setSubmitted(false)}
          type="button"
        >
          Send another message
        </button>
      </div>
    );
  }

  return (
    <form className="contact-form" onSubmit={handleSubmit}>
      <h2>Send a private enquiry</h2>
      <p className="form-disclaimer">
        Please do not include sensitive health information. Your message is
        stored for the practice owner to review.
      </p>
      <div aria-hidden="true" className="honeypot-field">
        <label htmlFor="contact-website">Leave this field empty</label>
        <input
          autoComplete="off"
          id="contact-website"
          name="website"
          tabIndex={-1}
        />
      </div>
      <label className="field-label" htmlFor="contact-name">
        Name
        <input
          autoComplete="name"
          className="form-input"
          id="contact-name"
          maxLength={120}
          name="name"
          required
        />
      </label>
      <label className="field-label" htmlFor="contact-email">
        Email address
        <input
          autoComplete="email"
          className="form-input"
          id="contact-email"
          maxLength={254}
          name="email"
          required
          type="email"
        />
      </label>
      <label className="field-label" htmlFor="contact-phone">
        Phone number <span>(optional)</span>
        <input
          autoComplete="tel"
          className="form-input"
          id="contact-phone"
          maxLength={40}
          name="phone"
          type="tel"
        />
      </label>
      <label className="field-label" htmlFor="contact-message">
        Your message
        <textarea
          className="form-input"
          id="contact-message"
          maxLength={4000}
          minLength={10}
          name="message"
          required
          rows={6}
        />
      </label>
      <label className="consent-label">
        <input name="privacyConsent" required type="checkbox" />
        <span>
          I understand that this enquiry will be stored for the practice owner
          to review. Read the{" "}
          <Link href="/privacy">privacy policy</Link>.
        </span>
      </label>
      {error && (
        <p className="form-error" role="alert">
          {error}
        </p>
      )}
      <button
        className="button button-primary"
        disabled={isSubmitting}
        type="submit"
      >
        {isSubmitting ? "Saving your message…" : "Send enquiry"}
      </button>
    </form>
  );
}
