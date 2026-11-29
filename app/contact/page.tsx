export default function ContactPage() {
  return (
    <main className="wrap py-12">
      <div className="kicker">Contact Kartik News</div>
      <h1 className="headline text-5xl mt-3">We’d like to hear from you.</h1>
      <p className="text-lg text-slate-600 max-w-2xl mt-4">For news tips, corrections, feedback or general enquiries, contact our team.</p>
      <div className="grid gap-5 max-w-2xl mt-8">
        <section className="border rounded-xl p-6">
          <h2 className="headline text-2xl">Call us</h2>
          <a className="text-lg underline mt-2 inline-block" href="tel:+916260591273">+91 6260591273</a>
        </section>
        <section className="border rounded-xl p-6">
          <h2 className="headline text-2xl">Email us</h2>
          <a className="text-lg underline mt-2 inline-block" href="mailto:kartiknewstoday@gmail.com">kartiknewstoday@gmail.com</a>
        </section>
      </div>
    </main>
  );
}
