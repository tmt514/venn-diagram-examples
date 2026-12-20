(() => {
  'use strict'
  const get = id => document.getElementById(id)
  const { jokes, sets, positions, radii, ratingBit, artwork } = JSON.parse(get('catalog').textContent)
  const image = name => artwork?.[name] ?? 'art/' + name + '.svg'
  const byId = new Map(jokes.map((joke, index) => [joke.id, { ...joke, index }]))
  const ratings = new Map(jokes.map(joke => [joke.id, Boolean(joke.mask & ratingBit)]))
  const shortId = id => /^[A-X]$/.test(id) ? id : String(byId.get(id).index + 1)
  let current

  function svg(parent, tag, attrs, text) {
    const node = document.createElementNS('http://www.w3.org/2000/svg', tag)
    for (const [key, value] of Object.entries(attrs)) node.setAttribute(key, value)
    if (text) node.textContent = text
    parent.append(node)
    return node
  }

  const flowers = sets.map(([name, id, cx, cy, angle, tx, ty, color, fill]) => {
    const shape = { cx, cy, ...radii, transform: 'rotate(' + angle + ' ' + cx + ' ' + cy + ')' }
    const area = svg(get('areas'), 'ellipse', { ...shape, fill })
    const border = svg(get('outlines'), 'ellipse', { ...shape, fill: 'none', stroke: color })
    const label = svg(get('names'), 'g', {})
    svg(label, 'image', { x: tx - 92, y: ty - 86, width: 184, height: 112, href: image(id) })
    svg(label, 'text', { x: tx, y: ty + 75, class: id }, name)
    return { name, area, border, label, fill }
  })

  function reading(joke) {
    return (joke.mask & ~ratingBit) | (ratings.get(joke.id) ? ratingBit : 0)
  }

  function renderSets() {
    const mask = reading(current)
    const names = []
    const equation = get('equation')
    equation.replaceChildren()
    flowers.forEach(({ name, area, border, label, fill }, i) => {
      const active = Boolean(mask & (1 << i))
      area.setAttribute('fill-opacity', active ? '.34' : '.097')
      border.setAttribute('stroke-opacity', active ? '1' : '.56')
      border.setAttribute('stroke-dasharray', active ? 'none' : '5 5')
      border.setAttribute('stroke-width', active ? '2.7' : '1.55')
      label.style.opacity = active ? '1' : '.76'
      if (!active) return
      if (names.length) {
        const and = document.createElement('i')
        and.textContent = '∩'
        equation.append(and)
      }
      const part = document.createElement('span')
      part.textContent = name
      part.style.setProperty('--wash', fill + '95')
      equation.append(part)
      names.push(name)
    })
    if (!names.length) equation.textContent = '目前不屬於這五類'
    const [x, y, scale = .94] = positions[mask]
    get('point').style.transform = 'translate(' + x + 'px,' + y + 'px) scale(' + scale + ')'
    const pin = get('pin')
    pin.textContent = shortId(current.id)
    pin.style.fontSize = Math.min(30, 55 / pin.textContent.length) + 'px'
    get('venn').setAttribute('aria-label', current.title + '，' + (names.join('、') || equation.textContent))
    get('bad').checked = ratings.get(current.id)
  }

  function credit(parent, joke) {
    parent.textContent = joke.author || ''
    for (const { label, url } of joke.sources || []) {
      if (parent.hasChildNodes()) parent.append(' · ')
      const link = document.createElement('a')
      link.target = '_blank'
      link.rel = 'noreferrer'
      link.href = url
      link.textContent = label
      parent.append(link)
    }
  }

  // Page through six choices at a time. The URL always uses the stable file ID.
  const pageSize = 6
  const pageCount = Math.ceil(jokes.length / pageSize)
  const tabs = document.querySelector('.tabs')
  let page = -1

  function turnPage(step) {
    const next = (page + step + pageCount) % pageCount
    select(jokes[next * pageSize].id)
  }

  get('prev').addEventListener('click', () => turnPage(-1))
  get('next').addEventListener('click', () => turnPage(1))

  function updateTabs() {
    const selectedPage = Math.floor(current.index / pageSize)
    if (page !== selectedPage) {
      page = selectedPage
      const start = page * pageSize
      tabs.replaceChildren()
      for (const joke of jokes.slice(start, start + pageSize)) {
        const button = document.createElement('button')
        button.type = 'button'
        button.dataset.id = joke.id
        button.textContent = shortId(joke.id)
        button.title = joke.title
        button.setAttribute('aria-label', shortId(joke.id) + ' ' + joke.title)
        button.addEventListener('click', () => select(joke.id))
        tabs.append(button)
      }
    }
    for (const button of tabs.children) {
      button.setAttribute('aria-pressed', String(button.dataset.id === current.id))
    }
  }

  function render(id) {
    current = byId.get(id)
    updateTabs()
    get('scene').src = image(current.art || 'mark')
    const { setup, punchline, highlight } = current
    const quote = get('quote')
    quote.classList.toggle('compact', Math.max(setup.length, punchline.length) > 12)
    quote.replaceChildren(setup, document.createElement('br'))
    if (highlight) {
      const mark = document.createElement('mark')
      mark.textContent = highlight
      const index = punchline.indexOf(highlight)
      quote.append(punchline.slice(0, index), mark, punchline.slice(index + highlight.length))
    } else {
      quote.append(punchline)
    }
    get('clue').textContent = current.explanation
    credit(get('source'), current)
    renderSets()
  }

  function locationState() {
    const match = /^#([\w-]+)-([01])$/.exec(location.hash)
    const key = match?.[1] || ''
    const id = /^[a-x]$/i.test(key) ? key.toUpperCase() : key
    if (byId.has(id)) {
      ratings.set(id, match[2] === '1')
      render(id)
    } else {
      ratings.set('B', false)
      render('B')
    }
  }

  function shareUrl() {
    const base = location.protocol === 'file:'
      ? 'https://tmt514.github.io/venn-diagram-examples/'
      : location.origin + location.pathname
    return base + '#' + current.id + '-' + Number(ratings.get(current.id))
  }

  function commit() {
    if (location.protocol !== 'file:') history.replaceState(null, '', shareUrl())
  }

  function select(id) {
    if (id !== current.id) {
      render(id)
      commit()
    }
  }

  get('random').addEventListener('click', () => {
    // Draw uniformly from the other entries without allocating a filtered list.
    const i = Math.floor(Math.random() * (jokes.length - 1))
    select(jokes[i >= current.index ? i + 1 : i].id)
  })
  get('bad').addEventListener('change', event => {
    ratings.set(current.id, event.target.checked)
    renderSets()
    commit()
  })
  addEventListener('hashchange', locationState)
  addEventListener('pageshow', () => { get('bad').checked = ratings.get(current.id) })
  locationState()

  get('count').textContent = jokes.length
  let filterMask = 0
  flowers.forEach(({ name, fill }, index) => {
    const button = document.createElement('button')
    button.type = 'button'
    button.textContent = name
    button.setAttribute('aria-pressed', 'false')
    button.style.setProperty('--wash', fill + 'a6')
    button.addEventListener('click', () => {
      filterMask ^= 1 << index
      button.setAttribute('aria-pressed', String(Boolean(filterMask & (1 << index))))
      renderChoices()
    })
    get('filters').append(button)
  })

  function resetChoices() {
    get('search').value = ''
    filterMask = 0
    for (const button of get('filters').children) button.setAttribute('aria-pressed', 'false')
    renderChoices()
  }

  get('reset').addEventListener('click', resetChoices)

  function renderChoices() {
    const query = get('search').value.trim().toLowerCase()
    const list = document.createDocumentFragment()
    for (const joke of jokes) {
      const mask = reading(joke)
      if ((mask & filterMask) !== filterMask) continue
      const tags = sets.filter((_, i) => mask & (1 << i)).map(([name]) => name).join(' · ')
      const text = [joke.title, joke.id, joke.setup, joke.punchline, joke.author, tags, joke.explanation,
        ...(joke.sources || []).map(source => source.label)].join(' ')
      if (!text.toLowerCase().includes(query)) continue
      const button = document.createElement('button')
      button.type = 'button'
      button.setAttribute('aria-pressed', String(joke.id === current.id))
      const name = document.createElement('strong')
      name.textContent = shortId(joke.id) + '　' + joke.title
      const detail = document.createElement('span')
      detail.textContent = tags || '目前不屬於這五類'
      button.append(name, detail)
      button.addEventListener('click', () => {
        get('library').close()
        select(joke.id)
      })
      list.append(button)
    }
    const count = list.childElementCount
    get('matches').textContent = filterMask ? '同時符合的笑話有 ' + count + ' 則' : '共 ' + count + ' 則，可複選分類找交集'
    get('reset').hidden = !filterMask && !query
    get('empty').hidden = count > 0
    get('choices').replaceChildren(list)
  }
  get('search').addEventListener('input', renderChoices)

  function renderCredits() {
    if (get('credits').hasChildNodes()) return
    for (const joke of jokes) {
      const row = document.createElement('li')
      const key = document.createElement('b')
      key.textContent = shortId(joke.id)
      const details = document.createElement('span')
      credit(details, joke)
      details.prepend(joke.title + ' · ')
      if (joke.auto) details.append(' · 自動分類')
      row.append(key, details)
      get('credits').append(row)
    }
  }

  for (const button of document.querySelectorAll('[data-dialog]')) {
    button.addEventListener('click', () => {
      const dialog = get(button.dataset.dialog)
      if (dialog.id === 'library') resetChoices()
      if (dialog.id === 'notes') renderCredits()
      dialog.showModal()
      dialog.scrollTop = 0
    })
  }
  for (const dialog of document.querySelectorAll('dialog')) {
    dialog.querySelector('.close').addEventListener('click', () => dialog.close())
    dialog.addEventListener('click', event => {
      if (event.target !== dialog) return
      const r = dialog.getBoundingClientRect()
      if (event.clientX < r.left || event.clientX > r.right || event.clientY < r.top || event.clientY > r.bottom) dialog.close()
    })
  }
  let clear
  async function copyLink() {
    const url = shareUrl()
    try {
      await navigator.clipboard.writeText(url)
      if (get('manual').open) get('manual').close()
      const toast = get('toast')
      toast.textContent = '已複製連結，包含這則笑話和你的判讀'
      toast.classList.add('show')
      window.clearTimeout(clear)
      clear = window.setTimeout(() => { toast.classList.remove('show'); toast.textContent = '' }, 2800)
    } catch {
      if (!get('manual').open) get('manual').showModal()
      const field = get('share-url')
      field.value = url
      field.focus()
      field.select()
    }
  }
  get('share-url').addEventListener('click', e => e.target.select())
  get('copy').addEventListener('click', copyLink)
  get('retry').addEventListener('click', copyLink)
})()
