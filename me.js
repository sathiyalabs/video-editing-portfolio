// Everything about the person on this site lives here, so it can be changed in one place.
const ME = {
  name: 'Sathiya Narayanan',            // shown in big letters
  role: 'Video editor and motion designer',
  bio: 'I turn raw clips into short videos with captions, motion graphics and sound. I study computer science at SRMIST in Chennai, where I also build apps. One of them, DukaanPulse, took my team to the finals of the Paytm Build for India hackathon.',
  photo: 'me.webp',           // a file in this folder, such as me.jpg
  facts: [             // [number, what it counts]; only true, checkable numbers
    [4, 'video projects shown here'],
    [249, 'seconds of finished video'],
    [3, 'apps built at hackathons'],
  ],
  links: [['LinkedIn', 'https://www.linkedin.com/in/sathiyanarayananl/']],           // [label, address], such as ['LinkedIn', 'https://…']
  email: '',
  fanEdits: false,     // true also shows the two fan edits; list their clips in .vercelignore too
};
