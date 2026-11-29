import assert from 'node:assert/strict'
import { after, before, test } from 'node:test'
import { createServer } from 'vite'
import {
  getGroundedWebsiteAnswer,
  getModelWebsiteReference,
  isGeneralTravelAdviceQuestion,
  needsLiveTravelSearch,
} from './websiteAnswers.js'

let vite
let websiteInfo
let site

before(async () => {
  vite = await createServer({ server: { middlewareMode: true }, appType: 'custom' })
  const assistantModule = await vite.ssrLoadModule('/src/TravelAssistant.jsx')
  websiteInfo = assistantModule.websiteInfo
  site = JSON.parse(websiteInfo)
})

after(async () => {
  await vite?.close()
})

test('website reference includes every destination and package with duration-matched itineraries', () => {
  assert.equal(site.destinations.length, 28)
  assert.equal(site.availablePackages.length, 28)
  assert.ok(websiteInfo.length < 180_000)

  for (const pkg of site.availablePackages) {
    assert.equal(pkg.itinerary.length, Number.parseInt(pkg.duration, 10), pkg.name)
    assert.equal(site.destinations.some((destination) => destination.slug === pkg.slug), true, pkg.name)
    const answer = getGroundedWebsiteAnswer(`Tell me about the ${pkg.name} package`, site)
    assert.match(answer, new RegExp(pkg.name))
    assert.ok(answer.includes(pkg.price), `${pkg.name} price missing`)
    assert.ok(answer.includes(pkg.duration), `${pkg.name} duration missing`)
  }

  for (const destination of site.destinations) {
    const answer = getGroundedWebsiteAnswer(`What is the best time to visit ${destination.name}?`, site)
    assert.ok(answer, `${destination.name} destination details missing`)
    assert.ok(answer.includes(destination.bestTime), `${destination.name} best time missing`)
  }
})

test('model context includes only explicitly mentioned packages and destinations', () => {
  const generalContext = JSON.parse(getModelWebsiteReference(site, ['What else do you provide?']))
  assert.deepEqual(generalContext.availablePackages, [])
  assert.deepEqual(generalContext.destinations, [])
  assert.ok(JSON.stringify(generalContext).length < 10_000)

  const baliContext = JSON.parse(getModelWebsiteReference(site, ['Tell me more about Bali']))
  assert.deepEqual(baliContext.availablePackages.map((pkg) => pkg.slug), ['bali'])
  assert.deepEqual(baliContext.destinations.map((destination) => destination.slug), ['bali'])
})

test('Ujjain availability and package facts come from the catalog', () => {
  const answer = getGroundedWebsiteAnswer('Do you have a package for Ujjain?', site)
  assert.match(answer, /Feel the Divine/)
  assert.match(answer, /4 Days \/ 3 Nights/)
  assert.match(answer, /₹19,999/)
  assert.match(answer, /The Fern Residency Ujjain/)
})

test('spiritual package recommendations contain the listed pilgrimage packages', () => {
  const answer = getGroundedWebsiteAnswer('tell me some packages for god journey', site)
  for (const name of ['Amritsar', 'Kedarnath', 'Haridwar', 'Ujjain', 'Rishikesh']) {
    assert.match(answer, new RegExp(name))
  }
  for (const name of ['Bali', 'Manali', 'Thailand', 'Japan']) {
    assert.doesNotMatch(answer, new RegExp(name))
  }
})

test('package lists include the key comparison details', () => {
  const answer = getGroundedWebsiteAnswer('Give me a package list', site)
  for (const pkg of site.availablePackages) {
    assert.ok(answer.includes(pkg.name), `${pkg.name} is missing`)
    assert.ok(answer.includes(pkg.tagline), `${pkg.name} tagline is missing`)
    assert.ok(answer.includes(pkg.duration), `${pkg.name} duration is missing`)
    assert.ok(answer.includes(pkg.price), `${pkg.name} price is missing`)
    assert.ok(answer.includes(Number(pkg.rating).toFixed(1)), `${pkg.name} rating is missing`)
  }
})

