import { useEffect, useMemo, useState } from 'react'
import { BrowserRouter, HashRouter, Link, NavLink, Route, Routes, useLocation, useParams, useSearchParams } from 'react-router-dom'
import { categories, imageUrl, products, loadCatalog } from './data'
import { cloudMode } from './cloud-catalog'
import './App.css'
import './mobile.css'

function Icon({ name, size = 20 }) {
  const paths = {
    search: <><circle cx="10.5" cy="10.5" r="6.5"/><path d="m15.5 15.5 5 5"/></>,
    menu: <><path d="M3 8h18M3 15h18"/></>,
    close: <><path d="m5 5 14 14M19 5 5 19"/></>,
    heart: <path d="M20.5 8.5c0 4.5-8.5 10-8.5 10S3.5 13 3.5 8.5a4.5 4.5 0 0 1 8.5-2 4.5 4.5 0 0 1 8.5 2Z"/>,
    arrow: <><path d="M3 12h17m-6-6 6 6-6 6"/></>,
    flower: <><circle cx="12" cy="12" r="2"/><path d="M12 10c-5-7 5-7 0 0Zm2 2c7-5 7 5 0 0Zm-2 2c5 7-5 7 0 0Zm-2-2c-7 5-7-5 0 0Z"/></>,
    leaf: <><path d="M5 19C3 8 12 4 20 4c0 10-5 16-15 15Zm0 0L16 8"/></>,
    gem: <><path d="m3 9 4-5h10l4 5-9 12L3 9Zm0 0h18M7 4l5 17 5-17"/></>,
  }
  return <svg width={size} height={size} viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.4" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">{paths[name]}</svg>
}

function ScrollToTop() {
  const { pathname } = useLocation()
  useEffect(() => { window.scrollTo(0, 0) }, [pathname])
  return null
}

function Header({ favorites }) {
  const [panel, setPanel] = useState('')
  const [query, setQuery] = useState('')
  useEffect(() => {
    if (!panel) return
    const handleKey = (event) => { if (event.key === 'Escape') setPanel('') }
    window.addEventListener('keydown', handleKey)
    return () => window.removeEventListener('keydown', handleKey)
  }, [panel])
  const matches = products.filter((p) => p.name.toLowerCase().includes(query.trim().toLowerCase()))
  return <>
    <header className="site-header">
      <nav className="desktop-nav" aria-label="Основная навигация">
        <NavLink to="/" end>Главная</NavLink>
        <NavLink to="/catalog">Коллекция</NavLink>
        <NavLink to="/about">О бренде</NavLink>
      </nav>
      <Link to="/" className="wordmark" aria-label="Asta Queen, главная">ASTA QUEEN<span>ARTISAN JEWELRY</span></Link>
      <div className="header-actions">
        <button className="icon-button" aria-label="Поиск" onClick={() => { setQuery(''); setPanel(panel === 'search' ? '' : 'search') }}><Icon name="search"/></button>
        <button className="icon-button" aria-label="Меню" onClick={() => setPanel(panel === 'menu' ? '' : 'menu')}><Icon name={panel === 'menu' ? 'close' : 'menu'}/></button>
      </div>
    </header>
    {panel && <div className="panel-backdrop" onClick={() => setPanel('')}>
      <section className="header-panel" aria-label={panel === 'search' ? 'Поиск' : 'Меню'} onClick={(e) => e.stopPropagation()}>
        <button className="icon-button panel-close" aria-label="Закрыть" onClick={() => setPanel('')}><Icon name="close"/></button>
        {panel === 'search' ? <>
          <h2>Поиск украшений</h2>
          <input autoFocus value={query} onChange={(e) => setQuery(e.target.value)} placeholder="Название украшения" aria-label="Название украшения"/>
          {query.trim() && <div className="panel-links">{matches.length ? matches.map((p) => <Link key={p.id} to={'/product/' + p.id} onClick={() => setPanel('')}>{p.name} <Icon name="arrow" size={16}/></Link>) : <p>Ничего не найдено.</p>}</div>}
        </> : <>
          <h2>Меню</h2>
          <div className="panel-links">
            {[['/', 'Главная'], ['/catalog', 'Коллекция'], ['/about', 'О бренде'], ['/care', 'Уход за украшениями'], ['/favorites', 'Избранное (' + favorites.length + ')']].map(([path, label]) => <Link key={path} to={path} onClick={() => setPanel('')}>{label}<Icon name="arrow" size={16}/></Link>)}
          </div>
        </>}
      </section>
    </div>}
  </>
}

