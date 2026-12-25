export const products = [
  { id: 'tsvetenie', name: 'Серьги «Цветение»', category: 'Серьги', price: 89, color: 'Шампань', image: 'flower-main', material: 'Эпоксидная смола' },
  { id: 'lesnaya-skazka', name: 'Подвеска «Лесная сказка»', category: 'Подвески', price: 75, color: 'Зелёный', image: 'item-2', material: 'Эпоксидная смола' },
  { id: 'golubaya-laguna', name: 'Серьги «Голубая лагуна»', category: 'Серьги', price: 95, color: 'Синий', image: 'item-3', material: 'Позолота' },
  { id: 'nezhnost', name: 'Кольцо «Нежность»', category: 'Кольца', price: 69, color: 'Шампань', image: 'item-4', material: 'Позолота' },
  { id: 'polevye-tsvety', name: 'Браслет «Полевые цветы»', category: 'Браслеты', price: 79, color: 'Шампань', image: 'item-5', material: 'Позолота' },
  { id: 'romashka', name: 'Подвеска «Ромашка»', category: 'Подвески', price: 72, color: 'Прозрачный', image: 'item-6', material: 'Эпоксидная смола' },
  { id: 'rozovyi-rassvet', name: 'Серьги «Розовый рассвет»', category: 'Серьги', price: 89, color: 'Розовый', image: 'item-7', material: 'Эпоксидная смола' },
  { id: 'tikhii-sad', name: 'Подвеска «Тихий сад»', category: 'Подвески', price: 75, color: 'Зелёный', image: 'item-8', material: 'Нержавеющая сталь' },
]

export const imageUrl = (name) => import.meta.env.BASE_URL + 'images/' + name + '.webp'
export const categories = ['Все украшения', 'Серьги', 'Подвески', 'Кольца', 'Браслеты']