test('top package recommendations use the highest listed package ratings', () => {
  const answer = getGroundedWebsiteAnswer('Show me the top packages', site)
  const topPackages = [...site.availablePackages]
    .sort((first, second) => Number(second.rating) - Number(first.rating))
    .slice(0, 5)

  assert.match(answer, /five highest-rated/)
  for (const pkg of topPackages) {
    assert.match(answer, new RegExp(pkg.name))
    assert.match(answer, new RegExp(Number(pkg.rating).toFixed(1)))
    assert.ok(answer.includes(pkg.overview), `${pkg.name} summary is missing`)
  }
  assert.equal((answer.match(/ \/ 5/g) || []).length, 5)
})

test('package-unspecified inclusion questions ask which package instead of using unrelated data', () => {
  const answer = getGroundedWebsiteAnswer('What is included in the package?', site)
  assert.match(answer, /need the destination or package name/)
  assert.doesNotMatch(answer, /Bali|Ujjain package inclusions/)
})

test('package-detail questions return matching inclusions, exclusions, hotels, and itinerary', () => {
  const bali = site.availablePackages.find((pkg) => pkg.slug === 'bali')
  const baliMeals = getGroundedWebsiteAnswer('What meals are included in Bali?', site)
  assert.match(baliMeals, /Meals for Bali/)
  for (const inclusion of bali.inclusions.filter((item) => /\b(meal|breakfast|lunch|dinner|food|dining)\b/i.test(item))) {
    assert.ok(baliMeals.includes(inclusion))
  }
  assert.doesNotMatch(baliMeals, /daily breakfast, a welcome dinner/i)

  const ujjain = site.availablePackages.find((pkg) => pkg.slug === 'ujjain')
  const inclusionsAnswer = getGroundedWebsiteAnswer('What is included in the Ujjain package?', site)
  assert.match(inclusionsAnswer, /Ujjain package inclusions/)
  for (const inclusion of ujjain.inclusions) assert.ok(inclusionsAnswer.includes(inclusion))
  assert.doesNotMatch(inclusionsAnswer, /Bali package inclusions/)
  assert.match(getGroundedWebsiteAnswer('Are flights included in Ujjain?', site), /airfare/)
  assert.match(getGroundedWebsiteAnswer('Which hotel is in Ujjain?', site), /The Fern Residency Ujjain/)
  assert.match(getGroundedWebsiteAnswer('Show me the Ujjain itinerary', site), /Day 4: Departure/)
  assert.match(getGroundedWebsiteAnswer('Is travel insurance included in Ujjain?', site), /not automatically included/)
  assert.match(getGroundedWebsiteAnswer('What is the meal plan in Ujjain?', site), /Breakfast & Dinner/)
  assert.match(getGroundedWebsiteAnswer('How many nights is Ujjain?', site), /4 Days \/ 3 Nights/)
  assert.match(getGroundedWebsiteAnswer('What rating does Ujjain have?', site), /4\.7 \/ 5/)
  assert.match(getGroundedWebsiteAnswer('Can I change the travel dates for Ujjain?', site), /subject to availability/)
  assert.match(getGroundedWebsiteAnswer('Can I book extra excursions for Ujjain?', site), /local team/)
  assert.match(getGroundedWebsiteAnswer('Are airport transfers included in Ujjain?', site), /private transfers/)
})

test('multi-part package questions answer each requested detail from the same package', () => {
  const ujjain = site.availablePackages.find((pkg) => pkg.slug === 'ujjain')
  const answer = getGroundedWebsiteAnswer(
    'What is the Ujjain package price, which hotel is included, and what is the itinerary?',
    site
  )

  assert.ok(answer.includes(ujjain.price), 'package price is missing')
  assert.ok(answer.includes(ujjain.hotels[0].name), 'hotel is missing')
  assert.ok(answer.includes(ujjain.itinerary[0].title), 'itinerary is missing')
  assert.ok(answer.includes(ujjain.itinerary.at(-1).title), 'final itinerary day is missing')
  assert.equal((answer.match(/Day 1:/g) || []).length, 1, 'itinerary should not be duplicated')
  assert.doesNotMatch(answer, /Ujjain package inclusions/, 'hotel inclusion should not trigger unrelated details')
})

