const placeholderProjects = [
  { title: "This Blog", desc: "A MERN-stack journal with markdown articles, comments, and dark mode — the site you're reading right now." },
  { title: "Project Two", desc: "Details coming soon." },
  { title: "Project Three", desc: "Details coming soon." },
];

export default function Projects() {
  return (
    <div className="max-w-[1200px] mx-auto px-4 sm:px-6 py-14 animate-fade-up">
      <div className="max-w-2xl">
        <p className="text-[11px] font-semibold uppercase tracking-[0.25em] text-accent mb-4">
          Work
        </p>
        <h1 className="font-serif text-4xl sm:text-5xl font-semibold leading-tight">
          Things I&rsquo;ve built
        </h1>
        <p className="mt-4 text-muted text-lg">
          A selection of side projects — mostly web apps, APIs, and tools I
          build to scratch my own itch.
        </p>
      </div>

      <div className="mt-12 grid md:grid-cols-2 lg:grid-cols-3 gap-6">
        {placeholderProjects.map((p, i) => (
          <div
            key={p.title}
            className="bg-card border border-line rounded-sm p-6 hover:shadow-[0_8px_30px_rgba(0,0,0,0.08)] hover:-translate-y-0.5 transition-all duration-300"
          >
            <span className="font-serif text-4xl text-line font-semibold">{String(i + 1).padStart(2, "0")}</span>
            <h3 className="mt-4 font-serif text-xl font-semibold">{p.title}</h3>
            <p className="mt-2 text-sm text-muted leading-relaxed">{p.desc}</p>
            {i === 0 && (
              <span className="mt-4 inline-block text-[11px] font-semibold uppercase tracking-[0.15em] text-accent">
                Live now
              </span>
            )}
          </div>
        ))}
      </div>
    </div>
  );
}
