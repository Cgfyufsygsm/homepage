function Topbar({ data, sections, theme, onToggleTheme }) {
  const dark = theme === 'dark';
  return (
    <header>
      <nav aria-label="On this page">
        {sections.map((id) => (
          <a href={`#${id}`} key={id}>{data.labels?.[id] || id}</a>
        ))}
      </nav>
      <div className="extras">
        <a href="/gallery">{data.gallery?.label || 'Gallery'}<span aria-hidden="true">↗</span></a>
        <a href={data.blog.url} target="_blank" rel="noopener">
          {data.blog.label}<span aria-hidden="true">↗</span>
        </a>
        <button type="button" onClick={onToggleTheme} aria-label="Dark mode" aria-pressed={dark}>
          <svg width="19" height="19" viewBox="0 0 24 24" fill="none" stroke="currentColor"
            strokeWidth="1.5" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
            {dark ? (
              <>
                <circle cx="12" cy="12" r="4" />
                <path d="M12 1v4m0 14v4M1 12h4m14 0h4M4 4l3 3m10 10 3 3M4 20l3-3M17 7l3-3" />
              </>
            ) : <path d="M20.6 14A9 9 0 0 1 10 3.4 9 9 0 1 0 20.6 14Z" />}
          </svg>
        </button>
      </div>
    </header>
  );
}

export default Topbar;
