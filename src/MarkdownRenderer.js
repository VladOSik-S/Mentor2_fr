import React from 'react';
import ReactMarkdown from 'react-markdown';
import remarkGfm from 'remark-gfm';
import rehypeRaw from 'rehype-raw';
import YouTube from 'react-youtube';
import { Image as ImageIcon } from 'lucide-react';
import { Prism as SyntaxHighlighter } from 'react-syntax-highlighter';
import { vscDarkPlus, vs } from 'react-syntax-highlighter/dist/esm/styles/prism';

const ImageComponent = ({ src, alt, ...props }) => {
  const [imageError, setImageError] = React.useState(false);
  const [imageLoaded, setImageLoaded] = React.useState(false);

  if (imageError) {
    return (
      <div className="image-placeholder">
        <ImageIcon className="image-placeholder-icon" size={48} />
        <div className="image-placeholder-text">
          <div>{alt || 'Изображение'}</div>
          <div style={{ fontSize: '12px', opacity: 0.7, marginTop: '4px' }}>
            Файл не найден
          </div>
        </div>
      </div>
    );
  }

  return (
    <img
      src={src}
      alt={alt || ''}
      onError={() => setImageError(true)}
      onLoad={() => setImageLoaded(true)}
      style={{ display: imageLoaded ? 'block' : 'none' }}
      {...props}
    />
  );
};

