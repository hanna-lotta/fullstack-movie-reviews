import { useState } from 'react'
import './App.css'
import type { Movie } from './data/types'
import type { Review } from './data/types'

type EventCallback = () => void;

function App() {
	const [movies, setMovies] = useState<null | Movie[]>(null)
	const [reviews, setReviews] = useState<null | Review[]>(null)
	const [newMovie, setNewMovie] = useState({ title: '', director: '', year: '', img: '' });
	const [newReview, setNewReview] = useState({ name: '', rating: '', filmId: '' });
	
	// Add Review handler
	const handleAddReviewInputChange = (e: React.ChangeEvent<HTMLInputElement | HTMLSelectElement>) => {
		const { name, value } = e.target;
		setNewReview(prev => ({ ...prev, [name]: value }));
	};
	
		const handleAddReview = async (e: React.FormEvent) => {
			e.preventDefault();
			if (!newReview.name || !newReview.rating || !newReview.filmId) return;
			// Generate unique reviewID
			const nextReviewID = Math.max(0, ...(reviews?.map(r => r.reviewID) ?? [0])) + 1;
			const reviewToSend = {
				...newReview,
				rating: Number(newReview.rating),
				filmId: Number(newReview.filmId),
				reviewID: nextReviewID
			};
			const reviewRes = await fetch('/reviews', {
				method: 'POST',
				headers: { 'Content-Type': 'application/json' },
				body: JSON.stringify(reviewToSend)
			});
			if (reviewRes.status === 201) {
				// Backend returns no body, so just update state manually
				setReviews(reviews => reviews ? [...reviews, reviewToSend] : [reviewToSend]);
				setNewReview({ name: '', rating: '', filmId: '' });
			} else {
				console.error('Failed to add review');
			}
		};
	const [editMovie, setEditMovie] = useState<Movie | null>(null);
	const [editReview, setEditReview] = useState<Review | null>(null);
	
	const handleMovieClick: EventCallback = async () => {
		const movieRes: Response = await fetch('/movies');
		const reviewRes: Response = await fetch('/reviews', {
			method: 'GET'
		});
		if (movieRes.status !== 200 || reviewRes.status !== 200) {
			return;
		}
		
		const moviesData = await movieRes.json();
		const reviewsData = await reviewRes.json();
		console.log(moviesData, reviewsData);
		
		setMovies(moviesData);
		setReviews(reviewsData);
	}
	
	const handleDeleteClick = async (id: number) => {
		const movieRes: Response = await fetch(`/movies/${id}`, {
			method: 'DELETE'
		});
		if (movieRes.status !== 200) {
			return;
		}
		
		setMovies(movies => movies ? movies.filter(m => m.id !== id) : null);
		setReviews(reviews => reviews ? reviews.filter(r => r.filmId !== id) : null);
	}
	//PUT
	const handleEditClick = (movie: Movie) => {
		setEditMovie(movie);
	};
	//PUT
	const handleEditInputChange = (e: React.ChangeEvent<HTMLInputElement>) => {
		if (!editMovie) return;
		const { name, value } = e.target;
		setEditMovie({ ...editMovie, [name]: name === 'year' ? Number(value) : value });
	};
	//PUT
	const handleUpdateMovie = async (e: React.FormEvent) => {
		e.preventDefault();
		if (!editMovie) return;
		
		const response = await fetch(`/movies/${editMovie.id}`, {
			method: 'PUT',
			headers: { 'Content-Type': 'application/json' },
			body: JSON.stringify(editMovie)
		});
		
		if (response.status === 200) {
			const updatedMovie = await response.json();
			setMovies(movies => movies ? movies.map(m => m.id === updatedMovie.id ? updatedMovie : m) : null);
			setEditMovie(null);
		} else {
			console.error('Failed to update movie');
		}
	}
	//POST
	const handleInputChange = (e: React.ChangeEvent<HTMLInputElement>) => {
		const { name, value } = e.target;
		if (["title", "director", "year", "img"].includes(name)) {
			setNewMovie(prev => ({ ...prev, [name]: value }));
		} else {
			setNewReview(prev => ({ ...prev, [name]: value }));
		}
	}
	//POST
	const handleAddMovie = async (e: React.FormEvent) => {
		e.preventDefault();
		const movieToSend = {
			...newMovie,
			year: Number(newMovie.year),
			id: Math.max(0, ...(movies?.map(m => m.id) ?? [0])) + 1
		};
		
		const response = await fetch('/movies', {
			method: 'POST',
			headers: { 'Content-Type': 'application/json' },
			body: JSON.stringify(movieToSend)
		});
		
		if (response.status === 201) {
			const addedMovie = await response.json();
			setMovies(movies => movies ? [...movies, addedMovie] : [addedMovie]);
			// If review fields are filled, add review for this movie
			if (newReview.name && newReview.rating) {
				const reviewToSend = {
					...newReview,
					rating: Number(newReview.rating),
					filmId: addedMovie.id
				};
				const reviewRes = await fetch('/reviews', {
					method: 'POST',
					headers: { 'Content-Type': 'application/json' },
					body: JSON.stringify(reviewToSend)
				});
				if (reviewRes.status === 201) {
					const addedReview = await reviewRes.json();
					setReviews(reviews => reviews ? [...reviews, addedReview] : [addedReview]);
				}
			}
			setNewMovie({ title: '', director: '', year: '', img: '' });
			setNewReview({ name: '', rating: '', filmId: '' });
		} else {
			console.error('Failed to add movie');
		}
	}
	
	const handleDeleteReview = async (id: number) => {
		const reviewRes: Response = await fetch(`/reviews/${id}`, {
			method: 'DELETE'
		});
		if (reviewRes.status !== 200) {
			return;
		}
		
		setReviews(reviews => reviews ? reviews.filter(r => r.reviewID !== id) : null);
	}
	
	const handleEditReviewClick = (review: Review) => {
		setEditReview(review);
	}
	
	const handleEditReviewInputChange = (e: React.ChangeEvent<HTMLInputElement>) => {
		if (!editReview) return;
		const { name, value } = e.target;
		setEditReview({ ...editReview, [name]: name === 'rating' || name === 'filmId' ? Number(value) : value });
	};
	
	const handleUpdateReview = async (e: React.FormEvent) => {
		e.preventDefault();
		if (!editReview) return;
		
		const response = await fetch(`/reviews/${editReview.reviewID}`, {
			method: 'PUT',
			headers: { 'Content-Type': 'application/json' },
			body: JSON.stringify(editReview)
		});
		
		if (response.status === 200) {
			const updatedReview = await response.json();
			setReviews(reviews => reviews ? reviews.map(r => r.reviewID === updatedReview.reviewID ? updatedReview : r) : null);
			setEditReview(null);
		} else {
			console.error('Failed to update review');
		}
	}
	
	
	return (
		<div className="App">
		<h1>Movies</h1>
		<button onClick={handleMovieClick}>Load Movies</button>
		{movies && movies.map((movie) => (
			<div className='movie' key={movie.id}>
			<div className='movie-card'>{movie.title} <img src={movie.img} /> {movie.year} {movie.director} </div>
			<div className='movie-buttons'>
			<button onClick={() => handleDeleteClick(movie.id)}>delete</button>
			<button onClick={() => handleEditClick(movie)}>Uppdatera</button>
			</div>
			<div className='reviews'>
			<h3>Movie Reviews:</h3>
			{reviews && reviews.filter(review => review.filmId === movie.id).map(review => (
				<div key={review.reviewID}>
				{'⭐️' +  review.rating} {review.name}
				<div className='review-buttons'>
				<button className='review-button' onClick={() => handleDeleteReview(review.reviewID)}>Delete Review</button>
				<button className='review-button' onClick={() => handleEditReviewClick(review)}>Edit Review</button>
				</div>
				</div>
			))}
			</div>
			</div>
		))}
		<form className='add-form' onSubmit={handleAddMovie}>
			<h2>Add Movie</h2>
		<input name="title" value={newMovie.title} onChange={handleInputChange} placeholder="Title" required />
		<input name="director" value={newMovie.director} onChange={handleInputChange} placeholder="Director" required />
		<input name="year" value={newMovie.year} onChange={handleInputChange} placeholder="Year" type="number" required />
		<input name="img" value={newMovie.img} onChange={handleInputChange} placeholder="Image URL" required />
		<button type="submit">Add Movie</button>
		</form>
		
		
		
		{editMovie && (
			<form className='edit-form' onSubmit={handleUpdateMovie}>
			<input name="title" value={editMovie.title} onChange={handleEditInputChange} required />	
			<input name="director" value={editMovie.director} onChange={handleEditInputChange} required />
			<input name="year" value={editMovie.year} onChange={handleEditInputChange} type="number" required />
			<input name="img" value={editMovie.img} onChange={handleEditInputChange} required />
			<button type="submit">Update Movie</button>
			</form>
		)}
		
		<form className='add-reviewform' onSubmit={handleAddReview} style={{marginTop: '2em'}}>
		<h2>Add Review</h2>
		<select name="filmId" value={newReview.filmId} onChange={handleAddReviewInputChange} required>
		<option value="">Select Movie</option>
		{movies && movies.map(movie => (
			<option key={movie.id} value={movie.id}>{movie.title}</option>
		))}
		</select>
		<input name="name" value={newReview.name} onChange={handleAddReviewInputChange} placeholder="Reviewer Name" required />
		<input name="rating" value={newReview.rating} onChange={handleAddReviewInputChange} placeholder="Rating (1-5)" type="number" min="1" max="5" required />
		<button type="submit">Add Review</button>
		</form>
		{editReview && (
			<form className='edit-reviewform' onSubmit={handleUpdateReview}>
			<input name="name" value={editReview.name} onChange={handleEditReviewInputChange} required />	
			<input name="rating" value={editReview.rating} onChange={handleEditReviewInputChange} type="number" required />
			<input name="filmId" value={editReview.filmId} onChange={handleEditReviewInputChange} type="number" required />
			<button type="submit">Update Review</button>
			</form>
		)}
		
		</div>
	)
}

export default App
