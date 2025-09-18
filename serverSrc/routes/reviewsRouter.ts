import express from "express";
import reviews from "../data/reviews.js";
import { ReviewSchema } from "../data/zodschema.js";
import type { Request, Response } from "express";
import type { Review, ErrorMessage, IdParam } from "../data/types.js";

const router = express.Router();

router.get("/", (req: Request, res: Response<Review[] | ErrorMessage>) => {
  if (reviews) {
    res.send(reviews);
  } else {
    res.status(404).send({ error: "No reviews found" });
  }
});

router.get("/:id", (req: Request<IdParam>, res: Response<Review[] | ErrorMessage>) => {
  const id: number = Number(req.params.id);
  const maybereviews: Review[] = reviews.filter(r => r.filmId === id);
  if (maybereviews.length > 0) {
    res.send(maybereviews);
  } else {
    res.status(404).send({ error: "Reviews not found" });
  }
});

router.post("/", (req: Request<{}, void, Review>, res) => {
  try {
    let newReview: Review = ReviewSchema.parse(req.body);
    reviews.push(newReview);
    res.sendStatus(201); // created
  } catch (error) {
    res.sendStatus(400); // bad request
  }
});

router.delete("/:id", (req: Request<IdParam>, res: Response<void>) => {
  const id: number = Number(req.params.id);
  const index = reviews.findIndex(r => r.reviewID === id);
  if (index === -1) {
    return res.sendStatus(404); // Not Found
  }
  reviews.splice(index, 1);
  return res.sendStatus(200); // OK
});

router.put("/:id", (req: Request<IdParam, Review | ErrorMessage, Review>, res: Response<Review | ErrorMessage>) => {
  const id: number = Number(req.params.id);
  const reviewIndex = reviews.findIndex(r => r.reviewID === id);
  if (reviewIndex === -1) {
    return res.status(404).send({ error: "Review not found" });
  }
  let updatedReview: Review;
  try {
    updatedReview = ReviewSchema.parse(req.body);
  } catch (error) {
    return res.status(400).send({ error: "Invalid review data" });
  }
  if (updatedReview.reviewID !== id) {
    return res.status(400).send({ error: "ID in URL and body do not match" });
  }
  if (JSON.stringify(reviews[reviewIndex]) === JSON.stringify(updatedReview)) {
    return res.status(400).send({ error: "No changes detected" });
  }
  reviews[reviewIndex] = updatedReview;
  return res.status(200).send(updatedReview);
});

export default router;
