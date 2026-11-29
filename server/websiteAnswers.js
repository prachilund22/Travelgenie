function normalize(value) {
  return String(value || '')
    .normalize('NFD')
    .replace(/[\u0300-\u036f]/g, '')
    .toLowerCase()
    .replace(/[^a-z0-9]+/g, ' ')
    .trim()
}

function findMentionedItem(items, text) {
  return items.find((item) => {
    const name = normalize(item.name)
    const slug = normalize(item.slug)
    return (name && (` ${text} `).includes(` ${name} `)) ||
      (slug && (` ${text} `).includes(` ${slug} `))
  })
}

export function getModelWebsiteReference(websiteInfo, messages) {
  const text = normalize(messages.join(' '))
  const mentionedItems = (items) => items
    .filter((item) => {
      const name = normalize(item.name)
      const slug = normalize(item.slug)
      return (name && (` ${text} `).includes(` ${name} `)) ||
        (slug && (` ${text} `).includes(` ${slug} `))
    })
    .slice(0, 2)

  return JSON.stringify({
    brand: websiteInfo.brand,
    websitePages: websiteInfo.websitePages,
    contactDetails: websiteInfo.contactDetails,
    bookingProcess: websiteInfo.bookingProcess,
    bookingPrice: websiteInfo.bookingPrice,
    cancellationPolicy: websiteInfo.cancellationPolicy,
    bookingPolicies: websiteInfo.bookingPolicies,
    bookingAddOns: websiteInfo.bookingAddOns,
    packageFaqs: websiteInfo.packageFaqs,
    destinations: mentionedItems(websiteInfo.destinations).map((destination) => ({
      slug: destination.slug,
      name: destination.name,
      tagline: destination.tagline,
      overview: destination.overview,
      idealDays: destination.idealDays,
      bestTime: destination.bestTime,
      highlights: destination.highlights,
      attractions: destination.attractions,
      food: destination.food,
      stay: destination.stay,
      tips: destination.tips,
      additionalDescription: destination.additionalDescription,
    })),
    availablePackages: mentionedItems(websiteInfo.availablePackages).map((pkg) => ({
      slug: pkg.slug,
      name: pkg.name,
      tagline: pkg.tagline,
      duration: pkg.duration,
      price: pkg.price,
      overview: pkg.overview,
      rating: pkg.rating,
      packageType: pkg.packageType,
      travelers: pkg.travelers,
      meals: pkg.meals,
      transfers: pkg.transfers,
      itinerary: pkg.itinerary,
      inclusions: pkg.inclusions,
      exclusions: pkg.exclusions,
      hotels: pkg.hotels,
    })),
  })
}

function formatItinerary(pkg) {
  if (!pkg.itinerary?.length) return `The itinerary for ${pkg.name} is not listed.`
  return `**${pkg.name} itinerary (${pkg.duration}):**\n${pkg.itinerary
    .map((day) => `- ${day.day}: ${day.title} — ${day.description}`)
    .join('\n')}`
}

function formatBulletList(heading, items, fallback) {
  if (!items?.length) return `${heading}\n- ${fallback}`
  return `${heading}\n${items.map((item) => `- ${item}`).join('\n')}`
}

