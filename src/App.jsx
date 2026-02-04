import { useEffect, useMemo, useState } from 'react'
import { Link } from 'react-router-dom'
import { useEditor, EditorContent } from '@tiptap/react'
import StarterKit from '@tiptap/starter-kit'
import { supabase } from './lib/supabaseClient'
import './App.css'

const profile = {
  name: 'Shivam Maheshwari',
  title: 'Software Engineer',
  summary:
    'Software Engineer with 3.5+ years of experience building enterprise products and AI-enabled interfaces. Strong in UI engineering, performance optimization, and cross-functional delivery.',
  location: 'Noida, India',
  phone: '+91-7678-659-133',
  email: 'shivammaheshwari513@gmail.com',
  linkedin: 'https://www.linkedin.com/in/shivam-maheshwari-94a2589a/',
}

const experience = [
  {
    role: 'Software Engineer',
    company: 'Cognizant Technology Solutions',
    period: 'Aug 2022 – Present',
    location: 'Noida, India',
    highlights: [
      'Developed new search functionalities for the Global Results module, enabling filtered querying by AMO, Specialty, checkbox selections, and Ordering Doctor, improving result accuracy and reducing manual filtering time by 40%.',
      'Designed and implemented a dynamic search model, rendering results through AG-Grid, improving data visibility and reducing load/render time by 25%.',
      'Optimized performance in the Results module by implementing caching, resulting in noticeably faster repeated searches and improved responsiveness under load.',
      'Enhanced the Observations module using ECharts, adding support for deleted-observation tracking.',
      'Built Jasper Reports for the Orders module, improving reporting reliability and supporting clinical audit requirements.',
      'Onboarded and mentored new team members, reducing their ramp-up time by 50%.',
    ],
    stack: 'ReactJS, Redux, Tailwind CSS, AG-Grid, ECharts, Jasper Reports, HL7',
    products: ['Telstra Health', 'Healogics Woundsuite', 'IVMA'],
  },
  {
    role: 'Software Engineer (Full Time Internship)',
    company: 'Cognizant Technology Solutions',
    period: 'Feb 2022 – Jul 2022',
    location: 'Noida, India',
    highlights: [
      'Completed hands-on training in HTML, CSS, JavaScript, React, Redux, Node.js, Express.js, MongoDB, SQL, Jest, Git, and Data Structures & Algorithms.',
    ],
    stack: 'React, Node.js, Express.js, MongoDB, SQL, Jest',
    products: ['Training Program'],
  },
]

const selectedWork = [
  {
    title: 'Telstra Health',
    logo: 'TH',
    description:
      'Designed a filter-rich Global Results search with AG-Grid, enabling complex combinations across AMO, Specialty, Ordering Doctor, and checkbox selectors. Implemented a configurable search model that normalized server responses into a single results pipeline.',
    impact: '40% faster filtering, 25% faster render times',
    details: [
      'Introduced query presets and smart defaults to reduce manual steps for clinicians.',
      'Applied client-side caching to keep repeated searches responsive under heavy load.',
      'Instrumented render timing and hydration metrics to validate gains on large datasets.',
      'Reduced API round-trips by grouping related filters and batching requests.',
      'Improved grid usability with column templates, saved views, and export-ready formatting.',
    ],
  },
  {
    title: 'PTR & Reports UI (Healogics Woundsuite)',
    logo: 'HW',
    description:
      'Built clinician-facing PTR and Reports experiences with responsive layouts, data visualizations, and conditional workflows. The UI focused on reducing navigation depth and surface-level errors during report review.',
    impact: '30% faster task completion, 20% fewer user errors',
    details: [
      'Shipped CRUD flows with validations and clear state transitions for patient data.',
      'Integrated REST APIs to populate charts, tables, and forms with real-time updates.',
      'Improved task clarity with status-driven badges and action rails.',
      'Added contextual empty states and guided actions to reduce confusion for new users.',
      'Standardized form components to reduce UI defects and speed up feature delivery.',
    ],
  },
  {
    title: 'AI Transcription & Diet Plan (IVMA)',
    logo: 'IV',
    description:
      'Led the UI for a generative-AI workflow that transcribes audio into structured clinical notes and produces personalized diet plans. The experience focused on confidence-building review states for clinicians.',
    impact: '50% less manual documentation',
    details: [
      'Designed a multi-step audio upload and review pipeline with clear progress states.',
      'Connected AWS HealthScribe output to a structured note viewer for rapid edits.',
      'Integrated AWS Bedrock to generate context-aware diet plans with editable sections.',
      'Enabled clinician overrides with audit-ready change tracking and inline comments.',
      'Improved reliability by handling partial transcripts and graceful retry states.',
    ],
  },
]

