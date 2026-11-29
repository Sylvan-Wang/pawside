import { notFound } from 'next/navigation'
import { isPhotoAlbumEnabled } from '@/lib/photos/flag'
import AlbumView from './AlbumView'

export default function AlbumPage() {
  if (!isPhotoAlbumEnabled()) notFound()
  return <AlbumView />
}
