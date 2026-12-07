import { Component } from 'react'

export default class ErrorBoundary extends Component {
  state = { failed: false }

  static getDerivedStateFromError() {
    return { failed: true }
  }

  componentDidCatch(error, info) {
    // उत्पादन में इसे Sentry जैसे किसी लॉगिंग सेवा से जोड़ें।
    console.error('ऐप त्रुटि:', error, info)
  }

  render() {
    if (!this.state.failed) return this.props.children
    return (
      <div className="fatal">
        <div>
          <h1>कुछ गड़बड़ हो गई</h1>
          <p>पेज लोड करने में असमर्थता आई। कृपया पेज रीफ़्रेश करें।</p>
          <button type="button" className="primary" onClick={() => window.location.reload()}>पेज रीफ़्रेश करें</button>
        </div>
      </div>
    )
  }
}