function Footer() {
  return <footer className="site-footer">
    <Link to="/" className="footer-logo">ASTA QUEEN</Link>
    <nav aria-label="Навигация в подвале">
      <Link to="/">Главная</Link><Link to="/catalog">Коллекция</Link><Link to="/about">О бренде</Link><Link to="/care">Уход</Link>
    </nav>
    <span>Авторские украшения ручной работы</span>
  </footer>
}

function ProductCard({ product, favorites, toggleFavorite }) {
  const saved = favorites.includes(product.id)
  return <article className="product-card">
    <div className="card-image">
      <Link to={'/product/' + product.id}><img src={imageUrl(product.image)} alt={product.name} loading="lazy"/></Link>
      <button className={'favorite-button' + (saved ? ' saved' : '')} aria-label={saved ? 'Убрать из избранного' : 'В избранное'} aria-pressed={saved} onClick={() => toggleFavorite(product.id)}><Icon name="heart" size={19}/></button>
    </div>
    <Link className="card-title" to={'/product/' + product.id}>{product.name}<Icon name="arrow" size={17}/></Link>
    <p className="price">{product.price} BYN</p>
  </article>
}

function ProductGrid({ items, favorites, toggleFavorite }) {
  return <div className="product-grid">{items.map((p) => <ProductCard key={p.id} product={p} favorites={favorites} toggleFavorite={toggleFavorite}/>)}</div>
}

function Home(props) {
  return <main>
    <section className="home-hero">
      <div className="hero-photo" style={{ '--hero-image': 'url(' + imageUrl('home-hero') + ')' }}/>
      <div className="hero-content">
        <p className="eyebrow">Авторские украшения<br/>из цветов и растений</p>
        <h1>Природа<br/> <span>в каждой</span><br/> детали</h1>
        <p className="hero-description">Украшения, в которых настоящие цветы, свет и вдохновение превращаются в особенные моменты.</p>
        <Link className="button filled" to="/catalog">Перейти к коллекции <Icon name="arrow" size={16}/></Link>
      </div>
      <span className="hero-index">01 &nbsp; / &nbsp; 01</span>
    </section>
    <section className="section brand-section">
      <img src={imageUrl('brand')} alt="Украшение с цветами на светлом камне"/>
      <div><p className="eyebrow">О бренде</p><h2>Больше, чем<br/>украшения</h2><p>ASTA QUEEN — это авторские украшения из эпоксидной смолы с настоящими цветами. Каждое изделие хранит частичку природы.</p><Link className="text-link" to="/about">Узнать больше <Icon name="arrow" size={16}/></Link></div>
      <div className="brand-note"><span>100%</span><p>Ручная работа</p><p>Натуральные цветы</p><p>Уникальный дизайн</p></div>
    </section>
    <section className="section featured">
      <div className="section-heading"><div><p className="eyebrow">Коллекция</p><h2>Избранные украшения</h2></div><Link className="text-link" to="/catalog">Вся коллекция <Icon name="arrow" size={16}/></Link></div>
      <ProductGrid items={products.slice(0, 4)} {...props}/>
    </section>
    <section className="section benefits">
      {[['flower', 'Натуральные цветы и растения'], ['leaf', 'Ручная работа'], ['gem', 'Уникальный дизайн'], ['heart', 'Бережная упаковка']].map(([icon, label]) => <div key={label}><Icon name={icon} size={27}/><p>{label}</p></div>)}
    </section>
    <section className="section home-end"><h2>Красота в каждой детали</h2><Link className="text-link" to="/care">Гид по уходу <Icon name="arrow" size={16}/></Link></section>
  </main>
}

