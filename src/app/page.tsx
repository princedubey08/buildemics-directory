import Link from "next/link";

export default function Home() {
  return <section id="hero" data-testid="hero" className="relative isolate overflow-hidden rounded-3xl bg-gradient-to-br from-lilac to-deep p-4 sm:p-10 lg:p-14">
    <div aria-hidden className="pointer-events-none absolute -right-28 top-1/2 -z-10 h-[35rem] w-[35rem] -translate-y-1/2">
      {[0, 1, 2, 3, 4].map(i => <span key={i} style={{ transform: `rotate(${i * 36}deg)` }} className="absolute inset-x-0 inset-y-36 rounded-[100%] border-2 border-lilac/70" />)}
    </div>
    <div className="max-w-2xl rounded-2xl bg-chalk px-6 py-12 sm:px-10 sm:py-16">
      <h1 className="text-5xl font-semibold leading-none tracking-tight sm:text-7xl">Student research directory<span className="text-spark">.</span></h1>
      <p className="my-7 max-w-md text-lg leading-relaxed">Buildemics pairs school students with PhD mentors. Create an account to share your research and projects.</p>
      <Link className="primary" href="/signup" id="btn-primary" data-testid="btn-primary">Create an account <span aria-hidden className="ml-4">↗</span></Link>
    </div>
  </section>;
}
