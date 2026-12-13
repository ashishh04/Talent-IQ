import { Component, ReactNode } from 'react'
import { TriangleAlert } from 'lucide-react'

/** Keeps one broken screen from taking down the whole app. */
export default class ErrorBoundary extends Component<{ children: ReactNode; resetKey?: string }, { error: Error | null }> {
  state = { error: null as Error | null }

  static getDerivedStateFromError(error: Error) { return { error } }

  componentDidUpdate(prev: { resetKey?: string }) {
    if (prev.resetKey !== this.props.resetKey && this.state.error) this.setState({ error: null })
  }

  render() {
    if (!this.state.error) return this.props.children
    return (
      <div className="card empty" style={{ margin: 24 }}>
        <div className="ico" style={{ background: 'var(--bad-bg)', color: 'var(--bad)' }}><TriangleAlert /></div>
        <h4>This screen hit a problem</h4>
        <p className="small">{this.state.error.message}</p>
        <button className="btn mt-16" onClick={() => this.setState({ error: null })}>Try again</button>
      </div>
    )
  }
}