function formatPackageDetail(pkg, destination, text) {
  if (/\b(itinerary|day by day|each day|daily plan)\b/.test(text)) return formatItinerary(pkg)

  if (/\b(insurance|travel insurance)\b/.test(text)) {
    return 'Travel insurance assistance is listed as an inclusion, but the package FAQ says standard travel insurance is not automatically included. Optional Travel Insurance is also available as a booking add-on for ₹2,999.'
  }

  if (/\b(rating|rated|stars|reviews)\b/.test(text)) {
    return `**${pkg.name}** is listed with a traveler rating of **${Number(pkg.rating).toFixed(1)} / 5**. It is a ${pkg.duration} package priced at ${pkg.price}. See /packages/${pkg.slug} for the package details and itinerary.`
  }

  if (/\b(meals|meal plan|food included)\b/.test(text)) {
    const mealInclusions = pkg.inclusions?.filter((item) =>
      /\b(meal|breakfast|lunch|dinner|food|dining)\b/i.test(item)
    ) || []
    return [
      `**Meals for ${pkg.name}:** ${pkg.meals || 'A meal plan is not listed in the package details.'}`,
      formatBulletList('Meal inclusions listed for this package:', mealInclusions, 'No specific meal inclusions are listed.'),
      'Other meals should be treated as not included unless they appear in this package’s inclusions.',
    ].join('\n\n')
  }

  if (/\b(breakfast|lunch|dinner)\b/.test(text)) {
    const requestedMeal = text.match(/\b(breakfast|lunch|dinner)\b/)?.[0]
    const matchingMeals = pkg.inclusions?.filter((item) =>
      /\b(meal|breakfast|lunch|dinner|food|dining)\b/i.test(item)
    ) || []
    const mealPlan = pkg.meals ? `The listed meal plan is **${pkg.meals}**. ` : ''
    const mealDetails = matchingMeals.length
      ? `Listed meal inclusions: ${matchingMeals.join('; ')}.`
      : 'The package inclusions do not list specific meals.'
    return `${mealPlan}${mealDetails} ${requestedMeal ? `The package ${matchingMeals.some((item) => new RegExp(`\\\\b${requestedMeal}\\\\b`, 'i').test(item)) ? `does list ${requestedMeal}` : `does not specifically list ${requestedMeal}`} as an inclusion.` : ''} Check the package inclusions for the complete meal details.`
  }

  if (/\b(transfers|transport|transportation|private cab)\b/.test(text)) {
    const transportInclusions = pkg.inclusions?.filter((item) =>
      /\b(transfer|transport|pickup|drop-off|airport|vehicle|car|driver)\b/i.test(item)
    ) || []
    return [
      `**Transport for ${pkg.name}:** ${pkg.transfers || 'The package details do not specify a transfer arrangement.'}`,
      formatBulletList('Related inclusions listed for this package:', transportInclusions, 'No separate transfer or transport inclusions are listed.'),
    ].join('\n\n')
  }

  if (/\b(excursion|excursions|optional tour|extra tour)\b/.test(text)) {
    return 'Optional excursions can be booked through the local team during the trip or in advance by contacting customer support at support@travelgenie.com.'
  }

  if (/\b(change|modify|reschedule)\b/.test(text) && /\b(date|dates|travel|booking)\b/.test(text)) {
    return `Changes to ${pkg.name} travel dates are subject to availability and may incur additional charges. Contact customer support at support@travelgenie.com with your requested dates and booking details to ask about changing the trip.`
  }

  if (/\b(couple|couples|family|families|traveler type|travelers|travellers|adults)\b/.test(text)) {
    return `The package details list **${pkg.packageType || 'package type not listed'}** and a default of **${pkg.travelers || 'not listed'}**. The booking page lets you enter details for up to six travelers.`
  }

  if (/\b(hotel|hotels|stay|accommodation|where will i stay)\b/.test(text)) {
    if (!pkg.hotels?.length) return `Hotel details for ${pkg.name} are not listed. Contact support at support@travelgenie.com.`
    return `**Stay for ${pkg.name}:**\n${pkg.hotels.map((hotel) =>
      `- **${hotel.name}**${hotel.overview ? ` — ${hotel.overview}` : ''}${hotel.amenities?.length ? ` Amenities: ${hotel.amenities.join(', ')}.` : ''}`
    ).join('\n')}`
  }

  if (/\b(exclusion|excluded|not included|flights|airfare|visa)\b/.test(text)) {
    return formatBulletList(`**${pkg.name} package exclusions:**`, pkg.exclusions, 'Exclusions are not listed.')
  }

  if (/\b(inclusions?|included|include|what comes with|what do i get)\b/.test(text)) {
    return formatBulletList(`**${pkg.name} package inclusions:**`, pkg.inclusions, 'Inclusions are not listed.')
  }

  if (/\b(price|cost|rate|how much|tax|fee|total|per person)\b/.test(text)) {
    return `The listed **${pkg.name}** package is **${pkg.price}** for **${pkg.duration}**. The booking summary adds 10% taxes and fees to the package and any selected add-ons. Optional add-ons are Travel Insurance ₹2,999, Airport Lounge Access ₹1,500, Premium Meal Upgrade ₹3,500, and Guided Tours Package ₹5,000.`
  }

  if (/\b(available|availability|date|dates|when can|open|slot)\b/.test(text)) {
    return `The **${pkg.name}** package is listed at **${pkg.price}** for **${pkg.duration}**. Choose your check-in and check-out dates on its Book Now page to continue. Live date availability is not shown in the package listing.`
  }

  const lines = [
    `**${pkg.name} — ${pkg.tagline}**`,
    `Duration: ${pkg.duration}. Listed package price: ${pkg.price}.`,
    pkg.overview,
  ]

  if (pkg.hotels?.length) lines.push(`Listed stay: ${pkg.hotels.map((hotel) => hotel.name).join(', ')}.`)
  if (pkg.inclusions?.length) lines.push(`Inclusions: ${pkg.inclusions.join('; ')}.`)
  if (pkg.exclusions?.length) lines.push(`Exclusions include: ${pkg.exclusions.join('; ')}.`)
  if (destination?.attractions?.length) lines.push(`Destination attractions: ${destination.attractions.join(', ')}.`)
  lines.push(formatItinerary(pkg))
  lines.push(`View full package details at /packages/${pkg.slug}.`)
  return lines.join('\n\n')
}

