import './CurriculumPopup.css';
import Research from './Research';

const formatLabels = {
  'visual-heavy': 'Visual Learning',
  'theory-heavy': 'Theory-Based',
  'project-based': 'Project-Based'
};

const formatIcons = {
  'visual-heavy': (
    <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2">
      <rect x="2" y="3" width="20" height="14" rx="2" ry="2"/>
      <line x1="8" y1="21" x2="16" y2="21"/>
      <line x1="12" y1="17" x2="12" y2="21"/>
    </svg>
  ),
  'theory-heavy': (
    <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2">
      <path d="M4 19.5A2.5 2.5 0 0 1 6.5 17H20"/>
      <path d="M6.5 2H20v20H6.5A2.5 2.5 0 0 1 4 19.5v-15A2.5 2.5 0 0 1 6.5 2z"/>
    </svg>
  ),
  'project-based': (
    <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2">
      <polygon points="12 2 2 7 12 12 22 7 12 2"/>
      <polyline points="2 17 12 22 22 17"/>
      <polyline points="2 12 12 17 22 12"/>
    </svg>
  )
};

function CurriculumPopup({ curriculum, onClose }) {
  if (!curriculum) return null;

  return (
    <div className={`curriculum-panel ${curriculum ? 'visible' : ''}`}>
      <div className="panel-content">
        {/* Accent line */}
        <div className="panel-accent" />

        {/* Close button */}
        <button className="panel-close" onClick={onClose}>
          <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round">
            <line x1="18" y1="6" x2="6" y2="18"/>
            <line x1="6" y1="6" x2="18" y2="18"/>
          </svg>
        </button>

        {/* School info */}
        <div className="panel-school">
          <div className="school-badge">
            <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2">
              <path d="M22 10v6M2 10l10-5 10 5-10 5z"/>
              <path d="M6 12v5c3 3 9 3 12 0v-5"/>
            </svg>
          </div>
          <div className="school-info">
            <div className="school-name">{curriculum.school}</div>
            <div className="school-location">
              <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2">
                <path d="M21 10c0 7-9 13-9 13s-9-6-9-13a9 9 0 0 1 18 0z"/>
                <circle cx="12" cy="10" r="3"/>
              </svg>
              <span>{curriculum.location.city}, {curriculum.location.country}</span>
            </div>
          </div>
        </div>

        {/* Title */}
        <h2 className="panel-title">{curriculum.title}</h2>

        {/* Topics */}
        <div className="panel-topics">
          {curriculum.topics.map((topic, i) => (
            <span key={i} className="topic-chip">{topic}</span>
          ))}
        </div>

        {/* Description */}
        <p className="panel-description">{curriculum.description}</p>

        {/* Meta info */}
        <div className="panel-meta">
          <div className="meta-block">
            <span className="meta-label">Instructor</span>
            <span className="meta-value">{curriculum.instructor}</span>
          </div>
          <div className="meta-block">
            <span className="meta-label">Students</span>
            <span className="meta-value">{curriculum.students.toLocaleString()}</span>
          </div>
        </div>

        {/* Tags */}
        <div className="panel-tags">
          {curriculum.tags.map((tag, i) => (
            <span key={i} className="tag-pill">{tag}</span>
          ))}
        </div>

        {/* Format */}
        <div className="panel-format">
          <span className="format-label">
            {formatIcons[curriculum.format]}
            {formatLabels[curriculum.format]}
          </span>
        </div>

        {/* Actions */}
        <div className="panel-actions">
          <button className="action-btn secondary">Preview</button>
          <button className="action-btn primary">
            <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2">
              <polygon points="5 3 19 12 5 21 5 3"/>
            </svg>
            Start
          </button>
          <button className="action-btn icon-only">
            <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2">
              <path d="M19 21l-7-5-7 5V5a2 2 0 0 1 2-2h10a2 2 0 0 1 2 2z"/>
            </svg>
          </button>
        </div>

        {/* Research Section - Powered by Woodwide AI */}
        <Research curriculum={curriculum} />
      </div>
    </div>
  );
}

export default CurriculumPopup;