const skills = {
  languages: ['JavaScript', 'TypeScript', 'HTML/CSS', 'C++'],
  frameworks: [
    'ReactJS',
    'Redux Toolkit',
    'Material UI',
    'Tailwind CSS',
    'React Router',
    'StencilJS',
    'jsPDF',
    'Next.js',
    'React Query',
  ],
  tools: [
    'Git',
    'AWS',
    'Azure DevOps',
    'Jira',
    'Jasper Reports',
    'PuTTY',
    'Visual Studio Code',
    'IntelliJ IDEA',
  ],
}

const education = [
  {
    school: 'Jaypee Institute of Information Technology (JIIT)',
    degree: 'B.Tech in Computer Science (CSE)',
    period: 'Jul 2018 – May 2022',
    location: 'Noida, India',
  },
]

const certifications = ['AWS Certified Cloud Practitioner', 'AWS Certified Developer Associate']

const projectLogos = [
  { name: 'Telstra Health', monogram: 'TH' },
  { name: 'Healogics', monogram: 'HW' },
  { name: 'IVMA', monogram: 'IV' },
]

const defaultForm = {
  title: '',
  slug: '',
  excerpt: '',
  content: '',
  tags: '',
}

const adminEmail = 'shivamshashank1998@gmail.com'

function stripHtml(html) {
  if (!html) return ''
  return html.replace(/<[^>]*>?/gm, '').replace(/\s+/g, ' ').trim()
}

function formatDate(value) {
  if (!value) return ''
  const date = new Date(value)
  return date.toLocaleDateString('en-IN', {
    year: 'numeric',
    month: 'short',
    day: 'numeric',
  })
}

