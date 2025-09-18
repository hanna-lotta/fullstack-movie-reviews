
import express from 'express'
import type { Express, Request, Response } from 'express'
import cors from 'cors'
import { RequestHandler } from 'express-serve-static-core'
import moviesRouter from '../routes/moviesRouter.js'
import reviewsRouter from '../routes/reviewsRouter.js'
import movies from './movies.js'
import { Movie } from './types.js'
import { Review } from './types.js'
import reviews from './reviews.js'
import path from 'path';
import { fileURLToPath } from 'url';

const app: Express = express()
const port = 1688
const logger: RequestHandler = (req, res, next) => {
  console.log(`${req.method} ${req.url}`, req.body)
  next()
}

app.use(cors())
app.use(express.json())
app.use("/", logger) 
app.use('/movies', moviesRouter)
app.use('/reviews', reviewsRouter)
app.use (express.static( path.join( path.dirname(fileURLToPath(import.meta.url)), '../../dist' ) ) );

app.get('/data', (req: Request, res: Response<{ movies: Movie[]; reviews: Review[] }>) => {
  res.json({ movies, reviews })
})	




app.listen(port, () => {
  console.log(`Server is running at http://localhost:${port}`)
})