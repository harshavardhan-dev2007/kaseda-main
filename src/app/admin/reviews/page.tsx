import { createClient } from '@/lib/supabase/server';
import { Star, CheckCircle, XCircle } from 'lucide-react';
import { approveReview, deleteReview } from '@/app/actions/admin';

export default async function ReviewsPage() {
  const supabase = await createClient();
  
  const { data: reviews } = await supabase
    .from('product_reviews')
    .select(`
      *,
      product:products(name)
    `)
    .order('created_at', { ascending: false });

  return (
    <div className="space-y-8">
      <div>
        <h1 className="font-[var(--font-outfit)] text-3xl font-light tracking-widest text-kaseda-white uppercase mb-2">
          Reviews
        </h1>
        <p className="text-kaseda-silver text-sm">Moderate customer reviews before they appear on the storefront.</p>
      </div>

      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
        {reviews?.map((review: any) => (
          <div key={review.id} className="glass-panel p-6 border border-white/5 rounded-sm flex flex-col justify-between">
            <div>
              <div className="flex justify-between items-start mb-4">
                <div>
                  <h3 className="text-sm font-medium text-kaseda-white">{review.title || 'Review'}</h3>
                  <p className="text-xs text-kaseda-silver mt-1">{review.product?.name}</p>
                </div>
                <div className="flex gap-1 text-kaseda-accent">
                  {[...Array(5)].map((_, i) => (
                    <Star key={i} size={14} fill={i < review.rating ? "currentColor" : "none"} strokeWidth={1.5} />
                  ))}
                </div>
              </div>
              
              {review.body && (
                <p className="text-sm text-kaseda-silver/80 italic mb-6">&quot;{review.body}&quot;</p>
              )}
            </div>
            
            <div className="flex items-center justify-between border-t border-white/5 pt-4">
              <span className={`text-[10px] uppercase tracking-widest ${review.is_verified ? 'text-kaseda-success' : 'text-orange-500'}`}>
                {review.is_verified ? 'Verified' : 'Pending'}
              </span>
              <div className="flex gap-2">
                {!review.is_verified && (
                  <form action={async () => {
                    'use server';
                    await approveReview(review.id);
                  }}>
                    <button type="submit" className="p-2 text-kaseda-success hover:bg-kaseda-success/10 rounded-sm transition-colors">
                      <CheckCircle size={18} />
                    </button>
                  </form>
                )}
                <form action={async () => {
                  'use server';
                  await deleteReview(review.id);
                }}>
                  <button type="submit" className="p-2 text-kaseda-error hover:bg-kaseda-error/10 rounded-sm transition-colors">
                    <XCircle size={18} />
                  </button>
                </form>
              </div>
            </div>
          </div>
        ))}

        {(!reviews || reviews.length === 0) && (
          <div className="col-span-full p-12 text-center text-kaseda-silver text-sm glass-panel border border-white/5 rounded-sm">
            No reviews yet.
          </div>
        )}
      </div>
    </div>
  );
}