export default function App() {
  const [posts, setPosts] = useState([])
  const [loadingPosts, setLoadingPosts] = useState(true)
  const [authLoading, setAuthLoading] = useState(false)
  const [session, setSession] = useState(null)
  const [form, setForm] = useState(defaultForm)
  const [error, setError] = useState('')
  const [success, setSuccess] = useState('')
  const [loginEmail, setLoginEmail] = useState('')
  const [loginPassword, setLoginPassword] = useState('')
  const [adminEnabled, setAdminEnabled] = useState(false)

  const editor = useEditor({
    extensions: [StarterKit],
    content: form.content || '<p></p>',
    editorProps: {
      attributes: {
        class: 'tiptap',
      },
    },
    onUpdate: ({ editor }) => {
      const html = editor.getHTML()
      setForm((prev) => ({ ...prev, content: html }))
    },
  })

  const wordMark = useMemo(() => profile.name.split(' ')[0], [])
  const isAdmin = session?.user?.email === adminEmail

  useEffect(() => {
    const params = new URLSearchParams(window.location.search)
    setAdminEnabled(params.get('admin') === '1')
  }, [])

  useEffect(() => {
    let mounted = true
    const init = async () => {
      const { data } = await supabase.auth.getSession()
      if (mounted) {
        setSession(data.session)
      }
      supabase.auth.onAuthStateChange((_event, nextSession) => {
        if (mounted) {
          setSession(nextSession)
        }
      })
    }
    init()
    return () => {
      mounted = false
    }
  }, [])

  useEffect(() => {
    const fetchPosts = async () => {
      setLoadingPosts(true)
      setError('')
      const { data, error: fetchError } = await supabase
        .from('posts')
        .select('*')
        .order('published_at', { ascending: false })
      if (fetchError) {
        setError(fetchError.message)
      } else {
        setPosts(data || [])
      }
      setLoadingPosts(false)
    }
    fetchPosts()
  }, [])

  const handleLogin = async (event) => {
    event.preventDefault()
    setAuthLoading(true)
    setError('')
    const { error: loginError } = await supabase.auth.signInWithPassword({
      email: loginEmail,
      password: loginPassword,
    })
    if (loginError) {
      setError(loginError.message)
    } else {
      setLoginPassword('')
    }
    setAuthLoading(false)
  }

  const handleLogout = async () => {
    await supabase.auth.signOut()
    setSession(null)
  }

  const handleChange = (event) => {
    const { name, value } = event.target
    setForm((prev) => ({
      ...prev,
      [name]: value,
    }))
  }

  const handleSubmit = async (event) => {
    event.preventDefault()
    setAuthLoading(true)
    setError('')
    setSuccess('')

    const payload = {
      title: form.title.trim(),
      slug: form.slug.trim(),
      excerpt: form.excerpt.trim(),
      content: form.content.trim(),
      tags: form.tags
        .split(',')
        .map((tag) => tag.trim())
        .filter(Boolean),
      published_at: new Date().toISOString(),
    }

    if (!payload.title || !payload.slug || !stripHtml(payload.content)) {
      setError('Title, slug, and content are required.')
      setAuthLoading(false)
      return
    }

    const { error: insertError, data } = await supabase
      .from('posts')
      .insert(payload)
      .select()

    if (insertError) {
      setError(insertError.message)
    } else {
      setSuccess('Post published successfully.')
      setForm(defaultForm)
      editor?.commands.clearContent()
      if (data?.length) {
        setPosts((prev) => [data[0], ...prev])
      }
    }

    setAuthLoading(false)
  }

  return (
    <div className="app">
      <header className="site-header">
        <div className="brand">
          <span className="brand-mark">{wordMark}</span>
          <span className="brand-dot" />
        </div>
        <nav className="nav-links">
          <a href="#about">About</a>
          <a href="#work">Work</a>
          <a href="#skills">Skills</a>
          <a href="#blog">Thoughts</a>
          <a href="#contact">Contact</a>
        </nav>
      </header>

      <main>
        <section className="hero">
          <div className="hero-text">
            <p className="eyebrow">{profile.title}</p>
            <h1>{profile.name}</h1>
            <p className="hero-summary">{profile.summary}</p>
            <div className="hero-actions">
              <a className="primary-btn" href={`mailto:${profile.email}`}>
                Let’s collaborate
              </a>
              <a className="secondary-btn" href={profile.linkedin}>
                View LinkedIn
              </a>
            </div>
          </div>
          <div className="hero-card">
            <div className="hero-visual">
              <div className="hero-orbit">
                <span />
                <span />
                <span />
              </div>
              <div className="hero-core">
                <div className="hero-core-inner" />
              </div>
              <div className="hero-ring" />
            </div>
            <div className="hero-meta">
              <div>
                <p className="card-label">Based in</p>
                <p className="card-value">{profile.location}</p>
              </div>
              <div>
                <p className="card-label">Focus</p>
                <p className="card-value">UI engineering, performance optimization, generative AI</p>
              </div>
              <div>
                <p className="card-label">Contact</p>
                <p className="card-value">{profile.email}</p>
              </div>
            </div>
          </div>
        </section>

        <section id="about" className="section">
          <div className="section-header">
            <h2>About</h2>
            <p>
              I build enterprise-grade, highly usable interfaces that help
              clinicians and teams move faster. I love turning complex workflows
              into crisp user experiences and measurable outcomes.
            </p>
          </div>
          <div className="stats">
            <div className="stat-card">
              <p className="stat-value">3.5+</p>
              <p className="stat-label">Years of experience</p>
            </div>
            <div className="stat-card">
              <p className="stat-value">40%</p>
              <p className="stat-label">Search speed gains</p>
            </div>
            <div className="stat-card">
              <p className="stat-value">50%</p>
              <p className="stat-label">Faster clinical docs</p>
            </div>
          </div>
        </section>

        <section id="work" className="section">
          <div className="section-header">
            <h2>Experience</h2>
            <p>
              Delivery-focused, cross-functional, and always optimizing for
              speed, clarity, and reliability.
            </p>
          </div>
          <div className="project-logos">
            {projectLogos.map((logo) => (
              <div key={logo.name} className="logo-chip" title={logo.name}>
                <span>{logo.monogram}</span>
                <p>{logo.name}</p>
              </div>
            ))}
          </div>
          <div className="experience-grid">
            {experience.map((item) => (
              <article key={item.role} className="experience-card">
                <div className="experience-top">
                  <div>
                    <h3>{item.role}</h3>
                    <p className="meta">
                      {item.company} • {item.period}
                    </p>
                  </div>
                  <span className="pill">{item.location}</span>
                </div>
                <p className="meta">Products: {item.products.join(', ')}</p>
                <ul>
                  {item.highlights.map((point) => (
                    <li key={point}>{point}</li>
                  ))}
                </ul>
                <p className="meta">Stack: {item.stack}</p>
              </article>
            ))}
          </div>
        </section>

        <section className="section">
          <div className="section-header">
            <h2>Selected Work</h2>
            <p>
              A few highlights from enterprise products where I delivered
              measurable improvements.
            </p>
          </div>
          <div className="work-grid">
            {selectedWork.map((work) => (
              <article key={work.title} className="work-card">
                <div className="work-head">
                  <div className="work-logo">{work.logo}</div>
                  <h3>{work.title}</h3>
                </div>
                <p>{work.description}</p>
                <ul className="work-details">
                  {work.details.map((detail) => (
                    <li key={detail}>{detail}</li>
                  ))}
                </ul>
                <span className="pill">Impact: {work.impact}</span>
              </article>
            ))}
          </div>
        </section>

        <section id="skills" className="section">
          <div className="section-header">
            <h2>Skills</h2>
            <p>Modern frontend engineering with strong platform fluency.</p>
          </div>
          <div className="skills-grid">
            <div className="skill-card">
              <h3>Languages</h3>
              <div className="tag-list">
                {skills.languages.map((skill) => (
                  <span key={skill} className="tag">
                    {skill}
                  </span>
                ))}
              </div>
            </div>
            <div className="skill-card">
              <h3>Frameworks</h3>
              <div className="tag-list">
                {skills.frameworks.map((skill) => (
                  <span key={skill} className="tag">
                    {skill}
                  </span>
                ))}
              </div>
            </div>
            <div className="skill-card">
              <h3>Tools</h3>
              <div className="tag-list">
                {skills.tools.map((skill) => (
                  <span key={skill} className="tag">
                    {skill}
                  </span>
                ))}
              </div>
            </div>
          </div>
        </section>

        <section className="section">
          <div className="section-header">
            <h2>Education</h2>
            <p>Foundation in computer science and systems thinking.</p>
          </div>
          <div className="education-grid">
            {education.map((item) => (
              <article key={item.school} className="education-card">
                <h3>{item.school}</h3>
                <p>{item.degree}</p>
                <p className="meta">
                  {item.period} • {item.location}
                </p>
              </article>
            ))}
          </div>
        </section>

        <section className="section">
          <div className="section-header">
            <h2>Certifications</h2>
            <p>Continuously sharpening my cloud and product skills.</p>
          </div>
          <div className="tag-list">
            {certifications.map((cert) => (
              <span key={cert} className="tag">
                {cert}
              </span>
            ))}
          </div>
        </section>

        <section id="blog" className="section">
          <div className="section-header">
            <h2>Blog & Thoughts</h2>
            <p>
              Publishing notes on UI performance, AI workflows, and healthcare
              product engineering.
            </p>
          </div>
          <div className="blog-grid">
            <div className="blog-feed">
              {loadingPosts ? (
                <p>Loading posts...</p>
              ) : posts.length ? (
                posts.map((post) => (
                  <article key={post.id} className="post-card">
                    <p className="meta">{formatDate(post.published_at)}</p>
                    <h3>{post.title}</h3>
                    <p>{post.excerpt || stripHtml(post.content).slice(0, 160) + '...'}</p>
                    <div className="tag-list">
                      {(post.tags || []).map((tag) => (
                        <span key={tag} className="tag">
                          {tag}
                        </span>
                      ))}
                    </div>
                    <Link className="link-button" to={`/blog/${post.slug}`}>
                      Read full post
                    </Link>
                  </article>
                ))
              ) : (
                <p>No posts yet. Coming soon.</p>
              )}
              {error ? <p className="error">{error}</p> : null}
            </div>

            {adminEnabled ? (
              <div className="blog-admin">
                <div className="admin-card">
                  <h3>Admin</h3>
                  {session && isAdmin ? (
                    <>
                      <p className="meta">Logged in as {session.user.email}</p>
                      <form className="blog-form" onSubmit={handleSubmit}>
                        <label>
                          Title
                          <input
                            name="title"
                            value={form.title}
                            onChange={handleChange}
                            placeholder="New post title"
                            required
                          />
                        </label>
                        <label>
                          Slug
                          <input
                            name="slug"
                            value={form.slug}
                            onChange={handleChange}
                            placeholder="new-post-title"
                            required
                          />
                        </label>
                        <label>
                          Excerpt
                          <input
                            name="excerpt"
                            value={form.excerpt}
                            onChange={handleChange}
                            placeholder="Short summary"
                          />
                        </label>
                        <label>
                          Content
                          <div className="editor-shell">
                            <div className="editor-toolbar">
                              <button
                                type="button"
                                className={editor?.isActive('bold') ? 'active' : ''}
                                onClick={() => editor?.chain().focus().toggleBold().run()}
                              >
                                Bold
                              </button>
                              <button
                                type="button"
                                className={editor?.isActive('italic') ? 'active' : ''}
                                onClick={() => editor?.chain().focus().toggleItalic().run()}
                              >
                                Italic
                              </button>
                              <button
                                type="button"
                                className={editor?.isActive('strike') ? 'active' : ''}
                                onClick={() => editor?.chain().focus().toggleStrike().run()}
                              >
                                Strike
                              </button>
                              <button
                                type="button"
                                className={editor?.isActive('bulletList') ? 'active' : ''}
                                onClick={() => editor?.chain().focus().toggleBulletList().run()}
                              >
                                Bullets
                              </button>
                              <button
                                type="button"
                                className={editor?.isActive('orderedList') ? 'active' : ''}
                                onClick={() => editor?.chain().focus().toggleOrderedList().run()}
                              >
                                Numbered
                              </button>
                              <button
                                type="button"
                                className={editor?.isActive('blockquote') ? 'active' : ''}
                                onClick={() => editor?.chain().focus().toggleBlockquote().run()}
                              >
                                Quote
                              </button>
                              <button
                                type="button"
                                className={editor?.isActive('codeBlock') ? 'active' : ''}
                                onClick={() => editor?.chain().focus().toggleCodeBlock().run()}
                              >
                                Code
                              </button>
                            </div>
                            <EditorContent editor={editor} />
                          </div>
                        </label>
                        <label>
                          Tags (comma separated)
                          <input
                            name="tags"
                            value={form.tags}
                            onChange={handleChange}
                            placeholder="performance, ai, healthcare"
                          />
                        </label>
                        <button type="submit" disabled={authLoading}>
                          {authLoading ? 'Publishing...' : 'Publish'}
                        </button>
                        {success ? <p className="success">{success}</p> : null}
                        {error ? <p className="error">{error}</p> : null}
                      </form>
                      <button className="link-button" onClick={handleLogout}>
                        Sign out
                      </button>
                    </>
                  ) : session ? (
                    <p className="meta">You are signed in but not authorized to publish.</p>
                  ) : (
                    <form className="blog-form" onSubmit={handleLogin}>
                      <label>
                        Email
                        <input
                          type="email"
                          value={loginEmail}
                          onChange={(event) => setLoginEmail(event.target.value)}
                          placeholder="admin@email.com"
                          required
                        />
                      </label>
                      <label>
                        Password
                        <input
                          type="password"
                          value={loginPassword}
                          onChange={(event) => setLoginPassword(event.target.value)}
                          placeholder="••••••••"
                          required
                        />
                      </label>
                      <button type="submit" disabled={authLoading}>
                        {authLoading ? 'Signing in...' : 'Sign in'}
                      </button>
                      {error ? <p className="error">{error}</p> : null}
                    </form>
                  )}
                </div>
              </div>
            ) : null}
          </div>
        </section>

        <section id="contact" className="section">
          <div className="section-header">
            <h2>Contact</h2>
            <p>Open to frontend engineering roles, collaborations, and AI UX.</p>
          </div>
          <div className="contact-card">
            <div>
              <p className="meta">Email</p>
              <a href={`mailto:${profile.email}`}>{profile.email}</a>
            </div>
            <div>
              <p className="meta">Phone</p>
              <a href={`tel:${profile.phone}`}>{profile.phone}</a>
            </div>
            <div>
              <p className="meta">LinkedIn</p>
              <a href={profile.linkedin}>Connect</a>
            </div>
          </div>
        </section>
      </main>

      <footer className="site-footer">
        <p>
          © {new Date().getFullYear()} {profile.name}. Crafted with React &
          Supabase.
        </p>
      </footer>
    </div>
  )
}