function formatPackage(pkg, destination, text) {
  const intents = [
    { pattern: /\b(itinerary|day by day|each day|daily plan)\b/, query: 'itinerary' },
    { pattern: /\b(insurance|travel insurance)\b/, query: 'insurance' },
    { pattern: /\b(rating|rated|stars|reviews)\b/, query: 'rating' },
    { pattern: /\b(meals|meal plan|food included|breakfast|lunch|dinner)\b/, query: 'meals' },
    { pattern: /\b(transfers|transport|transportation|private cab)\b/, query: 'transfers' },
    { pattern: /\b(excursion|excursions|optional tour|extra tour)\b/, query: 'excursions' },
    { pattern: /\b(change|modify|reschedule)\b.*\b(date|dates|travel|booking)\b|\b(date|dates|travel|booking)\b.*\b(change|modify|reschedule)\b/, query: 'change travel dates' },
    { pattern: /\b(couple|couples|family|families|traveler type|travelers|travellers|adults)\b/, query: 'travelers' },
    { pattern: /\b(hotel|hotels|stay|accommodation|where will i stay)\b/, query: 'hotel' },
    { pattern: /\b(exclusion|excluded|not included|flights|airfare|visa)\b/, query: 'exclusions' },
    { pattern: /\b(inclusions?|what comes with|what do i get|what is included|what does .* include|package includes)\b/, query: 'inclusions' },
    { pattern: /\b(price|cost|rate|how much|tax|fee|total|per person)\b/, query: 'price' },
    { pattern: /\b(available|availability|date|dates|when can|open|slot)\b/, query: 'availability' },
  ].filter((intent) => intent.pattern.test(text))

  if (intents.length > 1) {
    return intents
      .map((intent) => formatPackageDetail(pkg, destination, intent.query))
      .join('\n\n')
  }

  return formatPackageDetail(pkg, destination, text)
}

