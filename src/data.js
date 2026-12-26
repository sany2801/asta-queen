const catalog = Object.values(import.meta.glob('./catalog.json', { eager: true, import: 'default' }))[0] || { categories: [], products: [] }
import { cloudMode, readCloudCatalog } from './cloud-catalog'

export let products = cloudMode ? [] : catalog.products.filter((product) => product.active !== false)
export let categories = cloudMode ? ['Все украшения'] : ['Все украшения', ...catalog.categories]
export async function loadCatalog() {
  if (!cloudMode) return
  const data = await readCloudCatalog()
  if (!Array.isArray(data.products) || !Array.isArray(data.categories)) throw new Error('Некорректный каталог.')
  products = data.products.filter(product => product.active !== false)
  categories = ['Все украшения', ...data.categories]
}
export const imageUrl = (name) => {
  if (!name) return ''
  return /^(data:|https:\/\/)/.test(name) ? name : import.meta.env.BASE_URL + 'images/' + name + '.webp'
}
