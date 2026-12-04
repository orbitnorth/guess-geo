import './presentation.css'

export const metadata = {
  title: 'GeoGuess Globe - 3D WebGL Project Presentation',
  description: 'GeoGuess Globe project presentation deck.',
}

export default function PresentationLayout({ children }) {
  return (
    <>
      <link rel="preconnect" href="https://fonts.googleapis.com" />
      <link rel="preconnect" href="https://fonts.gstatic.com" crossOrigin="anonymous" />
      <link
        href="https://fonts.googleapis.com/css2?family=Fredoka:wght@600;700;800&family=Nunito:wght@400;600;700;800;900&family=JetBrains+Mono:wght@500;700&display=swap"
        rel="stylesheet"
      />
      {children}
    </>
  )
}