test('destination, payment, booking, policy, contact, and trip questions use website facts', () => {
  const bestTimeAnswer = getGroundedWebsiteAnswer('What is the best time to visit Ujjain?', site)
  assert.match(bestTimeAnswer, /October to March/)
  assert.match(bestTimeAnswer, /Suggested visit length/)
  assert.doesNotMatch(bestTimeAnswer, /Local food suggestions|Suggested stays|Travel tips/)
  assert.match(getGroundedWebsiteAnswer('What payment methods are available?', site), /UPI, credit\/debit card, net banking, and wallet/)
  assert.match(getGroundedWebsiteAnswer('What is the booking process?', site), /Confirm Booking/)
  assert.match(getGroundedWebsiteAnswer('What is the cancellation policy?', site), /24 hours/)
  assert.match(getGroundedWebsiteAnswer('What is the support phone number?', site), /\+91 1254639873/)
  assert.match(getGroundedWebsiteAnswer('How can I contact support by email?', site), /support@travelgenie.com/)
  assert.match(getGroundedWebsiteAnswer('What is your address?', site), /123 Travel Street/)
  assert.match(getGroundedWebsiteAnswer('Can I remove my booking?', site), /does not cancel a trip/)
  assert.match(getGroundedWebsiteAnswer('Give me a package list', site), /Ujjain/)
  assert.match(getGroundedWebsiteAnswer('What can I do in Ujjain?', site), /Mahakaleshwar Temple/)
})

test('short follow-up questions keep their package context', () => {
  const answer = getGroundedWebsiteAnswer('And the price?', site, ['Tell me about Ujjain'])
  assert.match(answer, /Ujjain/)
  assert.match(answer, /₹19,999/)
})

test('common greetings get a friendly response without a model request', () => {
  for (const greeting of ['hi', 'hello', 'hey', 'good morning', 'helllooo', 'hiiii', 'heyyyy']) {
    assert.match(getGroundedWebsiteAnswer(greeting, site), /I can help you explore Travelgenie packages/)
  }

  for (const acknowledgement of ['ok', 'okay', 'thanks', 'thank you', 'great']) {
    assert.match(getGroundedWebsiteAnswer(acknowledgement, site), /You’re welcome/)
  }
})

test('general travel-advice questions are routed to the AI instead of canned catalog answers', () => {
  for (const question of [
    'What things should I pack for my Ujjain trip?',
    'What documents should I take with me for a Ujjain trip?',
    'Is it safe to travel around Jaipur alone?',
    'How do I get around Tokyo using public transport?',
    'How can I travel safely to Ujjain?',
    'What local customs should I know before visiting Kyoto?',
    'What currency should I carry in Thailand?',
    'How can I avoid jet lag on a long flight?',
    'What medicines should I bring on vacation?',
  ]) {
    assert.equal(isGeneralTravelAdviceQuestion(question), true, question)
    assert.equal(getGroundedWebsiteAnswer(question, site), null, question)
  }

  assert.equal(isGeneralTravelAdviceQuestion('What is included in the Ujjain package?'), false)
  assert.equal(getGroundedWebsiteAnswer('Is Mahakaleshwar Temple open today?', site), null)
  assert.equal(getGroundedWebsiteAnswer('What is the weather in Ujjain today?', site), null)
  assert.equal(getGroundedWebsiteAnswer('What travel tips should I know for Ujjain?', site), null)
})

test('changing travel facts are marked for live search', () => {
  for (const question of [
    'What is the weather in Ujjain today?',
    'What are the visa rules for Japan currently?',
    'Is the Mahakaleshwar Temple open now?',
    'What is the latest train schedule to Ujjain?',
    'Are there any current safety advisories for Nepal?',
    'Is Ujjain safe for a solo traveler?',
    'What is the exchange rate today?',
  ]) {
    assert.equal(needsLiveTravelSearch(question), true, question)
  }

  assert.equal(needsLiveTravelSearch('What should I pack for my trip?'), false)
})

test('unknown booking status is not presented as known website information', () => {
  assert.equal(getGroundedWebsiteAnswer('Has my payment been charged?', site), null)
  assert.equal(getGroundedWebsiteAnswer('Is a room available on my dates?', site), null)
})
