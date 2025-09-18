import * as z from "zod";

export const MovieSchema = z.object({
	id: z.number().int().positive(),
	title: z.string().min(1),
	director: z.string().min(1),
	year: z.number().int().min(1888).max(new Date().getFullYear()),
	img: z.string().url()
});

export const ReviewSchema = z.object({
	filmId: z.number().int().positive(),
	reviewID: z.number().int().positive(),
	rating: z.number().int().min(1).max(10),
	name: z.string().min(1).max(100)
});
