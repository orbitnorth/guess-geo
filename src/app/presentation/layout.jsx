import './presentation.css'

export const metadata = {
  title: 'GeoGuess Globe - 3D WebGL Project Presentation',
  description: 'GeoGuess Globe project presentation deck.',
}

// Fonts (Fredoka incl. 800, Nunito incl. 400, JetBrains Mono) are loaded
// once by the root layout via next/font; presentation.css references those
// variables instead of loading a second copy through <link> tags.
export default function PresentationLayout({ children }) {
  return <>{children}</>
}
