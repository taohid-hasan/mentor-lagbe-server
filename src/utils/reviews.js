export const computeReviewStats = (reviews = []) => {
  const list = Array.isArray(reviews) ? reviews : [];
  const reviewCount = list.length;
  const averageRating =
    reviewCount > 0
      ? Number(
          (
            list.reduce((sum, item) => sum + (Number(item.rating) || 0), 0) /
            reviewCount
          ).toFixed(2),
        )
      : 0;

  return { averageRating, reviewCount };
};

export const sortReviewsNewestFirst = (reviews = []) => {
  const list = Array.isArray(reviews) ? [...reviews] : [];
  return list.sort(
    (a, b) =>
      new Date(b.updatedAt || b.createdAt || 0).getTime() -
      new Date(a.updatedAt || a.createdAt || 0).getTime(),
  );
};
