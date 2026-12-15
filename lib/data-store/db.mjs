// 550: база данных: таблицы и произвольный SQL — обработчики прежнего `server.js` слоя данных ДОСЛОВНО (вырезка строк, см. scratchpad gen-store.cjs);
// заменены только сантехника: uuid → randomUUID, multer → uploadSingle, pipe(res) → res.sendStream.
import Database from 'better-sqlite3'
import { existsSync, mkdirSync, statSync, unlinkSync } from 'node:fs'
import { timingSafeEqual } from 'node:crypto'
import { dirname, resolve } from 'node:path'
import { APP_DB } from './context.mjs'
import { isElementId } from './element-key.mjs'

export function openAppDb() {
  const appDb = new Database(APP_DB)
  appDb.pragma('journal_mode = WAL')
  appDb.pragma('foreign_keys = ON')
  
  // 🪦 ЗДЕСЬ ПЛАТФОРМА СОЗДАВАЛА ТАБЛИЦУ `products` — УДАЛЕНО 2026-08-18.
  //
  // 🔒 ЧТО ЭТО СЛОМАЛО. Форма таблицы была здешней и старой: без `description`, без
  // `i18n`, без размеров картинки. Гостевое приложение объявляет свою — полную, — но
  // объявляет через `CREATE TABLE IF NOT EXISTS`, а к тому времени таблица уже
  // существовала, и объявление молча не делало ничего. Пока приложение писало в
  // собственный файл, расхождение спало. Как только оно пошло в слой данных
  // (`4c21090`, 2026-08-17), КАЖДЫЙ запрос каталога стал получать
  // `no such column: description`, и развёртывание нового сервера не завершилось.
  //
  // 🔒 ПОЧЕМУ УДАЛЕНО, А НЕ ДОПОЛНЕНО КОЛОНКАМИ. Дописать сюда `description` значило
  // бы завести ВТОРОГО хозяина формы таблицы: два места, где живёт правда о товарах,
  // расходятся молча и по определению. Правило продукта давнее: новые таблицы
  // объявляет гостевое приложение в `SCHEMA` (`lib/db/index.ts`), а слой данных их
  // исполняет и хранит. Товары — таблица гостя, платформа их не читает и не пишет:
  // после удаления этого куска кода слово `products` в службе не встречается вовсе.
  //
  // Что при этом ничего не ломает: таблица рождается при подготовке схемы, которую
  // приложение выполняет на старте и на сборке; на уже живущих серверах она никуда
  // не девается, а недостающие колонки доедут лестницей `LATE_COLUMNS`.
  
  return appDb
}

// ── 654-1: СВОЯ БАЗА У КАЖДОГО ЭЛЕМЕНТА ─────────────────────────────────────────────
//
// Слово владельца 2026-11-05: «объектное хранилище должно быть обновлено не только для использования глубинной памятью но и для
// использования просто внутри элемента»; его выбор в окне: «В обоих типах».
//
// 🔒 ФАЙЛ, А НЕ ПРИСТАВКА К ИМЕНАМ ТАБЛИЦ. Элемент присылает произвольный SQL (`/db/migrate`), и разобрать его так, чтобы он
// никогда не коснулся чужой таблицы, нельзя надёжно; отдельный файл SQLite закрывает это без разбора: запрос элемента физически
// исполняется на его файле. Два элемента со своей таблицей `products` (так её называет шаблон) больше не делят одну.
// Выйти из файла SQLite умеет ровно четырьмя словами — `ATTACH`, `DETACH`, `VACUUM INTO`, `load_extension` — их SQL элемента не
// проходит.
//
// 🔒 ПАПКА — РЯДОМ С БАЗОЙ УЗЛА (`data/elements/<id>.db`), путь от папки элемента, никогда от `cwd` (тот же класс, что 260-1).
// Ключ узла работает на базе узла, как прежде; с `?space=<id>` — на базе этого элемента: главный агент видит всё. Такой вызов
// базу не создаёт — её создаёт только первый вызов самого элемента.
const ELEMENTS_DIR = resolve(dirname(APP_DB), 'elements')

function elementDbs() {
  globalThis.__fracteraElementDbs ??= new Map()
  return globalThis.__fracteraElementDbs
}

