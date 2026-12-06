import { Link } from 'react-router-dom'
import { PageHeader } from '../components/ui/PageHeader'

export function NotFoundPage() {
  return (
    <>
      <PageHeader pageKey="notFound" />
      <p>
        The link may be out of date, or the page was renamed when content was edited.{' '}
        <Link to="/" className="font-medium text-accent underline">
          Go to the home page
        </Link>
        .
      </p>
    </>
  )
}
