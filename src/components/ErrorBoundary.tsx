import { Component, type ReactNode } from 'react'

interface Props {
  children: ReactNode
}

interface State {
  hasError: boolean
}

/**
 * Catches render-time errors anywhere in the tree and shows a friendly
 * fallback instead of a blank white screen.
 */
export default class ErrorBoundary extends Component<Props, State> {
  state: State = { hasError: false }

  static getDerivedStateFromError(): State {
    return { hasError: true }
  }

  componentDidCatch(error: unknown) {
    // Surface in the console for debugging; a real logging service can hook in here.
    console.error('Unhandled UI error:', error)
  }

  private handleReload = () => {
    window.location.reload()
  }

  render() {
    if (!this.state.hasError) return this.props.children

    return (
      <div className="ro-grid-bg flex min-h-screen items-center justify-center px-4">
        <div className="ro-card w-full max-w-md p-8 text-center">
          <h1 className="font-display text-2xl font-bold text-ro-pri">Something went wrong</h1>
          <p className="mt-2 text-sm text-ro-sec">
            The page hit an unexpected error. Reloading usually fixes it. If it keeps happening,
            let me know.
          </p>
          <div className="mt-6 flex flex-wrap justify-center gap-3">
            <button
              type="button"
              onClick={this.handleReload}
              className="rounded-lg border border-ro-pink/30 bg-ro-pink/10 px-4 py-2 text-sm font-medium text-ro-pink transition-colors hover:bg-ro-pink/20"
            >
              Reload the page
            </button>
            <a
              href={import.meta.env.BASE_URL}
              className="rounded-lg border border-ro-pink/20 px-4 py-2 text-sm font-medium text-ro-sec transition-colors hover:text-ro-pri"
            >
              Back to home
            </a>
          </div>
        </div>
      </div>
    )
  }
}