function formatDestination(destination, pkg, text) {
  const lines = [`**${destination.name} — ${destination.tagline}**`, destination.overview]

  if (/\b(best time|when should|when is the best)\b/.test(text)) {
    if (destination.bestTime) lines.push(`Best time to visit: ${destination.bestTime}`)
    if (destination.idealDays) lines.push(`Suggested visit length: ${destination.idealDays}.`)
    lines.push(`See /destinations/${destination.slug} for the full destination guide.`)
    return lines.join('\n\n')
  }

  if (/\b(ideal visit|how many days|how long should)\b/.test(text)) {
    if (destination.idealDays) lines.push(`Suggested visit length: ${destination.idealDays}.`)
    if (destination.bestTime) lines.push(`Best time to visit: ${destination.bestTime}`)
    lines.push(`See /destinations/${destination.slug} for the full destination guide.`)
    return lines.join('\n\n')
  }

  if (destination.idealDays) lines.push(`Suggested visit: ${destination.idealDays}.`)
  if (destination.bestTime) lines.push(`Best time to visit: ${destination.bestTime}`)
  if (destination.additionalDescription) lines.push(destination.additionalDescription)

  if (/\b(food|eat|dish|cuisine|restaurant)\b/.test(text)) {
    if (destination.food?.length) lines.push(`Local food suggestions: ${destination.food.join(', ')}.`)
  } else if (/\b(tip|advice|prepare|pack|safety)\b/.test(text)) {
    if (destination.tips?.length) lines.push(`Travel tips: ${destination.tips.join('; ')}.`)
  } else if (/\b(stay|hotel|accommodation)\b/.test(text)) {
    if (destination.stay?.length) lines.push(`Suggested stays: ${destination.stay.join(', ')}.`)
  } else {
    if (destination.highlights?.length) lines.push(`Highlights: ${destination.highlights.join(', ')}.`)
    if (destination.attractions?.length) lines.push(`Attractions: ${destination.attractions.join(', ')}.`)
    if (destination.food?.length) lines.push(`Local food: ${destination.food.join(', ')}.`)
    if (destination.stay?.length) lines.push(`Suggested stays: ${destination.stay.join(', ')}.`)
    if (destination.tips?.length) lines.push(`Travel tips: ${destination.tips.join('; ')}.`)
  }

  if (pkg) lines.push(`Travelgenie package: ${pkg.tagline}, ${pkg.duration}, ${pkg.price}. See /packages/${pkg.slug}.`)
  lines.push(`Explore more at /destinations/${destination.slug}.`)
  return lines.join('\n\n')
}

function listPackages(packages) {
  return `Here are the Travelgenie packages currently listed:\n\n${packages
    .map((pkg) => `- **${pkg.name} — ${pkg.tagline}** — ${pkg.duration}; ${pkg.price}; rating ${Number(pkg.rating).toFixed(1)} / 5.`)
    .join('\n')}`
}

function listTopPackages(packages) {
  const topPackages = [...packages]
    .sort((first, second) => Number(second.rating) - Number(first.rating))
    .slice(0, 5)

  return `Here are the five highest-rated Travelgenie packages, ranked by their listed rating:\n\n${topPackages
    .map((pkg) => `- **${pkg.name} — ${pkg.tagline}** — rating ${Number(pkg.rating).toFixed(1)} / 5; ${pkg.duration}; ${pkg.price}. ${pkg.overview}`)
    .join('\n')}`
}

function listSpiritualPackages(packages, destinations) {
  const spiritual = /\b(pilgrimage|pilgrim|faith|divine|holy|devotion|religious|golden temple|mahakaleshwar|kedarnath temple|ganga|yoga)\b/
  return packages.filter((pkg) => {
    const destination = destinations.find((item) => item.slug === pkg.slug)
    return spiritual.test(normalize([
      pkg.tagline,
      pkg.overview,
      destination?.overview,
      ...(destination?.highlights || []),
      ...(destination?.attractions || []),
    ].join(' ')))
  })
}

function getContactAnswer(text, websiteInfo) {
  const contact = websiteInfo.contactDetails
  const lines = []
  if (/\b(phone|call|number)\b/.test(text)) lines.push(`Call **${contact.supportPhone}**.`)
  if (/\b(email|mail|contact|reach|support)\b/.test(text)) lines.push(`Email support at **${contact.supportEmail}**.`)
  if (/\b(address|location|headquarters|office)\b/.test(text)) lines.push(`Our listed address is **${contact.address}**.`)
  if (/\b(partner|partnership)\b/.test(text)) lines.push(`For partnerships, email **${contact.partnershipsEmail}**.`)
  if (!lines.length) lines.push(`Contact support at **${contact.supportEmail}** or **${contact.supportPhone}**.`)
  lines.push(`Support hours: ${contact.supportHours}. ${contact.responseTime}`)
  lines.push('Visit /contact for contact details.')
  return lines.join('\n\n')
}

