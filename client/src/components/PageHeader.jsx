import { cx, ui } from "../ui";

/** The top band of an inner page: an optional small label, the title, and an intro. */
export default function PageHeader({ eyebrow, title, children }) {
  return (
    <section className="bg-sand">
      <div className={cx(ui.layout.container, "py-14 md:py-20")}>
        {eyebrow && <p className={cx(ui.text.eyebrow, "mb-4")}>{eyebrow}</p>}
        <h1 className={cx(ui.text.h1, "max-w-4xl")}>{title}</h1>
        {children ? <div className={cx(ui.text.lead, "mt-5 max-w-[60ch]")}>{children}</div> : null}
      </div>
    </section>
  );
}
