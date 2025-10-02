const express = require('express')
const bodyParser = require('body-parser')
const dns = require('dns')
const { URL } = require('url')

const app = express()
const port = 3000

app.use(bodyParser.urlencoded({ extended: false }))
app.use('/public', express.static(process.cwd() + '/public'))

let urlDatabase = {}   // store mappings: { short_url: original_url }
let idCounter = 1      // auto-increment short_url numbers

app.get('/', (req, res) => {
  res.sendFile(process.cwd() + '/public/index.html')
})

app.post('/api/shorturl', (req, res) => {
  const submitted = req.body.url
  if (!submitted) return res.json({ error: 'invalid url' })

  let hostname
  try {
    const parsed = new URL(submitted)
    hostname = parsed.hostname
  } catch (e) {
    return res.json({ error: 'invalid url' })
  }

  dns.lookup(hostname, (err) => {
    if (err) return res.json({ error: 'invalid url' })

    // Check if URL already exists in our database
    const existing = Object.entries(urlDatabase).find(([key, value]) => value === submitted)
    if (existing) {
      return res.json({ original_url: submitted, short_url: Number(existing[0]) })
    }

    // Add new entry
    const short = idCounter++
    urlDatabase[short] = submitted
    return res.json({ original_url: submitted, short_url: short })
  })
})

app.get('/api/shorturl/:short', (req, res) => {
  const short = req.params.short
  const original = urlDatabase[short]
  if (!original) {
    return res.json({ error: 'No short URL found for given input' })
  }
  res.redirect(original)
})

app.listen(port, () => {
  console.log('Server running on http://localhost:' + port)
})
