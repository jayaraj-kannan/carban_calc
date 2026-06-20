import fs from 'fs'
import readline from 'readline'
import path from 'path'

const csvFilePath = path.join(process.cwd(), 'public/Data.csv')
const outputFilePath = path.join(process.cwd(), 'public/global_emissions.json')

const targetYears = [1990, 1995, 2000, 2005, 2010, 2015, 2020, 2021, 2022]

// Simple CSV line parser that respects quotes
function parseCsvLine(line) {
  const result = []
  let current = ''
  let inQuotes = false
  for (let i = 0; i < line.length; i++) {
    const char = line[i]
    if (char === '"') {
      inQuotes = !inQuotes
    } else if (char === ',' && !inQuotes) {
      result.push(current.trim())
      current = ''
    } else {
      current += char
    }
  }
  result.push(current.trim())
  return result
}

async function preprocess() {
  const fileStream = fs.createReadStream(csvFilePath)
  const rl = readline.createInterface({
    input: fileStream,
    crlfDelay: Infinity
  })

  let headers = null
  const data = []

  // Column indexes
  let nameIdx = -1
  let yearIdx = -1
  let isoIdx = -1
  let co2Idx = -1
  let co2PerCapitaIdx = -1
  let popIdx = -1

  for await (const line of rl) {
    if (!headers) {
      headers = parseCsvLine(line)
      nameIdx = headers.indexOf('Name')
      yearIdx = headers.indexOf('year')
      isoIdx = headers.indexOf('iso_code')
      co2Idx = headers.indexOf('co2')
      co2PerCapitaIdx = headers.indexOf('co2_per_capita')
      popIdx = headers.indexOf('population')
      continue
    }

    const row = parseCsvLine(line)
    if (row.length < headers.length) continue

    const iso = row[isoIdx]
    const year = parseInt(row[yearIdx], 10)
    
    // Filter standard countries (3-letter ISO code) and target years
    if (iso && iso.length === 3 && targetYears.includes(year)) {
      const co2 = parseFloat(row[co2Idx]) || 0
      const co2PerCap = parseFloat(row[co2PerCapitaIdx]) || 0
      const population = parseInt(row[popIdx], 10) || 0

      // Only save if there's some emissions or population data
      if (co2 > 0 || population > 0) {
        data.push({
          country: row[nameIdx],
          year,
          iso,
          co2,
          co2_per_capita: co2PerCap,
          population
        })
      }
    }
  }

  // Save as JSON
  fs.writeFileSync(outputFilePath, JSON.stringify(data, null, 2))
  console.log(`Successfully preprocessed ${data.length} records and wrote to public/global_emissions.json`)
}

preprocess().catch(console.error)
