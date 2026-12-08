import fs from "fs";
import path from "path";
import { BlogTableOfContents, ExternalCTA, PageContainer } from "../../components";
import { ArrowUpRight } from "lucide-react";
import { notFound } from "next/navigation";
import { publicBlogPosts } from "../../lib/publicBlogPosts";
import "../../styles/xcode.css";

export function generateStaticParams() {
  return publicBlogPosts.map((post) => ({ slug: post.slug }));
}

export async function generateMetadata({ params }) {
  const { slug } = await params;
  const post = publicBlogPosts.find((entry) => entry.slug === slug);

  if (!post) {
    return { title: "Not found" };
  }

  return {
    title: post.title,
    description: post.desc,
    alternates: {
      canonical: `/blog/${slug}`,
    },
    openGraph: {
      type: "article",
      title: post.title,
      description: post.desc,
      url: `/blog/${slug}`,
      publishedTime: post.date_posted,
      tags: post.tags,
    },
  };
}

const NotFound = () => (
  <div className="space-y-3 text-center font-geist">
    <h1 className="text-2xl font-semibold text-white">404 - Not Found</h1>
    <p className="text-sm text-white/70 sm:text-base">
      The requested blog post could not be found.
    </p>
    <div className="mt-4 flex justify-center">
      <ExternalCTA
        action="/blog"
        content="Back To Blogs"
        icon={<ArrowUpRight className="h-3.5 w-3.5" />}
      />
    </div>
  </div>
);

const BlogPost = async ({ params }) => {
  const { slug } = await params;
  if (!publicBlogPosts.some((entry) => entry.slug === slug)) {
    notFound();
  }

  const filePath = slug
    ? path.join(process.cwd(), "content", `${slug}.mdx`)
    : null;
  const fileExists = slug && fs.existsSync(filePath);

  const Blog = fileExists
    ? (await import(`../../../content/${slug}.mdx`)).default
    : null;

  return (
    <>
      <PageContainer className="prose-invert prose-sm flex flex-col gap-8 pb-20 pt-7 text-body font-geist text-white/80 prose-h2:text-xl prose-h2:font-medium prose-h2:tracking-tight prose-h2:text-white/95 sm:pb-24 sm:pt-14">
        <div className="relative">
          {Blog ? <BlogTableOfContents key={slug} containerId="blog-article" /> : null}
          <article id="blog-article">{Blog ? <Blog /> : <NotFound />}</article>
        </div>
      </PageContainer>
    </>
  );
};

export default BlogPost;
