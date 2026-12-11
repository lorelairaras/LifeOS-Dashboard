import { Component, type ErrorInfo, type ReactNode } from 'react'
import ErrorView from '@/components/RouteErrorView'

interface Props {
  children: ReactNode
  /** Changing this (e.g. the route path) clears the error, so moving to another page works. */
  resetKey: string
}
interface State {
  error: unknown
  key: string
}

/**
 * Catches errors in one page so the sidebar and the rest of the workspace keep working
 * (LIFE-STATES-001). The app-wide ErrorBoundary remains the last resort.
 */
export default class RouteErrorBoundary extends Component<Props, State> {
  state: State = { error: null, key: this.props.resetKey }

  static getDerivedStateFromError(error: unknown): Partial<State> {
    return { error: error ?? new Error('Unknown error') }
  }

  static getDerivedStateFromProps(props: Props, state: State): Partial<State> | null {
    return props.resetKey !== state.key ? { error: null, key: props.resetKey } : null
  }

  componentDidCatch(error: unknown, info: ErrorInfo) {
    console.error('Page error:', error, info.componentStack)
  }

  render() {
    if (this.state.error === null) return this.props.children
    return (
      <div className="max-w-xl py-10">
        <ErrorView error={this.state.error} onRetry={() => this.setState({ error: null })} />
      </div>
    )
  }
}