function Catalog(props) {
  const [params, setParams] = useSearchParams()
  const category = params.get('category') || categories[0]
  const [material, setMaterial] = useState('')
  const [color, setColor] = useState('')
  const [sort, setSort] = useState('default')
  const [filtersOpen, setFiltersOpen] = useState(false)
  const filtered = useMemo(() => {
    const list = products.filter((p) => (category === categories[0] || p.category === category) && (!material || p.material === material) && (!color || p.color === color))
    if (sort === 'asc') list.sort((a, b) => a.price - b.price)
    if (sort === 'desc') list.sort((a, b) => b.price - a.price)
    return list
  }, [category, material, color, sort])
  const changeCategory = (value) => setParams(value === categories[0] ? {} : { category: value })
  const reset = () => { changeCategory(categories[0]); setMaterial(''); setColor(''); setSort('default') }
  return <main>
    <section className="catalog-hero">
      <img src={imageUrl('catalog-hero')} alt=""/>
      <div><p className="eyebrow">Коллекция</p><h1>Украшения, созданные природой и вдохновением.</h1><p>Каждое изделие — уникальное сочетание цветов, форм и эмоций.</p></div>
    </section>
    <section className="section catalog-section">
      <div className="catalog-toolbar">
        <div className="category-tabs">{categories.map((c) => <button key={c} className={category === c ? 'active' : ''} onClick={() => changeCategory(c)}>{c}</button>)}</div>
        <div className="catalog-controls">
          <button className="mobile-filter-toggle" aria-expanded={filtersOpen} aria-controls="catalog-filters" onClick={() => setFiltersOpen(!filtersOpen)}>{filtersOpen ? 'Скрыть фильтры' : 'Фильтры'} <span aria-hidden="true">{filtersOpen ? '−' : '+'}</span></button>
          <label className="sort"><span>Сортировка</span><select value={sort} onChange={(e) => setSort(e.target.value)}><option value="default">По умолчанию</option><option value="asc">Сначала дешевле</option><option value="desc">Сначала дороже</option></select></label>
        </div>
      </div>
      <div className="catalog-layout">
        <aside id="catalog-filters" className={'filters' + (filtersOpen ? ' filters-open' : '')}>
          <div className="category-filter">
            <h3>Категория</h3>
            {categories.map((c) => <label key={c}><input type="radio" name="category" checked={category === c} onChange={() => changeCategory(c)}/>{c}</label>)}
          </div>
          <h3>Материал</h3>
          {[...new Set(products.map((p) => p.material).filter(Boolean))].map((m) => <label key={m}><input type="checkbox" checked={material === m} onChange={() => setMaterial(material === m ? '' : m)}/>{m}</label>)}
          <h3>Цвет</h3>
          {[...new Set(products.map((p) => p.color).filter(Boolean))].map((c) => <label key={c}><input type="checkbox" checked={color === c} onChange={() => setColor(color === c ? '' : c)}/>{c}</label>)}
          <button className="button" onClick={reset}>Сбросить фильтры</button>
        </aside>
        {filtered.length ? <ProductGrid items={filtered} {...props}/> : <div className="empty"><p>По этим фильтрам украшений нет.</p><button className="button" onClick={reset}>Сбросить фильтры</button></div>}
      </div>
    </section>
  </main>
}

function ProductPage({ favorites, toggleFavorite }) {
  const { id } = useParams()
  const product = products.find((p) => p.id === id)
  const [selected, setSelected] = useState(0)
  const [inquiry, setInquiry] = useState(false)
  if (!product) return <NotFound/>
  const gallery = product.images?.length ? product.images : [product.image].filter(Boolean)
  return <main className="section product-page">
    <div className="product-detail">
      <div className="gallery">
        <img className="gallery-main" src={imageUrl(gallery[selected] || gallery[0])} alt={product.name}/>
        {gallery.length > 1 && <div className="thumbnails">{gallery.map((image, index) => <button key={image} className={selected === index ? 'selected' : ''} aria-label={'Фото ' + (index + 1)} onClick={() => setSelected(index)}><img src={imageUrl(image)} alt=""/></button>)}</div>}
      </div>
      <div className="product-info">
        <p className="eyebrow">{product.category}</p><h1>{product.name}</h1><p className="detail-price">{product.price} BYN</p>
        <p>{product.description}</p>
        <dl><div><dt>Материал</dt><dd>{product.material}</dd></div><div><dt>Цвет</dt><dd>{product.color}</dd></div></dl>
        <details><summary>Описание и материалы</summary><p>{product.description}</p></details>
        <details><summary>Уход за украшением</summary><p>Храните украшение в сухом месте и берегите от прямого солнца. <Link to="/care">Подробнее об уходе</Link></p></details>
        <details><summary>Упаковка</summary><p>Украшение можно хранить в мягком мешочке.</p></details>
        <div className="detail-actions"><button className="button filled" onClick={() => setInquiry(!inquiry)}>Уточнить наличие</button><button className="button" onClick={() => toggleFavorite(id)}>{favorites.includes(id) ? 'В избранном' : 'В избранное'}</button></div>
        {inquiry && <p className="notice">Контакты магазина пока не подключены. Возможность заказа появится позже.</p>}
      </div>
    </div>
    <section className="featured"><p className="eyebrow">Вам также может понравиться</p><ProductGrid items={products.filter((p) => p.id !== id).slice(0, 3)} favorites={favorites} toggleFavorite={toggleFavorite}/></section>
  </main>
}

function ProductRoute(props) {
  const { id } = useParams()
  return <ProductPage key={id} {...props}/>
}

