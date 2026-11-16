import { Tables, TablesInsert, TablesUpdate } from './supabase'
import { Temporal } from 'temporal-polyfill'

export type ExtendedRes<TData> = {
  data: TData
  count: number | null
}

export type ConcertFetchOptions = {
  bands?: number[] | null
  locations?: number[] | null
  dateRange?: [Temporal.PlainDate | null, Temporal.PlainDate | null] | null
  years?: number[] | null
  festivalRoots?: number[] | null
  userView?: string
  userId?: string
  sort?: { sort_by: 'date_start' | 'bands_count' | 'created_at'; sort_asc: boolean }
  size?: number
  bandsSize?: number
}

export type BandFetchOptions = {
  ids?: number[] | null
  countries?: string[] | null
  genres?: number[] | null
  search?: string
  sort?: { sort_by: 'created_at'; sort_asc: boolean }
  size?: number
  page?: number
}

export type GenreFetchOptions = {
  ids?: number[] | null
  search?: string
  size?: number
  page?: number
}

export type FestivalRootFetchOptions = {
  ids?: number[] | null
  search?: string
  sort?: { sort_by: 'name'; sort_asc: boolean }
  size?: number
}

export type LocationFetchOptions = {
  ids?: number[] | null
  search?: string
  countries?: string[] | null
  sort?: { sort_by: 'created_at'; sort_asc: boolean }
  size?: number
  page?: number
}

export type CountryFetchOptions = {
  iso2?: string[] | null
  search?: string
  size?: number
}

export type ActivityFetchOptions = {
  size?: number
  activityType?:
    | 'all'
    | 'j_bands_seen'
    | 'memories'
    | 'comments'
    | 'reactions'
    | 'friends'
    | 'profiles'
  user?: string
  view?: 'global' | 'friends' | 'user'
}

export type ContributionFetchOptions = {
  size?: string
  resourceType?: 'all' | 'concerts' | 'bands' | 'locations' | 'festival_roots'
  resourceId?: string
  userId?: string
  operation?: 'all' | 'INSERT' | 'UPDATE' | 'ARCHIVE' | 'RESTORE' | 'DELETE'
}

export type QueryOptions<T> = {
  placeholderData?: T
  enabled?: boolean
}

export type Concert = Tables<'concerts'> & {
  festival_root: { id: number; name: string } | null
  bands: (Band & { item_index: number | null })[]
  bands_seen?: Tables<'j_bands_seen'>[]
  location: Location
  comments_count?: [{ count: number }] | null
  memories_count?: [{ count: number }] | null
  creator?: { username: string } | null
}

export type AddConcert = TablesInsert<'concerts'> & {
  bands?: Band[]
}

export type EditConcert = TablesUpdate<'concerts'> & {
  bands?: Band[]
}

export type FestivalRoot = Tables<'festival_roots'> & {
  default_location?: Tables<'locations'> | null
}

export type Comment = Tables<'comments'> & {
  reactions?: Reaction[]
  replies?: Comment[] | null
}

export type AddComment = TablesInsert<'comments'>

export type EditComment = TablesUpdate<'comments'>

export type Reaction = Tables<'reactions'> & {
  user: Pick<Profile, 'id' | 'username'> | null
}

export type AddReaction = TablesInsert<'reactions'>

export type EditReaction = TablesUpdate<'reactions'>

export type Band = Tables<'bands'> & {
  genres: Genre[]
  concerts?: Tables<'concerts'>[] | null
  creator?: { username: string } | null
}

export type AddBand = TablesInsert<'bands'> & {
  genres: Genre[]
}

export type EditBand = TablesUpdate<'bands'> & {
  genres: Genre[]
}

export type BandSeen = Tables<'j_bands_seen'> & {
  band?: Band | null
  concert?: Concert | null
}

export type Genre = Tables<'genres'>

export type Location = Tables<'locations'> & {
  creator?: { username: string } | null
}

export type AddLocation = TablesInsert<'locations'>

export type EditLocation = TablesUpdate<'locations'>

export type Profile = Tables<'profiles'> & {
  friends?: { count: number }[]
}

export type AddProfile = TablesInsert<'profiles'>

export type EditProfile = TablesUpdate<'profiles'>

export type Friend = Tables<'friends'> & {
  sender: Profile | null
  receiver: Profile | null
}

export type AddFriend = TablesInsert<'friends'>

export type ListItem<TId extends string | number = number> = {
  id: TId
  name: string
  count?: number
}

export type ReorderableListItem<T = unknown> = ListItem & {
  item_index: number | null
} & T

export type SpotifyArtist = {
  id: string
  name: string
  images?: {
    height: number
    url: string
    width: number
  }[]
  genres: string[]
  followers: {
    href: string | null
    total: number
  }
  external_urls: {
    spotify: string
  }
}

export type Memory = Tables<'memories'> & {
  band: Pick<Tables<'bands'>, 'id' | 'name'> | null
  profile?: Pick<
    Tables<'profiles'>,
    'id' | 'username' | 'role' | 'avatar_path' | 'updated_at'
  > | null
}
