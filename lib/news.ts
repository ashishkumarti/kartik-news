import { supabase } from "./supabase";
export type Article={id:string;title:string;slug:string;summary:string|null;content:string|null;category:string;featured_image:string|null;video_url:string|null;author:string|null;published_at:string|null};
export async function getPublishedNews(){const {data}=await supabase().from("articles").select("*").eq("status","published").order("published_at",{ascending:false}).limit(30);return (data||[]) as Article[];}
export async function getArticle(slug:string){const {data}=await supabase().from("articles").select("*").eq("slug",slug).eq("status","published").maybeSingle();return data as Article|null;}
