
export interface Movie {
	id: number;
	title: string;
	director: string;
	year: number;
	img: string;
}

export interface Review {
	filmId: number;
	reviewID: number;
	rating: number;
	name: string;
}

export interface IdParam {
	id: string;
}

export interface ErrorMessage {
	error: string;
}