export default function PageHeader({ title, children }) {
  return (
    <section className="bg-glass">
      <div className="mx-auto max-w-6xl px-5 py-14 md:py-20">
        <h1 className="display max-w-4xl text-4xl sm:text-5xl">{title}</h1>
        {children ? <div className="mt-5 max-w-[60ch] text-lg text-slate">{children}</div> : null}
      </div>
    </section>
  );
}
