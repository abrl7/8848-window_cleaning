import { cx, layout, tone as tones } from "./styles.js";

/**
 * A full-width band with the page's standard width and spacing inside.
 *   <Section tone="sand">…</Section>
 *   <Section width="narrow" tight>…</Section>
 */
export default function Section({ tone = "cream", width = "container", tight = false, className = "", children, ...rest }) {
  return (
    <section className={tones[tone]} {...rest}>
      <div className={cx(layout[width], tight ? layout.sectionTight : layout.section, className)}>{children}</div>
    </section>
  );
}
