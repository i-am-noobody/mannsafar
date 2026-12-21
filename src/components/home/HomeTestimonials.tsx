import Link from "next/link";
import type { PublicSettings, PublicTestimonial } from "@/types/content";

type HomeTestimonialsProps = {
  settings: PublicSettings;
  testimonials: PublicTestimonial[];
};

export function HomeTestimonials({
  settings,
  testimonials,
}: HomeTestimonialsProps) {
  return (
    <section className="testimonials-preview">
      <div className="section-container testimonials-layout">
        <p className="eyebrow">Reflections shared with care</p>
        <div>
        <h2>{settings.homeTestimonialsHeading}</h2>
        {testimonials.length === 0 ? (
          <p>{settings.homeTestimonialsBody}</p>
        ) : (
          testimonials.map((testimonial) => (
            <blockquote key={testimonial.id}>
              <p>“{testimonial.quote}”</p>
              <cite>{testimonial.attribution}</cite>
            </blockquote>
          ))
        )}
          <Link className="editorial-link" href="/testimonials">
            Our approach to client reflections <span aria-hidden="true">↗</span>
          </Link>
        </div>
      </div>
    </section>
  );
}
