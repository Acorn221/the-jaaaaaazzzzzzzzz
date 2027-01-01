import { Component, type ReactNode } from 'react'

/** Keeps the rest of the car on screen if one section fails to build; the fault still goes to the console. */
export class Guard extends Component<{ name: string; children: ReactNode }, { failed: boolean }> {
  state = { failed: false }
  static getDerivedStateFromError() { return { failed: true } }
  componentDidCatch(e: Error) { console.error(`${this.props.name} failed to build:`, e.message) }
  render() { return this.state.failed ? null : this.props.children }
}