const generalTravelAdvicePattern = /\b(pack|packing|packing list|luggage|suitcase|what to bring|what should i bring|what should i take|what things should i pack|document|documents|passport|visa|id proof|identity proof|travel essentials|travel advice|travel tips|safety|safe(?:ly|r)?|weather|forecast|climate|public transport|getting around|how to reach|getting to|local transport|currency|exchange rate|cash|sim card|internet|connectivity|customs|etiquette|culture|health|vaccin|medicines?|accessibility|jet lag|time zone|travel insurance|best area to stay|where should i stay|opening hours|timetable|route|local law|power adapter)\b/
const websiteFactPattern = /\b(package|packages|booking|book|reservation|price|cost|itinerary|inclusion|included|exclusion|refund|cancellation|payment|hotel included|hotel in the package|listed|travelgenie|our website)\b/
const currentTravelFactPattern = /\b(now|current|currently|today|tonight|tomorrow|this weekend|this week|this month|latest|right now|forecast|weather|temperature|rain|visa|entry requirement|entry rule|open now|opening hours|closed|closure|schedule|timetable|flight|train|bus|ferry|transit|route|traffic|departure|arrival|delay|availability|available|strike|advisory|safety|safe(?:ly|r)?|crime|security|health|vaccin|exchange rate|currency rate|fare|ticket price|permit|restriction|outbreak|festival dates)\b/

export function isGeneralTravelAdviceQuestion(message) {
  const text = normalize(message)
  return generalTravelAdvicePattern.test(text) && !websiteFactPattern.test(text)
}

export function needsLiveTravelSearch(message) {
  return currentTravelFactPattern.test(normalize(message))
}