/** База элемента: открыта один раз на процесс; `create: false` — только если файл уже есть (иначе null). */
export function openElementDb(id, { create }) {
  if (!isElementId(id)) return null
  const open = elementDbs()
  if (open.has(id)) return open.get(id)
  const file = resolve(ELEMENTS_DIR, `${id}.db`)
  if (!create && !existsSync(file)) return null
  mkdirSync(ELEMENTS_DIR, { recursive: true })
  const db = new Database(file)
  db.pragma('journal_mode = WAL')
  db.pragma('foreign_keys = ON')
  open.set(id, db)
  return db
}

/** Чья база у этого вызова: элемента — его собственная; узла — узла или, с `?space=<id>`, существующая база элемента. */
function dbOf(appDb, req, res) {
  if (req.element) return openElementDb(req.element, { create: true })
  const space = req.query?.space
  if (space === undefined || space === '') return appDb
  const db = openElementDb(String(space), { create: false })
  if (!db) res.status(404).json({ error: 'no-such-space', space: String(space), reason: 'this element has no database yet' })
  return db
}

// Четыре способа SQLite выйти за пределы своего файла. Строки и комментарии вырезаются до проверки: слово «attach» в тексте
// значения не отказ, а данные (значения и так идут параметрами).
const LEAVES_FILE = /\b(attach|detach|load_extension)\b|\bvacuum\b[\s\S]*\binto\b/i

function leavesOwnFile(sql) {
  const bare = sql
    .replace(/'(?:[^']|'')*'/g, "''")
    .replace(/--[^\n]*/g, ' ')
    .replace(/\/\*[\s\S]*?\*\//g, ' ')
  return LEAVES_FILE.test(bare)
}

