import express from "express";
import type { Request, Response } from "express";
import movies from "../data/movies.js";
import type { Movie, ErrorMessage } from "../data/types.js";
import { MovieSchema } from "../data/zodschema.js";
import * as z from "zod";

const router = express.Router();

router.get("/", (req: Request, res: Response<Movie[] | ErrorMessage>) => {
  if (movies) {
    res.send(movies);
  } else {
    res.status(404).send({ error: "No movies found" });
  }
});

router.get("/:id", (req: Request, res: Response<Movie | ErrorMessage>) => {
  const id: number = Number(req.params.id);
  const maybeMovie: Movie | undefined = movies.find(m => m.id === id);
  if (maybeMovie) {
    res.send(maybeMovie);
  } else {
    res.status(404).send({ error: "Movie not found" });
  }
});

router.post("/", (req: Request, res: Response<Movie | ErrorMessage>) => {
  try {
    // Skapa nytt id automatiskt
    const newId = movies.length > 0 ? Math.max(...movies.map(m => m.id)) + 1 : 1;
    let newMovie: Movie = MovieSchema.parse({ ...req.body, id: newId });
    movies.push(newMovie);
    res.status(201).json(newMovie); // returnera nya filmen med id
  } catch (error) {
    res.status(400).send({ error: "Invalid movie data" });
  }
});

router.delete("/:id", (req: Request, res: Response<void>) => {
  const id: number = Number(req.params.id);
  const index = movies.findIndex(m => m.id === id);
  if (index === -1) {
    return res.sendStatus(404); // Not Found
  }
  movies.splice(index, 1);
  return res.sendStatus(200); // OK
});

router.put("/:id", (req: Request, res: Response<Movie | ErrorMessage>) => {
  const id: number = Number(req.params.id);
  const movieIndex = movies.findIndex(m => m.id === id);
  if (movieIndex === -1) {
    return res.status(404).send({ error: "Movie not found" });
  }
  let updatedMovie: Movie;
  try {
    updatedMovie = MovieSchema.parse(req.body);
  } catch (error) {
    return res.status(400).send({ error: "Invalid movie data" });
  }
  if (updatedMovie.id !== id) {
    return res.status(400).send({ error: "ID in URL and body do not match" });
  }
  if (JSON.stringify(movies[movieIndex]) === JSON.stringify(updatedMovie)) {
    return res.status(400).send({ error: "No changes detected" });
  }
  movies[movieIndex] = updatedMovie;
  return res.status(200).send(updatedMovie);
});

export default router;
