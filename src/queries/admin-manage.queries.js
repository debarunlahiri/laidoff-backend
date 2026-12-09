const optionTree = `SELECT c.id,c.category_key AS key,c.category_label AS label,c.category_description AS description,c.category_icon AS icon,
  c.is_active AS active,c.display_position AS position,
  (SELECT count(*)::int FROM reports r WHERE r.report_category=c.category_key) AS "postReports",
  COALESCE((SELECT json_agg(json_build_object('id',s.id,'key',s.subcategory_key,'label',s.subcategory_label,'active',s.is_active) ORDER BY s.display_position,s.subcategory_label)
    FROM report_subcategories s WHERE s.category_id=c.id),'[]'::json) AS subcategories
  FROM report_categories c`;

const tagCols = `tag,display_name AS "displayName",emoji,icon_name AS "iconName",accent_color AS "accentColor",tag_description AS description,is_featured AS featured,created_at AS "createdAt"`;

export const adminManageQueries = {
  lookupUsers: `SELECT id,full_name AS name,email,account_status AS status FROM users
       WHERE ?='' OR full_name ILIKE ? OR email ILIKE ? ORDER BY full_name LIMIT 15`,
  lookupCompanies: `SELECT id,company_name AS name,industry_name AS industry FROM companies
       WHERE is_active AND (?='' OR company_name ILIKE ?) ORDER BY company_name LIMIT 15`,
  companySearchFilter: "(c.company_name ILIKE ? OR c.industry_name ILIKE ?)",
  whereClause: (conditions) => `WHERE ${conditions.join(" AND ")}`,
  findCompanyDetails: `SELECT id,company_name AS name,company_description AS description,website_url AS website,industry_name AS industry,headquarters_location AS headquarters,is_active AS active FROM companies WHERE id=?`,
  findCompanyByName:
    "SELECT id FROM companies WHERE lower(company_name)=lower(?)",
  insertCompany: `INSERT INTO companies(id,company_name,company_description,website_url,industry_name,headquarters_location,is_active,created_by_user_id)
     VALUES(?,?,?,?,?,?,?,?)`,
  findOtherCompanyByName:
    "SELECT id FROM companies WHERE lower(company_name)=lower(?) AND id<>?",
  updateCompany: `UPDATE companies SET company_name=?,company_description=?,website_url=?,industry_name=?,headquarters_location=?,is_active=?,updated_at=utc_now() WHERE id=?`,
  findUserByEmail: "SELECT id FROM users WHERE email=?",
  insertUser: `INSERT INTO users(id,email,password_hash,full_name,professional_headline,profile_location,open_to_work,is_admin,account_status,professional_skills,verified_badge,email_verified_at)
     VALUES(?,?,?,?,?,?,?,?,?,?,?,CASE WHEN ? THEN utc_now() ELSE NULL END)`,
  findUserById: "SELECT id FROM users WHERE id=?",
  findCompanyById: "SELECT id FROM companies WHERE id=?",
  insertWorkforceReport: `INSERT INTO workforce_reports(id,company_id,user_id,event_date,reported_roles_affected,reported_headcount,reported_hires,source_url,verification_status,verification_summary,verified_at,verified_by_user_id)
     VALUES(?,?,?,?,?,?,?,?,?,?,CASE WHEN ? THEN utc_now() ELSE NULL END,CASE WHEN ? THEN ?::uuid ELSE NULL END)`,
  listReportOptions: `${optionTree} ORDER BY c.display_position,c.category_label`,
  findReportOption: `${optionTree} WHERE c.id=?`,
  findOtherCategoryByKey:
    "SELECT id FROM report_categories WHERE category_key=? AND id<>?",
  upsertReportSubcategory: `INSERT INTO report_subcategories(id,category_id,subcategory_key,subcategory_label,display_position,is_active)
       VALUES(?,?,?,?,?,?)
       ON CONFLICT (id) DO UPDATE SET subcategory_key=EXCLUDED.subcategory_key,subcategory_label=EXCLUDED.subcategory_label,display_position=EXCLUDED.display_position,is_active=EXCLUDED.is_active,updated_at=utc_now()`,
  deleteRemovedSubcategories:
    "DELETE FROM report_subcategories WHERE category_id=? AND NOT (id = ANY(?::uuid[]))",
  nextCategoryPosition:
    "SELECT COALESCE(max(display_position),0)+1 AS next FROM report_categories",
  insertReportCategory: `INSERT INTO report_categories(id,category_key,category_label,category_description,category_icon,display_position,is_active)
       VALUES(?,?,?,?,?,?,?)`,
  findCategoryKey: "SELECT category_key FROM report_categories WHERE id=?",
  updateReportCategory: `UPDATE report_categories SET category_label=?,category_description=?,category_icon=?,is_active=?,updated_at=utc_now() WHERE id=?`,
  setCategoryPosition:
    "UPDATE report_categories SET display_position=? WHERE id=?",
  deleteReportCategory: "DELETE FROM report_categories WHERE id=?",
  listHashtags: `SELECT ${tagCols} FROM hashtag_catalog ORDER BY is_featured DESC,tag`,
  findHashtag: `SELECT ${tagCols} FROM hashtag_catalog WHERE tag=?`,
  findHashtagTag: "SELECT tag FROM hashtag_catalog WHERE tag=?",
  insertHashtag: `INSERT INTO hashtag_catalog(tag,display_name,emoji,icon_name,accent_color,tag_description,is_featured) VALUES(?,?,?,?,?,?,?)`,
  updateHashtag: `UPDATE hashtag_catalog SET display_name=?,emoji=?,icon_name=?,accent_color=?,tag_description=?,is_featured=?,updated_at=utc_now() WHERE tag=?`,
  deleteHashtag: "DELETE FROM hashtag_catalog WHERE tag=?",
};
