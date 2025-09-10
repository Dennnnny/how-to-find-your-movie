// src/__mocks__/server.ts
import { setupServer } from 'msw/node'
import { http, HttpResponse, type PathParams } from 'msw'

export const expectedResult = (params: PathParams) => ({
  id: parseInt(`${params.movieId}`),
  title: 'Test Movie',
  overview: 'This is a test movie',
  release_date: '2023-01-01',
})

export const server = setupServer(
  http.get('https://api.themoviedb.org/3/movie/:movieId', ({ params }) => {
    return HttpResponse.json(expectedResult(params))
  })
)
