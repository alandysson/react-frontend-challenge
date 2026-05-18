import { createFileRoute } from '@tanstack/react-router';
import { MovieDetailsPage } from '@/pages/movie-details';

export const Route = createFileRoute('/_authed/movie/$id')({
  component: MovieDetailsRoute,
});

function MovieDetailsRoute() {
  const { id } = Route.useParams();
  const movieId = Number.parseInt(id, 10);
  return <MovieDetailsPage movieId={movieId} />;
}
