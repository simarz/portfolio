// Add things to `funItems` (shown in Fun Stuff; photos also appear in the welcome toast). Put your files in frontend/public/fun/ and set src to '/fun/<file name>'.
//   image: a photo or screenshot, e.g. a Spotify Wrapped card          { kind: 'image', src: '/fun/wrapped.png', caption: '...' }
//   video: an .mp4 or .webm clip, e.g. a game highlight                 { kind: 'video', src: '/fun/clutch.mp4', caption: '...' }
//   embed: a YouTube or Spotify embed link (Share → Embed in either app) { kind: 'embed', src: 'https://www.youtube.com/embed/<id>', caption: '...' }
export const funItems: { kind: 'image' | 'video' | 'embed'; src: string; caption: string }[] = [
  { kind: 'embed', src: 'https://open.spotify.com/embed/playlist/31awTAsBWPhe9MU4SX3H7w', caption: '💫' },
  { kind: 'embed', src: 'https://open.spotify.com/embed/playlist/2UAOPmolOuiRJOI1RavhT3', caption: '😌' },
  { kind: 'image', src: '/fun/knicks-celebration.webp', caption: '"knicks are your 2026 nba champions"' },
  { kind: 'image', src: '/fun/dune-sunset.webp', caption: 'turks and caicos' },
  { kind: 'image', src: '/fun/concert.webp', caption: 'young thug' },
  { kind: 'image', src: '/fun/late-night-fuel.webp', caption: '40k+ rewards points' },
  { kind: 'image', src: '/fun/nyc-night.webp', caption: 'nyc nights' },
  { kind: 'image', src: '/fun/fit-check.webp', caption: 'fit' },
  { kind: 'image', src: '/fun/the-crew.webp', caption: 'shoutout' },
  { kind: 'image', src: '/fun/wolfie.webp', caption: 'wolfie' },
]
