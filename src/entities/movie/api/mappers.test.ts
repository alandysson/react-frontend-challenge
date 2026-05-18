import { describe, expect, it } from 'vitest';
import {
  mapCast,
  mapCredits,
  mapMovie,
  mapMovieDetails,
  mapPaginatedMovies,
  mapVideo,
} from './mappers';
import type { MovieDTO, MovieDetailsDTO } from './dto';

const baseMovieDTO: MovieDTO = {
  id: 10,
  title: 'Filme Exemplo',
  original_title: 'Sample Movie',
  overview: 'Resumo',
  poster_path: '/p.jpg',
  backdrop_path: '/b.jpg',
  release_date: '2023-04-15',
  vote_average: 7.456,
  vote_count: 1200,
  genre_ids: [28, 12],
  popularity: 99,
};

describe('mapMovie', () => {
  it('mapeia os campos snake_case para camelCase e arredonda o rating', () => {
    const movie = mapMovie(baseMovieDTO);
    expect(movie.id).toBe(10);
    expect(movie.title).toBe('Filme Exemplo');
    expect(movie.originalTitle).toBe('Sample Movie');
    expect(movie.posterPath).toBe('/p.jpg');
    expect(movie.releaseDate).toBe('2023-04-15');
    expect(movie.releaseYear).toBe(2023);
    expect(movie.voteAverage).toBe(7.5);
    expect(movie.genreIds).toEqual([28, 12]);
  });

  it('lida com release_date vazio', () => {
    const movie = mapMovie({ ...baseMovieDTO, release_date: '' });
    expect(movie.releaseDate).toBeNull();
    expect(movie.releaseYear).toBeNull();
  });

  it('default seguro de genre_ids', () => {
    const movie = mapMovie({ ...baseMovieDTO, genre_ids: undefined as unknown as number[] });
    expect(movie.genreIds).toEqual([]);
  });
});

describe('mapMovieDetails', () => {
  it('preenche genres e runtime e gera genreIds a partir de genres', () => {
    const dto: MovieDetailsDTO = {
      ...baseMovieDTO,
      tagline: 'Slogan',
      runtime: 132,
      homepage: 'https://x.test',
      status: 'Released',
      genres: [
        { id: 28, name: 'Ação' },
        { id: 12, name: 'Aventura' },
      ],
    };
    const details = mapMovieDetails(dto);
    expect(details.tagline).toBe('Slogan');
    expect(details.runtime).toBe(132);
    expect(details.homepage).toBe('https://x.test');
    expect(details.genres).toHaveLength(2);
    expect(details.genreIds).toEqual([28, 12]);
  });
});

describe('mapPaginatedMovies', () => {
  it('mapeia paginação e resultados', () => {
    const result = mapPaginatedMovies({
      page: 2,
      results: [baseMovieDTO],
      total_pages: 50,
      total_results: 1000,
    });
    expect(result.page).toBe(2);
    expect(result.totalPages).toBe(50);
    expect(result.totalResults).toBe(1000);
    expect(result.results).toHaveLength(1);
    expect(result.results[0]?.id).toBe(10);
  });
});

describe('mapCast / mapCredits / mapVideo', () => {
  it('mapCast traduz profile_path', () => {
    const cast = mapCast({
      id: 1,
      name: 'Ator',
      character: 'Personagem',
      profile_path: '/a.jpg',
      order: 0,
    });
    expect(cast.profilePath).toBe('/a.jpg');
  });

  it('mapCredits aplica a lista', () => {
    const list = mapCredits({
      id: 10,
      cast: [
        { id: 1, name: 'A', character: 'C', profile_path: null, order: 0 },
        { id: 2, name: 'B', character: 'D', profile_path: '/p.jpg', order: 1 },
      ],
    });
    expect(list).toHaveLength(2);
    expect(list[1]?.profilePath).toBe('/p.jpg');
  });

  it('mapVideo preserva site e key', () => {
    const video = mapVideo({
      id: 'v1',
      key: 'abc',
      name: 'Trailer',
      site: 'YouTube',
      type: 'Trailer',
      official: true,
    });
    expect(video.site).toBe('YouTube');
    expect(video.key).toBe('abc');
    expect(video.official).toBe(true);
  });
});
