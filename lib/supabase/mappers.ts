import { DbRestaurant } from './types'

const NOISE_LABEL: Record<string, string> = {
  library_quiet:    'Library Quiet',
  pleasantly_quiet: 'Pleasantly Quiet',
  moderate:         'Moderate',
  loud:             'Loud',
  very_loud:        'Very Loud',
  first:            'Be the first to rate',
}

const PRICE_LABEL: Record<number, string> = {
  1: '£',
  2: '££',
  3: '£££',
  4: '££££',
}

// The database value for a venue's noise, or null when it has not been rated yet.
export type NoiseLevel = Exclude<DbRestaurant['noise_level'], 'first' | null>

export function mapRestaurant(r: DbRestaurant) {
  return {
    id:           r.id,
    name:         r.name,
    slug:         r.slug,
    cuisine:      r.cuisine ?? '',
    occasions: r.occasions ?? [],
    area:         r.area ?? '',
    address:      r.address ?? '',
    postcode:     r.postcode ?? '',
    lat:          r.lat ?? 0,
    lng:          r.lng ?? 0,
    price:        PRICE_LABEL[r.price_range ?? 2] ?? '££',
    verified:     r.verified,
    score: r.overall_score ?? 0,
    musicScore:   r.music_score,
    crowdScore:   r.crowd_score,
    spacingScore: r.spacing_score,
    ratings:      r.rating_count,
    noise:        NOISE_LABEL[r.noise_level ?? 'moderate'] ?? 'Moderate',
    noiseLevel:   (r.noise_level && r.noise_level !== 'first' ? r.noise_level : null) as NoiseLevel | null,
    bestTime:     r.best_time_label ?? '',
    tags:         r.tags ?? [],
    bookingUrl:   r.booking_url ?? null,
    photo:        r.photo_url ?? null,
    description:  r.description ?? null,
  }
}

export type MappedRestaurant = ReturnType<typeof mapRestaurant>