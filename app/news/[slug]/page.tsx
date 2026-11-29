import {notFound} from "next/navigation";import {getArticle} from "@/lib/news";

function getVideoEmbedUrl(url: string) {
  try {
    const parsed = new URL(url);
    const host = parsed.hostname.replace(/^www\./, "");

    // YouTube
    if (
      host === "youtube.com" ||
      host === "m.youtube.com" ||
      host === "youtu.be"
    ) {
      let videoId = "";

      if (host === "youtu.be") {
        videoId = parsed.pathname.slice(1);
      } else if (parsed.pathname === "/watch") {
        videoId = parsed.searchParams.get("v") || "";
      } else {
        const match = parsed.pathname.match(
          /^\/(?:embed|shorts|live)\/([^/?]+)/
        );
        videoId = match?.[1] || "";
      }

      if (videoId) {
        return `https://www.youtube-nocookie.com/embed/${videoId}`;
      }
    }

    // Vimeo
    if (host === "vimeo.com") {
      const videoId = parsed.pathname.split("/").filter(Boolean).pop();
      if (videoId && /^\d+$/.test(videoId)) {
        return `https://player.vimeo.com/video/${videoId}`;
      }
    }

    return url;
  } catch {
    return url;
  }
}

export const dynamic="force-dynamic";
export default async function NewsArticle({params}:{params:Promise<{slug:string}>}){const {slug:rawSlug}=await params;let slug=rawSlug;try{slug=decodeURIComponent(rawSlug)}catch{}const candidates=[...new Set([slug,slug.toLowerCase().trim().replace(/\s+/g,"-"),rawSlug])];let article=null;for(const candidate of candidates){try{article=await getArticle(candidate);if(article)break}catch{}}if(!article)return notFound();return <main className="wrap py-10"><div className="kicker">{article.category}</div><h1 className="headline text-5xl max-w-4xl mt-3">{article.title}</h1><p className="text-lg text-slate-600 max-w-3xl mt-4">{article.summary}</p><div className="meta mb-6">{article.author||"Kartik News"} â€¢ 
{article.published_at
  ? new Date(article.published_at).toLocaleString("en-IN", {
      day: "2-digit",
      month: "short",
      year: "numeric",
      hour: "2-digit",
      minute: "2-digit",
      hour12: true,
      timeZone: "Asia/Kolkata",
    }) + " IST"
  : ""}
</div>{article.featured_image&&<img className="w-full max-h-[560px] object-cover mb-8" src={article.featured_image} alt={article.title}/ >}{article.video_url&&<div className="aspect-video mb-8"><iframe className="w-full h-full" src={getVideoEmbedUrl(article.video_url)} title="News video" allow="accelerometer; autoplay; clipboard-write; encrypted-media; gyroscope; picture-in-picture; web-share"allowFullScreen/></div>}<article className="article-body whitespace-pre-wrap">{article.content}</article>{article.source_url&&<p className="mt-8 text-sm"><a className="underline text-red-500" href={article.source_url} target="_blank" rel="noopener noreferrer">Read the original report</a></p>}</main>}
