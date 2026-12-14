import React from 'react';
import { blogs } from '../data/blogs';
import '../App.css';

export default function BlogPage({ id }) {
  const post = blogs.find((entry) => entry.id === id);
  if (!post) {
    return (
      <main className="page">
        <div className="container">
          <p>Post not found. <a href="/blog">Back to Blog</a></p>
        </div>
      </main>
    );
  }
  return (
    <main className="page">
      <div className="container article-container">
        <p className="crumbs"><a href="/blog">Blog</a> / <span>{post.title}</span></p>
        <h1 className="page-title">{post.title}</h1>
        <p className="article-byline">{post.date}</p>
        <article className="article" dangerouslySetInnerHTML={{ __html: post.content }} />
      </div>
    </main>
  );
}

