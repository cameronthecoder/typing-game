// Plain sentences with capitals, commas and full stops. No apostrophes or quotes, because some
// phones swap those for curly versions that wouldn't match.
const SENTENCES = [
  'The river runs quietly behind the old stone house.',
  'She packed a warm coat, two books and a map.',
  'Every morning the baker opens his door before sunrise.',
  'We walked along the beach until the stars came out.',
  'A small bird built its nest above the kitchen window.',
  'The train was late, so we shared a pot of tea.',
  'He planted tomatoes, beans and a long row of sunflowers.',
  'Rain tapped on the roof while the children slept.',
  'Nobody remembered where the spare key was hidden.',
  'The mountain looks different in every season.',
  'After dinner, they played cards by the fire.',
  'My sister can name almost every tree in the park.',
  'The library stays open late on Thursday evenings.',
  'Fresh snow covered the road and all of the fields.',
  'They painted the front door a bright shade of blue.',
  'A good map is useful, but a good guide is better.',
  'The cat watched the garden from a patch of sunlight.',
  'We found a quiet table near the back of the cafe.',
  'Most of the village came to hear the band play.',
  'The old clock in the hall is always five minutes fast.',
  'Please leave your boots by the door when it rains.',
  'The soup tasted better on the second day.',
  'A gentle wind carried the smell of cut grass.',
  'He wrote a short letter and posted it before noon.',
  'The lake was so still that it looked like glass.',
  'Our neighbor grows the sweetest apples in town.',
  'She learned to swim in the cold water of the bay.',
  'The first bus leaves at six, long before the shops open.',
  'Three boats were tied up at the end of the pier.',
  'He fixed the broken chair with glue and a little patience.',
  'The museum has a whole room full of paper lanterns.',
  'Bright orange leaves drifted across the empty playground.',
  'They took the long way home to see the harbor lights.',
  'The recipe calls for butter, flour and a pinch of salt.',
  'A fox crossed the road and vanished into the hedge.',
  'The teacher smiled and handed back the last paper.',
  'By the end of summer, the fence was covered in roses.',
  'You can see the whole valley from the top of the hill.',
  'The kettle whistled just as the guests arrived.',
  'He carried the heavy box up four flights of stairs.',
]

// Whole sentences, as words, until there are at least `count` words.
export function randomSentences(count) {
  const pool = [...SENTENCES]
  const words = []
  while (words.length < count) {
    const [sentence] = pool.splice(Math.floor(Math.random() * pool.length), 1)
    words.push(...sentence.split(' '))
  }
  return words
}
