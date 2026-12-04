import data from "../../public/data.json";

export const publicBlogPosts = data.blogData.filter((post) => !post.hidden);
