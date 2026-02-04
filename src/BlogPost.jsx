import { useEffect, useState } from 'react'
import { Link, useParams } from 'react-router-dom'
import { supabase } from './lib/supabaseClient'
import './App.css'

function formatDate(value) {
  if (!value) return ''
  const date = new Date(value)
  return date.toLocaleDateString('en-IN', {
    year: 'numeric',
    month: 'short',
    day: 'numeric',
  })
}

export default function BlogPost() {
  const { slug } = useParams()
  const [post, setPost] = useState(null)
  const [loading, setLoading] = useState(true)
  const [error, setError] = useState('')

  useEffect(() => {
    const fetchPost = async () => {
      setLoading(true)
      setError('')
      const { data, error: fetchError } = await supabase
        .from('posts')
        .select('*')
        .eq('slug', slug)
        .maybeSingle()

      if (fetchError) {
        setError(fetchError.message)
      } else {
        setPost(data)
      }
      setLoading(false)
    }

    fetchPost()
  }, [slug])

  return (
    <div className="app blog-page">
      <header className="site-header">
        <div className="brand">
          <span className="brand-mark">Shivam</span>
          <span className="brand-dot" />
        </div>
        <nav className="nav-links">
          <Link to="/">Back to home</Link>
        </nav>
      </header>

      <main>
        <section className="section">
          {loading ? <p>Loading post...</p> : null}
          {error ? <p className="error">{error}</p> : null}
          {!loading && !error && !post ? (
            <p>Post not found.</p>
          ) : null}
          {!loading && post ? (
            <article className="post-full">
              <p className="meta">{formatDate(post.published_at)}</p>
              <h1>{post.title}</h1>
              <div className="tag-list">
                {(post.tags || []).map((tag) => (
                  <span key={tag} className="tag">
                    {tag}
                  </span>
                ))}
              </div>
              <div
                className="post-content"
                dangerouslySetInnerHTML={{ __html: post.content }}
              />
              <div className="post-footer">
                <Link className="link-button" to="/">
                  Back to home
                </Link>
              </div>
            </article>
          ) : null}
        </section>
      </main>
    </div>
  )
}
