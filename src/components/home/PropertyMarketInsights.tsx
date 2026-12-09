'use client';

import { useMemo, useState } from 'react';
import Link from 'next/link';
import { useSelectedCity } from '@/hooks/useSelectedCity';

const BLOGS = [
  {
    title: "What to look for when buying your new home",
    excerpt: "Discover the key factors to consider before buying your dream home, from location and budget to amenities and future value.",
    image: "/figma-assets/Blogs/Project image.png",
  },
  {
    title: "Why High-Rise Living is Dominating India's Metro Corridors",
    excerpt: "Analyzing the surging demand for integrated townships, private clubhouses, and sustainable vertical communities.",
    image: "/figma-assets/Browse City/Project image (4).jpg",
  },
  {
    title: "Understanding RERA Protections & Milestone Payment Schedules",
    excerpt: "A comprehensive checklist: verified title deeds, escrow bank accounts, builder delay penalties, and legal recourse.",
    image: "/figma-assets/Browse City/Project image (2).jpg",
  },
];

function BlogCard({ title, excerpt, image }: { title: string; excerpt: string; image: string }) {
  return (
    <div
      style={{
        display: 'flex',
        alignItems: 'flex-start',
        justifyContent: 'center',
        borderRadius: '20px',
        width: '560px',
        minWidth: '530px',
        height: '152px',
        color: '#124446',
        flex: 'none',
        boxSizing: 'border-box',
      }}
      className="blog-card"
    >
      {/* Left image */}
      <div style={{ position: 'relative', width: '227px', height: '152px', flexShrink: 0, overflow: 'hidden', borderRadius: '8px' }} className="blog-img-wrap">
        {/* eslint-disable-next-line @next/next/no-img-element */}
        <img
          src={image}
          alt={title}
          style={{ width: '100%', height: '100%', objectFit: 'cover', borderRadius: '8px', display: 'block' }}
        />
      </div>

      {/* Right text column */}
      <div
        style={{
          paddingLeft: '16px',
          display: 'flex',
          flexDirection: 'column',
          gap: '8px',
          width: '317px',
          boxSizing: 'border-box',
        }}
        className="blog-text-col"
      >
        <p
          className="blog-title"
          style={{
            font: '600 20px/26px "Hanken Grotesk", sans-serif',
            color: '#124446',
            margin: 0,
            overflow: 'hidden',
            textOverflow: 'ellipsis',
            display: '-webkit-box',
            WebkitLineClamp: 2,
            WebkitBoxOrient: 'vertical',
          }}
        >
          {title}
        </p>
        <p
          className="blog-excerpt"
          style={{
            font: '400 16px/21px "Hanken Grotesk", sans-serif',
            color: '#124446',
            margin: 0,
            overflow: 'hidden',
            textOverflow: 'ellipsis',
            display: '-webkit-box',
            WebkitLineClamp: 2,
            WebkitBoxOrient: 'vertical',
          }}
        >
          {excerpt}
        </p>
        <Link
          href="/blog"
          className="blog-read-more"
          style={{
            font: '500 16px/21px "Hanken Grotesk", sans-serif',
            color: '#124446',
            cursor: 'pointer',
            display: 'flex',
            alignItems: 'center',
            gap: 6,
            textDecoration: 'none',
          }}
        >
          Read More
          {/* eslint-disable-next-line @next/next/no-img-element */}
          <img
            src="/figma-assets/Blogs/arrow_right_alt_24dp_124446_FILL0_wght400_GRAD0_opsz24.svg"
            alt="arrow"
            width={20}
            height={20}
            style={{ display: 'inline-block' }}
          />
        </Link>
      </div>
    </div>
  );
}

function TrackSet({
  ariaHidden,
  className = '',
  blogs = BLOGS,
}: {
  ariaHidden?: boolean;
  className?: string;
  blogs?: typeof BLOGS;
}) {
  return (
    <div
      aria-hidden={ariaHidden}
      className={className}
      style={{
        display: 'flex',
        gap: '40px',
        alignItems: 'center',
      }}
    >
      {blogs.map((blog, i) => (
        <BlogCard key={i} {...blog} />
      ))}
    </div>
  );
}

export function PropertyMarketInsights() {
  const [isHovered, setIsHovered] = useState(false);
  const { selectedCity } = useSelectedCity();

  const sortedBlogs = useMemo(() => {
    if (!selectedCity) return BLOGS;
    const cityKey = selectedCity.toLowerCase();
    const matched = BLOGS.filter(
      (b) => b.title.toLowerCase().includes(cityKey) || b.excerpt.toLowerCase().includes(cityKey)
    );
    if (matched.length === 0) return BLOGS;
    const rest = BLOGS.filter(
      (b) => !b.title.toLowerCase().includes(cityKey) && !b.excerpt.toLowerCase().includes(cityKey)
    );
    return [...matched, ...rest];
  }, [selectedCity]);

  return (
    <section
      style={{
        background: '#F8FFFB',
        padding: '60px 0 72px',
        display: 'flex',
        flexDirection: 'column',
        alignItems: 'center',
        gap: '56px',
        justifyContent: 'center',
        width: '100%',
        overflow: 'hidden',
      }}
      className="blogs-section"
    >
      {/* Heading */}
      <h2
        className="blogs-heading"
        style={{
          font: '600 32px/40px "Plus Jakarta Sans", sans-serif',
          color: '#124446',
          width: '100%',
          maxWidth: '1581px',
          textAlign: 'center',
          margin: 0,
          padding: '0 16px',
          boxSizing: 'border-box',
        }}
      >
        Learn more about the India’s property market
      </h2>

      {/* Marquee scroller */}
      <div className="blogs-marquee-viewport no-scrollbar" style={{ width: '100%', overflow: 'hidden' }}>
        <div
          className="animate-marquee blogs-marquee-track"
          style={{
            display: 'flex',
            gap: '56px',
            width: 'max-content',
            animationPlayState: isHovered ? 'paused' : 'running',
          }}
          onMouseEnter={() => setIsHovered(true)}
          onMouseLeave={() => setIsHovered(false)}
        >
          {/* Track A */}
          <TrackSet className="blogs-track-primary" blogs={sortedBlogs} />
          {/* Track B — aria-hidden for seamless loop */}
          <TrackSet ariaHidden className="blogs-track-duplicate" blogs={sortedBlogs} />
        </div>
      </div>
    </section>
  );
}
