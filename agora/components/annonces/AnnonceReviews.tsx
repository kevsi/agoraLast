'use client';
import React, { useState, useEffect } from 'react';
import { useAuth } from '@/hooks/useAuth';
import axios from 'axios';

interface AnnonceReview {
  id: number;
  reviewerId: number;
  rating: number;
  comment: string;
  createdAt: string;
}

interface AnnonceReviewsProps {
  annonceId: number;
}

export const AnnonceReviews: React.FC<AnnonceReviewsProps> = ({ annonceId }) => {
  const { user, isAuthenticated } = useAuth();
  const [reviews, setReviews] = useState<AnnonceReview[]>([]);
  const [loading, setLoading] = useState(true);
  const [newReview, setNewReview] = useState({ rating: 5, comment: '' });
  const [submitting, setSubmitting] = useState(false);

  useEffect(() => {
    const fetchReviews = async () => {
      try {
        const response = await axios.get(`/api/annonces/${annonceId}/reviews`);
        setReviews(response.data.data || []);
      } catch (error) {
        console.error('Error fetching reviews:', error);
      } finally {
        setLoading(false);
      }
    };
    fetchReviews();
  }, [annonceId]);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!isAuthenticated) return;
    
    setSubmitting(true);
    try {
      const response = await axios.post(`/api/annonces/${annonceId}/reviews`, newReview);
      setReviews([...reviews, response.data]);
      setNewReview({ rating: 5, comment: '' });
    } catch (error) {
      console.error('Error submitting review:', error);
    } finally {
      setSubmitting(false);
    }
  };

  const averageRating = reviews.length > 0
    ? (reviews.reduce((sum, r) => sum + r.rating, 0) / reviews.length).toFixed(1)
    : 'N/A';

  return (
    <div className="mt-8 p-6 bg-gray-900/50 rounded-xl border border-gray-800">
      <h3 className="text-xl font-bold text-white mb-4">
        Avis sur l'annonce ⭐ {averageRating}/5 ({reviews.length} avis)
      </h3>

      {loading ? (
        <div className="animate-pulse space-y-4">
          <div className="h-20 bg-gray-800 rounded"></div>
          <div className="h-20 bg-gray-800 rounded"></div>
        </div>
      ) : (
        <div className="space-y-4 mb-6">
          {reviews.length === 0 ? (
            <p className="text-gray-400">Aucun avis pour cette annonce.</p>
          ) : (
            reviews.map((review) => (
              <div key={review.id} className="p-4 bg-gray-800/50 rounded-lg">
                <div className="flex items-center gap-2 mb-2">
                  {'⭐'.repeat(review.rating)}
                  <span className="text-gray-400 text-sm">
                    par utilisateur #{review.reviewerId}
                  </span>
                </div>
                <p className="text-gray-300">{review.comment}</p>
              </div>
            ))
          )}
        </div>
      )}

      {isAuthenticated && (
        <form onSubmit={handleSubmit} className="border-t border-gray-700 pt-4">
          <h4 className="text-lg font-semibold text-white mb-3">Laisser un avis</h4>
          <div className="mb-3">
            <label className="block text-gray-400 text-sm mb-1">Note</label>
            <div className="flex gap-2">
              {[1, 2, 3, 4, 5].map((star) => (
                <button
                  key={star}
                  type="button"
                  onClick={() => setNewReview({ ...newReview, rating: star })}
                  className={`text-2xl transition-transform hover:scale-110 ${
                    star <= newReview.rating ? '⭐' : '☆'
                  }`}
                >
                  {star <= newReview.rating ? '⭐' : '☆'}
                </button>
              ))}
            </div>
          </div>
          <div className="mb-3">
            <label className="block text-gray-400 text-sm mb-1">Commentaire</label>
            <textarea
              value={newReview.comment}
              onChange={(e) => setNewReview({ ...newReview, comment: e.target.value })}
              className="w-full p-3 bg-gray-800 border border-gray-700 rounded-lg text-white focus:outline-none focus:border-yellow-400"
              rows={3}
              placeholder="Partagez votre expérience..."
              required
            />
          </div>
          <button
            type="submit"
            disabled={submitting}
            className="bg-yellow-400 hover:bg-yellow-300 text-black font-bold py-2 px-6 rounded-lg transition-colors disabled:opacity-50"
          >
            {submitting ? 'Envoi...' : 'Publier mon avis'}
          </button>
        </form>
      )}
    </div>
  );
};

export default AnnonceReviews;
