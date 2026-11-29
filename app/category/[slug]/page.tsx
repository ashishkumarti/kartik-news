import Link from "next/link";
import { getPublishedNews, type Article } from "@/lib/news";

type PageProps = {
  params: Promise<{ slug: string }>;
};

function makeSlug(category: string) {
  return category
    .toLowerCase()
    .trim()
    .replaceAll(" ", "-");
}

function titleFromSlug(slug: string) {
  return slug
    .split("-")
    .map((word) => word.charAt(0).toUpperCase() + word.slice(1))
    .join(" ");
}

export default async function CategoryPage({ params }: PageProps) {
  const { slug } = await params;
  const categoryName = titleFromSlug(slug);

  let articles: Article[] = [];

  try {
    const allArticles = await getPublishedNews();

    articles = allArticles.filter(
      (article) => makeSlug(article.category) === slug.toLowerCase()
    );
  } catch (error) {
    console.error("Could not load category news:", error);
  }

  return (
    <main className="wrap pb-10">
      <div className="section-title">
        <span>{categoryName} News</span>
      </div>

      {articles.length === 0 ? (
        <div className="card py-10 text-center">
          <h2 className="headline text-2xl">
            No news articles yet
          </h2>
          <p className="text-sm text-slate-600 mt-3">
            Articles published in this category will appear here.
          </p>
          <Link
            href="/"
            className="inline-block mt-5 text-blue-700 font-bold"
          >
            Back to Home
          </Link>
        </div>
      ) : (
        <div className="grid">
          {articles.map((article) => (
            <article className="card" key={article.id}>
              <Link href={`/news/${article.slug}`}>
                {article.featured_image && (
                  <img
                    className="thumb"
                    src={article.featured_image}
                    alt={article.title}
                  />
                )}

                <div className="kicker mt-3">
                  {article.category}
                </div>

                <h2 className="headline text-2xl mt-2">
                  {article.title}
                </h2>

                <p className="text-sm text-slate-600 mt-3">
                  {article.summary}
                </p>
              </Link>

              <div className="meta">
                {article.author || "Kartik News"}
                {article.published_at
                  ? " • " +
                    new Date(article.published_at).toLocaleString(
                      "en-IN",
                      {
                        day: "2-digit",
                        month: "short",
                        year: "numeric",
                        hour: "2-digit",
                        minute: "2-digit",
                        hour12: true,
                        timeZone: "Asia/Kolkata",
                      }
                    ) +
                    " IST"
                  : ""}
              </div>
            </article>
          ))}
        </div>
      )}
    </main>
  );
}
