// Rows that search engines and AI crawlers may index. Only content a signed-out
// visitor can already read is listed: anonymous posts are never included, and an
// author must be active, verified and show their profile to everyone.
// Members with no privacy row use the default, which is "everyone".
const indexableAuthor = `u.account_status='active'
  AND u.email_verified_at IS NOT NULL
  AND COALESCE(up.profile_visibility,'everyone')='everyone'`;
const authorJoin = "LEFT JOIN user_privacy up ON up.user_id=u.id";

export const seoQueries = {
  profiles: (limit) => `SELECT COALESCE(u.username,u.id::text) AS "slug",
    u.updated_at AS "updatedAt"
    FROM users u ${authorJoin}
    WHERE ${indexableAuthor}
    ORDER BY u.updated_at DESC LIMIT ${Number(limit)}`,
  posts: (
    limit,
  ) => `SELECT p.id, COALESCE(p.updated_at,p.created_at) AS "updatedAt"
    FROM posts p JOIN users u ON u.id=p.user_id ${authorJoin}
    WHERE p.is_anonymous=FALSE AND ${indexableAuthor}
    ORDER BY p.created_at DESC LIMIT ${Number(limit)}`,
  referrals: (limit) => `SELECT r.id, r.updated_at AS "updatedAt"
    FROM referrals r JOIN users u ON u.id=r.user_id ${authorJoin}
    WHERE r.referral_status='open' AND ${indexableAuthor}
      AND COALESCE(up.referrals_visibility,'everyone')='everyone'
    ORDER BY r.created_at DESC LIMIT ${Number(limit)}`,
};