const MarkdownRenderer = ({ content, darkMode, onInternalLinkClick }) => {
  const getYouTubeId = (url) => {
    const regExp = /^.*(youtu.be\/|v\/|u\/\w\/|embed\/|watch\?v=|&v=)([^#&?]*).*/;
    const match = url.match(regExp);
    return (match && match[2].length === 11) ? match[2] : null;
  };

  const processObsidianSyntax = (text) => {
    if (!text) return text;
    
    text = text.replace(/!\[\[([^\]]+)\]\]/g, (match, filename) => {
      return `![${filename}](/api/attachments/${encodeURIComponent(filename)})`;
    });

    text = text.replace(/\[([^\]]+)\]\{color:\s*([^}]+)\}/g, (match, content, color) => {
      return `<span style="color: ${color.trim()};">${content}</span>`;
    });
    
    text = text.replace(/\[\[([^\]]+)\]\]/g, (match, linkText) => {
      return `[${linkText}](obsidian-link:${linkText})`;
    });
    
    return text;
  };

  const handleLinkClick = (e) => {
    const href = e.target.getAttribute('href');
    
    // Проверяем внутренние ссылки
    if (href && !href.startsWith('http')) {
      e.preventDefault();
      const linkText = href.replace(/^\[\[|\]\]$/g, ''); // Убираем [[ ]]
      if (onInternalLinkClick) {
        onInternalLinkClick(linkText);
      }
    }
  };

  const processedContent = processObsidianSyntax(content);

  return (
    <div className={`markdown-body ${darkMode ? 'dark' : 'light'}`}>
      <style>{`
        .markdown-body {
          font-family: -apple-system, BlinkMacSystemFont, "Segoe UI", Helvetica, Arial, sans-serif;
          font-size: 16px;
          line-height: 1.6;
          word-wrap: break-word;
        }
        
        .markdown-body.dark {
          color: #dcddde;
        }
        
        .markdown-body.light {
          color: #2e3338;
        }
        
        .markdown-body h1,
        .markdown-body h2,
        .markdown-body h3,
        .markdown-body h4,
        .markdown-body h5,
        .markdown-body h6 {
          margin-top: 24px;
          margin-bottom: 16px;
          font-weight: 600;
          line-height: 1.25;
        }
        
        .markdown-body h1 {
          font-size: 2em;
          border-bottom: 1px solid ${darkMode ? '#404040' : '#d8dee4'};
          padding-bottom: 0.3em;
        }
        
        .markdown-body h2 {
          font-size: 1.5em;
          border-bottom: 1px solid ${darkMode ? '#404040' : '#d8dee4'};
          padding-bottom: 0.3em;
        }
        
        .markdown-body h3 {
          font-size: 1.25em;
        }
        
        .markdown-body h4 {
          font-size: 1em;
        }
        
        .markdown-body h5 {
          font-size: 0.875em;
        }
        
        .markdown-body h6 {
          font-size: 0.85em;
          color: ${darkMode ? '#8b949e' : '#57606a'};
        }
        
        .markdown-body p {
          margin-top: 0;
          margin-bottom: 16px;
        }
        
        .markdown-body ul,
        .markdown-body ol {
          margin-top: 0;
          margin-bottom: 16px;
          padding-left: 2em;
        }
        
        .markdown-body ul {
          list-style-type: disc;
        }
        
        .markdown-body ol {
          list-style-type: decimal;
        }
        
        .markdown-body li {
          margin-top: 0.25em;
        }
        
        .markdown-body li + li {
          margin-top: 0.25em;
        }
        
        .markdown-body a {
          color: ${darkMode ? '#58a6ff' : '#0969da'};
          text-decoration: none;
        }
        
        .markdown-body a:hover {
          text-decoration: underline;
        }
        
        /* Специальный стиль для внутренних ссылок Obsidian */
        .obsidian-link {
          background-color: ${darkMode ? 'rgba(88, 166, 255, 0.15)' : 'rgba(9, 105, 218, 0.1)'};
          padding: 2px 6px;
          border-radius: 4px;
          color: ${darkMode ? '#58a6ff' : '#0969da'};
          font-weight: 500;
          cursor: pointer;
          text-decoration: none !important;
          display: inline-block;
        }
        
        .obsidian-link:hover {
          background-color: ${darkMode ? 'rgba(88, 166, 255, 0.25)' : 'rgba(9, 105, 218, 0.2)'};
        }
        
        .markdown-body code {
          padding: 0.2em 0.4em;
          margin: 0;
          font-size: 85%;
          white-space: nowrap;
          background-color: ${darkMode ? 'rgba(110,118,129,0.4)' : 'rgba(175,184,193,0.2)'};
          border-radius: 6px;
          font-family: ui-monospace, SFMono-Regular, "SF Mono", Menlo, Consolas, "Liberation Mono", monospace;
        }
        
        .markdown-body pre {
          margin-top: 0;
          margin-bottom: 16px;
          padding: 16px;
          overflow: auto;
          font-size: 85%;
          line-height: 1.45;
          background-color: ${darkMode ? '#161b22' : '#f6f8fa'};
          border-radius: 6px;
        }
        
        .markdown-body pre code {
          display: block;
          padding: 0;
          margin: 0;
          overflow: visible;
          white-space: pre;
          background: transparent;
          border: 0;
        }
        
        .markdown-body blockquote {
          margin: 0 0 16px 0;
          padding: 0 1em;
          color: ${darkMode ? '#8b949e' : '#57606a'};
          border-left: 0.25em solid ${darkMode ? '#3b434b' : '#d0d7de'};
        }
        
        .markdown-body blockquote > :first-child {
          margin-top: 0;
        }
        
        .markdown-body blockquote > :last-child {
          margin-bottom: 0;
        }
        
        .markdown-body table {
          border-spacing: 0;
          border-collapse: collapse;
          display: block;
          width: max-content;
          max-width: 100%;
          overflow: auto;
          margin-top: 0;
          margin-bottom: 16px;
        }
        
        .markdown-body table tr {
          background-color: ${darkMode ? '#0d1117' : '#ffffff'};
          border-top: 1px solid ${darkMode ? '#30363d' : '#d0d7de'};
        }
        
        .markdown-body table tr:nth-child(2n) {
          background-color: ${darkMode ? '#161b22' : '#f6f8fa'};
        }
        
        .markdown-body table th,
        .markdown-body table td {
          padding: 6px 13px;
          border: 1px solid ${darkMode ? '#30363d' : '#d0d7de'};
        }
        
        .markdown-body table th {
          font-weight: 600;
          background-color: ${darkMode ? '#161b22' : '#f6f8fa'};
        }
        
        .markdown-body hr {
          height: 0.25em;
          padding: 0;
          margin: 24px 0;
          background-color: ${darkMode ? '#30363d' : '#d0d7de'};
          border: 0;
        }
        
        .markdown-body img {
          max-width: 100%;
          height: auto;
          margin: 16px 0;
          border-radius: 6px;
        }
        
        .image-placeholder {
          display: flex;
          flex-direction: column;
          align-items: center;
          justify-content: center;
          min-height: 200px;
          background-color: ${darkMode ? '#1e293b' : '#f1f5f9'};
          border: 2px dashed ${darkMode ? '#475569' : '#cbd5e1'};
          border-radius: 6px;
          margin: 16px 0;
          padding: 20px;
        }
        
        .image-placeholder-icon {
          color: ${darkMode ? '#64748b' : '#94a3b8'};
          margin-bottom: 8px;
        }
        
        .image-placeholder-text {
          color: ${darkMode ? '#94a3b8' : '#64748b'};
          font-size: 14px;
          text-align: center;
        }
        
        .youtube-wrapper {
          margin: 16px 0;
        }
      `}</style>
      
      <ReactMarkdown
        remarkPlugins={[remarkGfm]}
        rehypePlugins={[rehypeRaw]}
        components={{
          a: ({ node, href, children, ...props }) => {
            const youtubeId = getYouTubeId(href);
            
            if (youtubeId) {
              return (
                <div className="youtube-wrapper">
                  <div className="relative w-full" style={{ paddingBottom: '56.25%' }}>
                    <YouTube
                      videoId={youtubeId}
                      opts={{
                        width: '100%',
                        height: '100%',
                        playerVars: {
                          autoplay: 0,
                        },
                      }}
                      className="absolute top-0 left-0 w-full h-full"
                    />
                  </div>
                </div>
              );
            }
            
            if (href?.startsWith('obsidian-link:')) {
              const linkText = href.replace('obsidian-link:', '');
              return (
                <span
                  className="obsidian-link"
                  onClick={() => onInternalLinkClick?.(linkText)}
                >
                  {children}
                </span>
              );
            }
            
            return (
              <a href={href} target="_blank" rel="noopener noreferrer" {...props}>
                {children}
              </a>
            );
          },
          
          img: ImageComponent,
          
          code: ({ node, inline, className, children, ...props }) => {
            const match = /language-(\w+)/.exec(className || '');
            const language = match ? match[1] : null;
            
            if (!inline && language) {
              return (
                <SyntaxHighlighter
                  style={darkMode ? vscDarkPlus : vs}
                  language={language}
                  PreTag="div"
                  customStyle={{
                    margin: '16px 0',
                    borderRadius: '6px',
                    fontSize: '85%',
                  }}
                  {...props}
                >
                  {String(children).replace(/\n$/, '')}
                </SyntaxHighlighter>
              );
            }
            
            return (
              <code className={className} {...props}>
                {children}
              </code>
            );
          },
        }}
      >
        {processedContent}
      </ReactMarkdown>
    </div>
  );
};

export default MarkdownRenderer;
