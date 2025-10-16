import { Review } from '@/types/review';

const STORAGE_KEY = 'code_reviews';

export function saveReview(review: Review) {
  const reviews = getReviews();
  const existingIndex = reviews.findIndex(r => r.id === review.id);
  
  if (existingIndex >= 0) {
    reviews[existingIndex] = review;
  } else {
    reviews.push(review);
  }
  
  localStorage.setItem(STORAGE_KEY, JSON.stringify(reviews));
}

export function getReviews(): Review[] {
  const data = localStorage.getItem(STORAGE_KEY);
  return data ? JSON.parse(data) : [];
}

export function getReview(id: string): Review | undefined {
  const reviews = getReviews();
  return reviews.find(r => r.id === id);
}

export function deleteReview(id: string) {
  const reviews = getReviews().filter(r => r.id !== id);
  localStorage.setItem(STORAGE_KEY, JSON.stringify(reviews));
}
