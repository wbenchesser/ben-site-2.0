import React from 'react';
import { poems } from '../data/poems';
import '../App.css';

export default function PoemPage({ id }) {
  const poem = poems.find((entry) => entry.id === id);

  if (!poem) {
    return (
      <main className="page">
        <div className="container">
          <p>Poem not found. <a href="/poetry">Back to Poetry</a></p>
        </div>
      </main>
    );
  }

  return (
    <main className="page">
      <div className="container poem-container">
        <p className="crumbs"><a href="/poetry">Poetry</a> / <span>{poem.title}</span></p>
        <h1 className="page-title">{poem.title}</h1>
        <p className="poem-byline">{poem.author} • {poem.date}</p>
        <article className="poem" dangerouslySetInnerHTML={{ __html: poem.content }} />
      </div>
    </main>
  );
}