export function registerDb(app, appDb) {
  // ── GET /db/tables ────────────────────────────────────────────────────────────
  
  app.get('/db/tables', (req, res) => {
    const db = dbOf(appDb, req, res)
    if (!db) return
    const rows = db
      .prepare("SELECT name FROM sqlite_master WHERE type='table' AND name NOT LIKE 'sqlite_%' ORDER BY name")
      .all()
    res.json({ tables: rows.map(r => r.name) })
  })
  
  // ── GET /db/tables/:table ─────────────────────────────────────────────────────
  
  // 🔒 СЕКРЕТНЫЕ КОЛОНКИ НЕ ПОКИДАЮТ БАЗУ (2026-08-21, найдено живой проверкой).
  //
  // `/db/tables/users?limit=1` отдавал строку ЦЕЛИКОМ, включая `password` — bcrypt-хеш
  // учётной записи. Дверь защищена секретом `DATA_SECRET`, и в этом смысле «утечки»
  // не было; но секрет знает всё приложение и всякий, кто получил его выгрузкой
  // окружения, а хеш пароля не нужен приложению НИКОГДА — ни показать, ни сверить
  // (сверяет служба авторизации, у неё свой путь к базе).
  //
  // Хеш, покинувший базу, дальше живёт в журналах, в ответах, в снимках экрана и в
  // контексте агента — то есть в местах, откуда его уже не изъять. Поэтому дверь
  // вырезает такие колонки на выходе, а не полагается на дисциплину вызывающего.
  //
  // Список ведётся по ИМЕНИ колонки, а не по имени таблицы: завтра `password_reset_token`
  // появится в другой таблице, и правило обязано сработать там само.
  const SECRET_COLUMNS = new Set([
    'password',
    'password_hash',
    'session_token',
    'refresh_token',
    'access_token',
    'id_token',
    'verification_token',
    'totp_secret',
  ])
  
  app.get('/db/tables/:table', (req, res) => {
    const db = dbOf(appDb, req, res)
    if (!db) return
    const { table } = req.params
    const validTables = new Set(
      db.prepare("SELECT name FROM sqlite_master WHERE type='table' AND name NOT LIKE 'sqlite_%'").all().map(r => r.name)
    )
    if (!validTables.has(table)) return res.status(404).json({ error: 'Table not found' })
  
    const search = req.query.search ?? ''
    const limit  = Math.min(parseInt(req.query.limit ?? '500'), 1000)
    const offset = parseInt(req.query.offset ?? '0')
  
    const allColumns = db.prepare(`PRAGMA table_info("${table}")`).all().map(c => c.name)
    // Колонки-секреты не попадают ни в выборку, ни в перечень: вызывающий не должен
    // даже узнать их имена — по имени угадывается способ атаки.
    const columns = allColumns.filter(c => !SECRET_COLUMNS.has(c))
    const select = columns.length ? columns.map(c => `"${c}"`).join(', ') : '*'
  
    let rows
    if (search.trim()) {
      // Поиск идёт по тем же видимым колонкам: искать ПО хешу пароля бессмысленно,
      // а возможность подобрать его посимвольным LIKE — нет.
      const textCols   = columns.filter(c => c !== 'id')
      const conditions = textCols.length ? textCols.map(c => `"${c}" LIKE ?`).join(' OR ') : null
      rows = conditions
        ? db.prepare(`SELECT ${select} FROM "${table}" WHERE ${conditions} LIMIT ? OFFSET ?`).all(...textCols.map(() => `%${search}%`), limit, offset)
        : db.prepare(`SELECT ${select} FROM "${table}" LIMIT ? OFFSET ?`).all(limit, offset)
    } else {
      rows = db.prepare(`SELECT ${select} FROM "${table}" LIMIT ? OFFSET ?`).all(limit, offset)
    }
  
    const total = db.prepare(`SELECT COUNT(*) as n FROM "${table}"`).get().n
    res.json({ columns, rows, total })
  })
  
  // ── POST /db/tables/:table — insert row ──────────────────────────────────────
  
  app.post('/db/tables/:table', (req, res) => {
    const db = dbOf(appDb, req, res)
    if (!db) return
    const { table } = req.params
    const validTables = new Set(
      db.prepare("SELECT name FROM sqlite_master WHERE type='table' AND name NOT LIKE 'sqlite_%'").all().map(r => r.name)
    )
    if (!validTables.has(table)) return res.status(404).json({ error: 'Table not found' })
  
    const body = req.body
    if (!body || typeof body !== 'object' || Object.keys(body).length === 0)
      return res.status(400).json({ error: 'Body must be a non-empty object' })
  
    const validCols = new Set(db.prepare(`PRAGMA table_info("${table}")`).all().map(c => c.name))
    const cols = Object.keys(body).filter(k => validCols.has(k))
    if (cols.length === 0) return res.status(400).json({ error: 'No valid columns provided' })
  
    db.prepare(
      `INSERT INTO "${table}" (${cols.map(c => `"${c}"`).join(', ')}) VALUES (${cols.map(() => '?').join(', ')})`
    ).run(...cols.map(c => body[c]))
    res.json({ ok: true })
  })
  
  // ── PATCH /db/tables/:table/rows/:id — правка одной строки ───────────────────
  //
  // 🔒 ЗАЧЕМ ОН ПОНАДОБИЛСЯ (2026-08-13). Слой данных умел СОЗДАВАТЬ строку и
  // УРОНИТЬ таблицу целиком, а изменить одну строку — нет. Пробел вскрылся на
  // простой задаче: привязать посевные товары к картинкам, уже лежащим в
  // хранилище. Хранилище правильное, строка товара правильная, а соединить их
  // нечем — оставалось либо пересоздавать товары, теряя всё, что владелец о них
  // написал, либо лезть в базу мимо службы.
  //
  // Правила ровно те же, что у вставки рядом, и это не совпадение: разойдись они —
  // и через месяц одна дверь пускала бы туда, куда другая не пускает. Таблица
  // сверяется со списком существующих, колонки — с настоящей схемой таблицы, всё
  // прочее из тела молча отбрасывается.
  //
  // `id` — единственный поддерживаемый ключ. Правка по произвольному условию — это
  // уже язык запросов через HTTP, и её здесь не будет: одна опечатка в условии
  // меняет всю таблицу, а не строку.
  app.patch('/db/tables/:table/rows/:id', (req, res) => {
    const db = dbOf(appDb, req, res)
    if (!db) return
    const { table, id } = req.params
    const validTables = new Set(
      db.prepare("SELECT name FROM sqlite_master WHERE type='table' AND name NOT LIKE 'sqlite_%'").all().map(r => r.name)
    )
    if (!validTables.has(table)) return res.status(404).json({ error: 'Table not found' })
  
    const body = req.body
    if (!body || typeof body !== 'object' || Object.keys(body).length === 0)
      return res.status(400).json({ error: 'Body must be a non-empty object' })
  
    const validCols = new Set(db.prepare(`PRAGMA table_info("${table}")`).all().map(c => c.name))
    // `id` не правим даже по просьбе: смена ключа — это другая строка, а не
    // изменение этой, и все ссылки на неё осиротели бы молча.
    const cols = Object.keys(body).filter(k => validCols.has(k) && k !== 'id')
    if (cols.length === 0) return res.status(400).json({ error: 'No valid columns provided' })
    if (!validCols.has('id')) return res.status(400).json({ error: 'Table has no id column' })
  
    const info = db.prepare(
      `UPDATE "${table}" SET ${cols.map(c => `"${c}" = ?`).join(', ')} WHERE "id" = ?`
    ).run(...cols.map(c => body[c]), id)
  
    if (info.changes === 0) return res.status(404).json({ error: 'Row not found' })
    res.json({ ok: true, changed: info.changes })
  })
  
  // ── DELETE /db/tables/:table — drop table ────────────────────────────────────
  
  app.delete('/db/tables/:table', (req, res) => {
    const db = dbOf(appDb, req, res)
    if (!db) return
    const { table } = req.params
    const validTables = new Set(
      db.prepare("SELECT name FROM sqlite_master WHERE type='table' AND name NOT LIKE 'sqlite_%'").all().map(r => r.name)
    )
    if (!validTables.has(table)) return res.status(404).json({ error: 'Table not found' })
  
    db.prepare(`DROP TABLE "${table}"`).run()
    res.json({ ok: true })
  })
  
  // ── POST /db/migrate — execute arbitrary SQL ──────────────────────────────────
  
  app.post('/db/migrate', (req, res) => {
    const { sql, params = [] } = req.body
    if (!sql || typeof sql !== 'string' || !sql.trim())
      return res.status(400).json({ error: 'sql field is required' })
    // 654-1: SQL элемента не выходит из его файла.
    if (req.element && leavesOwnFile(sql)) {
      return res.status(400).json({
        error: 'outside-own-database',
        reason: 'ATTACH, DETACH, VACUUM INTO and load_extension reach outside the element\'s own database; pass values as params',
      })
    }
    const db = dbOf(appDb, req, res)
    if (!db) return
  
    try {
      const upper = sql.trim().toUpperCase()
      const isDDL = upper.startsWith('CREATE') || upper.startsWith('ALTER') ||
                    upper.startsWith('DROP')   || upper.startsWith('PRAGMA')
      if (isDDL) {
        db.exec(sql)
        return res.json({ ok: true })
      }
      const stmt = db.prepare(sql)
      if (upper.startsWith('SELECT')) {
        const rows = params.length ? stmt.all(...params) : stmt.all()
        return res.json({ ok: true, rows })
      }
      const result = params.length ? stmt.run(...params) : stmt.run()
      res.json({ ok: true, changes: result.changes, lastInsertRowid: result.lastInsertRowid })
    } catch (e) {
      res.status(500).json({ error: String(e) })
    }
  })

  // ── 654-1: GET /db/whoami — что открывает предъявленный ключ ─────────────────
  app.get('/db/whoami', (req, res) => {
    if (req.element) return res.json({ scope: 'element', id: req.element, database: `data/elements/${req.element}.db` })
    res.json({ scope: 'node', via: req.authVia })
  })

  // ── 654-1: POST /db/claim — таблицы узла КОПИЮТСЯ в базу элемента ─────────────
  //
  // Для узла, где кастомный элемент до 654 писал таблицы в общую базу: после обновления он работает на своём файле и своих
  // прежних таблиц там не видит. Какие таблицы его — знает архитектор, не код: дверь ничего не угадывает и ничего не зовёт сама.
  // 🔒 КОПИЯ, А НЕ ПЕРЕНОС: таблица узла остаётся, пока архитектор не удалит её сам (`DELETE /db/tables/:t`). Таблица, которая в
  // базе элемента уже есть, не перезаписывается — 409.
  app.post('/db/claim', (req, res) => {
    if (req.element) return res.status(403).json({ error: 'node-only', reason: 'tables move into an element by the node key only' })
    const { element, tables } = req.body ?? {}
    if (!isElementId(element)) return res.status(400).json({ error: 'element must be an element id' })
    if (!Array.isArray(tables) || tables.length === 0 || !tables.every(t => typeof t === 'string' && t)) {
      return res.status(400).json({ error: 'tables must be a non-empty list of table names' })
    }
    const ofNode = new Set(
      appDb.prepare("SELECT name FROM sqlite_master WHERE type='table' AND name NOT LIKE 'sqlite_%'").all().map(r => r.name)
    )
    const missing = tables.filter(t => !ofNode.has(t))
    if (missing.length) return res.status(404).json({ error: 'Table not found', tables: missing })
    const el = openElementDb(element, { create: true })
    const ofElement = new Set(
      el.prepare("SELECT name FROM sqlite_master WHERE type='table' AND name NOT LIKE 'sqlite_%'").all().map(r => r.name)
    )
    const taken = tables.filter(t => ofElement.has(t))
    if (taken.length) return res.status(409).json({ error: 'already-in-element', tables: taken })

    const copied = []
    // Строки идут одной операцией SQLite: база элемента подключается к соединению узла на время копии и сразу отключается.
    appDb.prepare('ATTACH DATABASE ? AS claim').run(resolve(ELEMENTS_DIR, `${element}.db`))
    try {
      for (const t of tables) {
        const create = appDb.prepare("SELECT sql FROM sqlite_master WHERE type='table' AND name = ?").get(t)?.sql
        const indexes = appDb.prepare("SELECT sql FROM sqlite_master WHERE type='index' AND tbl_name = ? AND sql IS NOT NULL").all(t)
        el.exec(create)
        for (const i of indexes) el.exec(i.sql)
        const info = appDb.prepare(`INSERT INTO claim."${t}" SELECT * FROM main."${t}"`).run()
        copied.push({ table: t, rows: info.changes })
      }
    } finally {
      appDb.exec('DETACH DATABASE claim')
    }
    res.json({ ok: true, element, copied })
  })
  // ── 978: GET / DELETE /db/elements/:id — the element's place in this store, for the core's deletion ─────────────
  //
  // Roma, 2026-12-15: «Почини удаление, чтобы чистило хранилища» — after «Рома 2» (dqtfc) was deleted its database stayed here.
  // 🔒 THE NODE KEY ONLY: the header `X-Data-Secret` itself is compared, not `req.authVia` — a session cookie with a privileged
  // role, the no-auth mode and an element key never pass (an element key is already refused by `elementMayUse`: 403).
  // 🔒 WHAT IS AN ELEMENT'S PLACE: its own file `data/elements/<id>.db` with `-wal` and `-shm`; `count` is the number of those
  // files. The node's `data.db` is never touched, and `node` (the node's own owner) is refused even if the id rule changes.
  // 🔒 AN OPEN HANDLE IS CLOSED FIRST: the process keeps one connection per element (`elementDbs`); deleting under it would leave
  // the connection writing into an unlinked file and recreating the `-wal`.
  const PLACE_ID = /^[a-z][a-z0-9]{4,23}$/
  const PLACE_FILES = (id) => ['', '-wal', '-shm'].map(sfx => resolve(ELEMENTS_DIR, `${id}.db${sfx}`))

  function nodeKeyOnly(req, res) {
    const secret = process.env.DATA_SECRET
    const given = req.headers['x-data-secret']
    const a = Buffer.from(typeof given === 'string' ? given : '')
    const b = Buffer.from(secret ?? '')
    if (req.element || !secret || a.length !== b.length || !timingSafeEqual(a, b)) {
      res.status(403).json({ error: 'node-key-only', reason: 'the place of an element is read and removed by the node data key (X-Data-Secret) only' })
      return false
    }
    return true
  }

  function placeOf(req, res) {
    if (!nodeKeyOnly(req, res)) return null
    const id = String(req.params.id ?? '')
    if (!PLACE_ID.test(id) || id === 'node') {
      res.status(400).json({ error: 'bad-element-id', reason: 'an element id matches ^[a-z][a-z0-9]{4,23}$ and is not the node' })
      return null
    }
    let count = 0
    let bytes = 0
    for (const f of PLACE_FILES(id)) {
      try { bytes += statSync(f).size; count += 1 } catch { /* no such file — nothing held */ }
    }
    return { id, count, bytes }
  }

  app.get('/db/elements/:id', (req, res) => {
    const place = placeOf(req, res)
    if (!place) return
    res.json({ ok: true, element: place.id, held: { count: place.count, bytes: place.bytes } })
  })

  app.delete('/db/elements/:id', (req, res) => {
    const place = placeOf(req, res)
    if (!place) return
    const open = elementDbs()
    const handle = open.get(place.id)
    if (handle) {
      open.delete(place.id)
      try { handle.close() } catch { /* already closed */ }
    }
    try {
      for (const f of PLACE_FILES(place.id)) { try { unlinkSync(f) } catch (e) { if (e.code !== 'ENOENT') throw e } }
    } catch (e) {
      return res.status(500).json({ error: 'remove-failed', element: place.id, reason: String(e) })
    }
    res.json({ ok: true, element: place.id, removed: { count: place.count, bytes: place.bytes } })
  })
}