function About() {
  return <main>
    <section className="story-banner">
      <img src={imageUrl('brand')} alt="Авторское украшение Asta Queen"/>
      <div><p className="eyebrow">О бренде</p><h1>Больше, чем украшения</h1><p>Украшения, вдохновлённые природой.</p></div>
    </section>
    <section className="section story-section">
      <img src={imageUrl('home-hero-mobile')} alt="Украшение на модели"/>
      <div><p className="eyebrow">Наша история</p><h2>Вдохновлено природой</h2><p>Asta Queen — авторские украшения с настоящими цветами и растениями. В каждом изделии мы сохраняем природные формы и оттенки.</p></div>
    </section>
    <section className="section story-section reverse">
      <img src={imageUrl('flower-main')} alt="Украшения ручной работы"/>
      <div><p className="eyebrow">Мастерство</p><h2>Ручная работа</h2><p>Цветы бережно размещаются в прозрачной смоле. Каждое украшение получается уникальным.</p><Link className="button filled" to="/catalog">Смотреть коллекцию <Icon name="arrow" size={16}/></Link></div>
    </section>
  </main>
}

function Care() {
  return <main className="section editorial">
    <p className="eyebrow">Гид по уходу</p><h1>Чтобы красота оставалась надолго</h1>
    <img className="editorial-image" src={imageUrl('brand')} alt="Украшение с цветами"/>
    <h2>Бережный уход</h2>
    <ul><li>Снимайте украшения перед душем и занятиями спортом.</li><li>Избегайте контакта с парфюмом и бытовой химией.</li><li>Протирайте мягкой сухой тканью.</li></ul>
    <h2>Правильное хранение</h2><p>Храните каждое украшение отдельно, в сухом месте вдали от прямых солнечных лучей.</p>
    <Link className="text-link" to="/catalog">Вернуться к коллекции <Icon name="arrow" size={16}/></Link>
  </main>
}

function Favorites(props) {
  const items = products.filter((p) => props.favorites.includes(p.id))
  return <main className="section favorites-page"><p className="eyebrow">Коллекция</p><h1>Избранное</h1>
    {items.length ? <ProductGrid items={items} {...props}/> : <div className="empty"><p>Вы пока не добавили украшения в избранное.</p><Link className="button" to="/catalog">Смотреть коллекцию</Link></div>}
  </main>
}

function NotFound() {
  return <main className="section empty"><h1>Страница не найдена</h1><Link className="button" to="/">На главную</Link></main>
}

const AppRouter = import.meta.env.PROD ? HashRouter : BrowserRouter

function App() {
  const [catalogReady, setCatalogReady] = useState(!cloudMode)
  const [catalogError, setCatalogError] = useState('')
  const [, refreshCatalogView] = useState(0)
  useEffect(() => {
    if (!cloudMode) return
    let active = true
    let loading = false
    const refresh = async () => {
      if (loading) return
      loading = true
      try {
        await loadCatalog()
        if (active) {
          setCatalogError('')
          setCatalogReady(true)
          refreshCatalogView(value => value + 1)
        }
      } catch (error) {
        if (active) setCatalogError(error.message)
      } finally {
        loading = false
      }
    }
    refresh()
    const timer = window.setInterval(refresh, 60000)
    window.addEventListener('focus', refresh)
    return () => {
      active = false
      window.clearInterval(timer)
      window.removeEventListener('focus', refresh)
    }
  }, [])
  const [favorites, setFavorites] = useState(() => {
    try { const saved = JSON.parse(localStorage.getItem('asta-queen-favorites') || '[]'); return Array.isArray(saved) ? saved : [] } catch { return [] }
  })
  useEffect(() => { localStorage.setItem('asta-queen-favorites', JSON.stringify(favorites)) }, [favorites])
  const toggleFavorite = (id) => setFavorites((current) => current.includes(id) ? current.filter((value) => value !== id) : [...current, id])
  const props = { favorites, toggleFavorite }
  if (!catalogReady) return <main className="section"><p>{catalogError || 'Загрузка каталога…'}</p></main>
  return <AppRouter><ScrollToTop/><Header favorites={favorites}/>
    <Routes>
      <Route path="/" element={<Home {...props}/>}/>
      <Route path="/catalog" element={<Catalog {...props}/>}/>
      <Route path="/product/:id" element={<ProductRoute {...props}/>}/>
      <Route path="/about" element={<About/>}/>
      <Route path="/care" element={<Care/>}/>
      <Route path="/favorites" element={<Favorites {...props}/>}/>
      <Route path="*" element={<NotFound/>}/>
    </Routes>
    <Footer/>
  </AppRouter>
}

export default App



