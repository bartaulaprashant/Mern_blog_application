export default function About() {
  return (
    <div className="max-w-[760px] mx-auto px-4 sm:px-6 py-14 animate-fade-up">
      <p className="text-[11px] font-semibold uppercase tracking-[0.25em] text-accent mb-4">
        About
      </p>
      <h1 className="font-serif text-4xl sm:text-5xl font-semibold leading-tight">
        A journal about the web, written slowly.
      </h1>
      <div className="mt-8 space-y-6 text-muted leading-[1.9] text-[1.02rem]">
        <p className="first-letter:font-serif first-letter:text-6xl first-letter:float-left first-letter:mr-2 first-letter:leading-[0.8] first-letter:text-accent">
          I&rsquo;m Prashant — a developer who likes writing about what I learn while
          building things. This journal is my public notebook: essays on the
          MERN stack, frontend architecture, tooling, and the occasional strong
          opinion about CSS.
        </p>
        <p>
          The projects here are real, side projects I actually ship and
          maintain. Everything you read was built with the same stack documented
          in the posts — Express, MongoDB, React, and a stubborn refusal to
          cargo-cult patterns.
        </p>
        <p>
          If something here helped you, or you disagree with a take, the comment
          section is open. Good writing is a conversation.
        </p>
      </div>

      <div className="mt-10 grid grid-cols-3 gap-6 max-w-md">
        {[
          { n: "10+", l: "Published stories" },
          { n: "5+", l: "Projects shipped" },
          { n: "∞", l: "Cups of chai" },
        ].map((s) => (
          <div key={s.l} className="text-center border-t-2 border-ink pt-4">
            <p className="font-serif text-3xl font-semibold">{s.n}</p>
            <p className="mt-1 text-[11px] uppercase tracking-[0.12em] text-muted">{s.l}</p>
          </div>
        ))}
      </div>
    </div>
  );
}
