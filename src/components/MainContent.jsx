import { useEffect } from 'react';
import Portrait from './Portrait';
import { parseYear, splitParagraphs } from '../utils/siteContent';

// Content supports links and emphasis without accepting arbitrary HTML.
function InlineText({ text }) {
  const pattern = /(\*\*[^*]+\*\*|\[[^\]]+\]\((?:https?:\/\/|\/)[^\s)]+\))/g;
  return text.split(pattern).map((part, index) => {
    if (index % 2 === 0) return part;
    if (part.startsWith('**')) return <strong key={index}>{part.slice(2, -2)}</strong>;
    const boundary = part.indexOf('](');
    const label = part.slice(1, boundary);
    const url = part.slice(boundary + 2, -1);
    return <a key={index} href={url}>{label}</a>;
  });
}

const month = new Intl.DateTimeFormat('en-US', { month: 'short', year: 'numeric', timeZone: 'UTC' });

function News({ items }) {
  return items.map(({ date, content }) => (
    <div className="row" key={date + content}>
      <time dateTime={date}>{/^\d{4}-\d{2}$/.test(date) ? month.format(new Date(date)) : date}</time>
      <p><InlineText text={content} /></p>
    </div>
  ));
}

function Experience({ id, items }) {
  return items.map((item, index) => (
    <div className="row" key={item.title + item.date} id={index === 0 ? id : undefined}>
      <time>{item.date}</time>
      <div>
        <strong>{item.title}</strong>
        <p className="detail">{item.meta}</p>
        {id !== 'education' && item.desc && <p className="detail">{item.desc}</p>}
      </div>
    </div>
  ));
}

function Background({ data }) {
  const awards = [...(data.awards || [])].sort((a, b) => parseYear(b.date) - parseYear(a.date));
  return (
    <>
      {['education', 'service'].map((id) => data.sections?.[id] !== false && (
        <Experience key={id} id={id} items={data[id] || []} />
      ))}
      {data.sections?.awards !== false && awards.length > 0 && (
        <details id="awards">
          <summary><strong>{data.labels?.awardsTitle || 'Awards & honors'}</strong></summary>
          {awards.map((item) => (
            <div className="row" key={item.date + item.title}>
              <time>{item.date}</time>
              <p>{item.title}</p>
            </div>
          ))}
        </details>
      )}
    </>
  );
}

const renderEntryLinks = (links, keyPrefix) => {
  if (!links || links.length === 0) return null;

  return (
    <div className="link-row">
      {links.map((link, idx) => (
        <a key={`${keyPrefix}-${link.label || 'link'}-${idx}`} href={link.url || '#'} target="_blank" rel="noopener">
          {link.label || 'Link'}
        </a>
      ))}
    </div>
  );
};

const normalizeAuthor = (author) => {
  if (typeof author === 'string') {
    return { name: author, url: '', highlight: false };
  }

  return {
    name: String(author?.name || '').trim(),
    url: String(author?.url || '').trim(),
    highlight: Boolean(author?.highlight),
  };
};

const renderPublicationMeta = (item, keyPrefix) => {
  const authors = Array.isArray(item.authors)
    ? item.authors.map(normalizeAuthor).filter((author) => author.name)
    : [];

  if (authors.length === 0) {
    return (
      <>
        {item.meta ? <p className="meta publication-meta">{item.meta}</p> : null}
        {item.venue ? <p className="meta publication-venue">{item.venue}</p> : null}
      </>
    );
  }

  return (
    <>
      <p className="meta publication-meta">
        {authors.map((author, idx) => {
          const content = author.highlight ? <strong>{author.name}</strong> : author.name;
          const key = `${keyPrefix}-author-${idx}`;

          return (
            <span key={key}>
              {idx > 0 ? ', ' : ''}
              {author.url ? (
                <a className="publication-author-link" href={author.url} target="_blank" rel="noopener">
                  {content}
                </a>
              ) : (
                content
              )}
            </span>
          );
        })}
      </p>
      {item.venue ? <p className="meta publication-venue">{item.venue}</p> : null}
    </>
  );
};

function SectionContent({ id, data }) {
  const items = data[id] || [];
  if (id === 'news') return <News items={items} />;
  if (id === 'background') return <Background data={data} />;
  if (id === 'internship') return <Experience items={items} />;
  if (id === 'cv') {
    return (
      <div>
        <p>{data.cv.note}</p>
        <a href={data.cv.url}>{data.cv.label}</a>
      </div>
    );
  }
  return items.map((item) => (
    <article key={item.title}>
      <strong>{item.title}</strong>
      {id === 'publications' ? renderPublicationMeta(item, item.title) : (
        <>
          <p className="detail">{item.meta}</p>
          <p>{item.desc}</p>
          <p className="detail">{item.tags?.join(' · ')}</p>
        </>
      )}
      {renderEntryLinks(item.links, item.title)}
    </article>
  ));
}

function MainContent({ data, sections }) {
  useEffect(() => {
    const target = document.getElementById(window.location.hash.slice(1));
    if (target?.tagName === 'DETAILS') target.open = true;
    target?.scrollIntoView({ behavior: 'instant' });
  }, []);

  return (
    <main>
      <div id="about">
        <Portrait profile={data.profile} />
        {data.sections?.about !== false && (
          <div className="bio">
            {splitParagraphs(data.about?.bio).map((line) => <p key={line}><InlineText text={line} /></p>)}
          </div>
        )}
        <div className="links">
          {data.contact?.filter((item) => item.url).map(({ label, url }) => (
            <a key={url} href={url}>{label}</a>
          ))}
        </div>
      </div>
      {sections.map((id) => (
        <section id={id} key={id}>
          <h2>{data.labels?.[`${id}Title`] || data.labels?.[id] || id}</h2>
          <SectionContent id={id} data={data} />
        </section>
      ))}
    </main>
  );
}

export default MainContent;
