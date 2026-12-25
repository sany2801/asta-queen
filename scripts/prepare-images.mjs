import sharp from 'sharp'
import { mkdir } from 'node:fs/promises'

await mkdir('public/images', { recursive: true })
const crops = [
  ['home', 'home-hero', 490, 65, 1046, 602],
  ['home', 'home-hero-mobile', 490, 65, 850, 602],
  ['home', 'brand', 98, 703, 525, 320],
  ['product', 'flower-main', 190, 89, 559, 421],
  ['product', 'flower-detail', 143, 523, 131, 104],
  ['product', 'flower-side', 288, 523, 136, 104],
  ['product', 'flower-worn', 438, 523, 147, 104],
  ['product', 'flower-pair', 601, 523, 148, 104],
  ['catalog', 'catalog-hero', 620, 65, 830, 307],
]
for (let row = 0; row < 2; row++) {
  for (let col = 0; col < 4; col++) {
    crops.push(['catalog', 'item-' + (row * 4 + col + 1), [384, 703, 1022, 1341][col], [470, 762][row], 287, 166])
  }
}
for (const [source, name, left, top, width, height] of crops) {
  await sharp('design-reference/figma-' + source + '.png')
    .extract({ left, top, width, height })
    .webp({ quality: 90 })
    .toFile('public/images/' + name + '.webp')
}