export function getGroundedWebsiteAnswer(message, websiteInfo, recentMessages = []) {
  const text = normalize(message).replace(/(.)\1{2,}/g, '$1$1')
  const packages = websiteInfo.availablePackages
  const destinations = websiteInfo.destinations
  if (/^(h+i+|h+e+y+|h+e+l+o+|good morning|good afternoon|good evening|namaste)$/.test(text)) {
    return 'Hi! I can help you explore Travelgenie packages, compare destinations and prices, find trip details, or explain how to book. What kind of trip are you planning?'
  }
  if (/^(ok|okay|thanks|thank you|you are welcome|cool|great|awesome|got it|understood)$/.test(text)) {
    return 'You’re welcome! I’m here if you need help planning your trip.'
  }

  let pkg = findMentionedItem(packages, text)
  let destination = findMentionedItem(destinations, text)
  if (
    isGeneralTravelAdviceQuestion(text) ||
    (needsLiveTravelSearch(text) && !websiteFactPattern.test(text))
  ) return null

  const isFollowUp = /\b(this|that|it|more|details|include|inclusions|exclusions|itinerary|price|cost|duration|hotel|stay|food|attractions|best time|how much)\b/.test(text) &&
    text.split(' ').length <= 12

  if ((!pkg || !destination) && isFollowUp) {
    for (const previousMessage of [...recentMessages].reverse()) {
      pkg ||= findMentionedItem(packages, normalize(previousMessage))
      destination ||= findMentionedItem(destinations, normalize(previousMessage))
      if (pkg && destination) break
    }
  }

  const wantsSpiritual = /\b(spiritual|religious|faith|god|temple|pilgrim|divine|sacred|holy|pilgrimage)\b/.test(text)
  const asksForPackageList = /\b(packages?|trips?|holidays?)\b/.test(text) &&
    /\b(all|list|show|available|give|recommend|suggest|what|which)\b/.test(text)
  const asksForPackageCount = /\b(total|count|how many|number of|many)\b/.test(text) &&
    /\b(package|packages|trip|trips|holiday|holidays)\b/.test(text)
  const asksForTopPackages = /\b(packages?|trips?|holidays?)\b/.test(text) &&
    /\b(top|best|popular|highest rated|top rated)\b/.test(text)

  if (asksForPackageCount && !pkg && !destination) {
    return `Travelgenie currently lists **${packages.length}** package${packages.length === 1 ? '' : 's'} in the catalog.`
  }

  if (asksForTopPackages && !pkg && !destination) return listTopPackages(packages)

  if (!pkg && !destination && wantsSpiritual &&
    /\b(package|trip|journey|pilgrimage|pilgrim|destination|god|temple|faith|religious|spiritual)\b/.test(text)) {
    const spiritualPackages = listSpiritualPackages(packages, destinations)
    if (spiritualPackages.length) return listPackages(spiritualPackages)
  }

  const asksAboutInclusions = /\b(inclusion|included|include|comes with|what is in)\b/.test(text)
  if (asksForPackageList && !asksAboutInclusions && !pkg && !destination) return listPackages(packages)

  if (/\b(contact|phone|email|support|address|reach|headquarters|office|call)\b/.test(text)) {
    return getContactAnswer(text, websiteInfo)
  }

  if (/\b(cancel|cancellation|refund|return policy)\b/.test(text)) {
    return 'Cancellation deadlines, fees, and refund eligibility depend on the package, travel date, and provider. Package pages state free cancellation up to 24 hours before departure, but review the cancellation terms for your selected package before confirming. Contact support at support@travelgenie.com for help with a booking.'
  }

  if (!pkg && /\b(what is included|what does .* include|package includes|package inclusions|are .* included|does .* include|what comes with)\b/.test(text) &&
    !/\b(insurance|flights|airfare|visa)\b/.test(text)) {
    return 'Package inclusions vary by trip, so I need the destination or package name to give you the correct list. Tell me which package you mean, and I can list its inclusions.'
  }

  if (/\b(payment methods?|how do i pay|how can i pay|payment options|pay by|pay with|upi|credit card|debit card|net banking|wallet)\b/.test(text)) {
    return 'The booking page lists UPI, credit/debit card, net banking, and wallet as payment methods. Choose one in the Payment step, enter its requested details, then review the booking and select Confirm Booking.'
  }

  if (/\b(how to book|how do i book|how can i book|where to book|where do i book|where can i book|booking process|booking steps|book a trip|reserve a trip)\b/.test(text)) {
    return 'To book, open your chosen package and select **Book Now**. Enter each traveler’s name, email, phone, date of birth, and nationality, then choose check-in and check-out dates. Select any add-ons, choose a payment method, review the itinerary, total, and cancellation terms, accept the terms, and select **Confirm Booking**. The confirmation page displays a booking ID; keep it and view your booking in My Trips.'
  }

  if (/\b(website|travelgenie|what do you do|about us|what features|features)\b/.test(text) &&
    !pkg && !destination) {
    return 'Travelgenie brings together destination guides and curated packages with itineraries, hotels, and inclusions. You can save favorites to a wishlist, review bookings in My Trips, and organize packing with the checklist. Browse destinations at /destinations and packages at /packages.'
  }

  const asksDestinationDetails = /\b(best time|when should|things to do|what can i do|what to do|activities|attractions|places to visit|places to see|what to eat|local food|travel tips|suggested stays|where to stay|ideal visit|how many days)\b/.test(text)
  if (destination && asksDestinationDetails) {
    return formatDestination(destination, pkg, text)
  }

  if (pkg && (isFollowUp || /\b(package|trip|price|cost|rate|how much|duration|day|days|night|nights|hotel|stay|itinerary|inclusion|included|include|exclusion|excluded|flight|airfare|visa|available|availability|date|details|tell me|about|what|which|rating|rated|stars|reviews|meal|meals|couple|couples|family|families|traveler|travelers|traveller|travellers|adult|adults|transfer|transfers|transport|transportation|change|modify|reschedule|excursion|excursions|book)\b/.test(text) ||
    text === normalize(pkg.name) || text === normalize(pkg.slug))) {
    return formatPackage(pkg, destination, text)
  }

  if (destination && (isFollowUp || /\b(destination|visit|see|attraction|food|eat|stay|hotel|best time|weather|things to do|tell me|about|details|trip|package|spiritual|temple|journey|tip|prepare|pack)\b/.test(text) ||
    text === normalize(destination.name) || text === normalize(destination.slug))) {
    return formatDestination(destination, pkg, text)
  }

  if (/\b(wishlist|my trips|checklist|packing list|remove.*booking|delete.*booking)\b/.test(text)) {
    if (/\b(my trips|booking|trip|remove.*booking|delete.*booking)\b/.test(text)) {
      return 'My Trips shows saved booking details: booking ID, destination, traveler count, package duration, travel dates, and total amount. “Remove from list” removes the entry from the list; it does not cancel a trip.'
    }
    if (/\b(checklist|packing list)\b/.test(text)) {
      return 'The Packing Checklist starts with common travel essentials. You can add items, mark them complete, remove individual items, and clear completed items.'
    }
    return 'The Wishlist lets you save and revisit favorite destinations and packages. Open Wishlist from the website navigation.'
  }

  return null
}
