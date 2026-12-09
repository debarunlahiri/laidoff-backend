export const privacyQueries = {
  findSettings: "SELECT * FROM user_privacy WHERE user_id=?",
  upsertSettings: (cols) =>
    `INSERT INTO user_privacy(user_id,${cols.join(",")}) VALUES(?${",?".repeat(cols.length)})
     ON CONFLICT (user_id) DO UPDATE SET ${cols.map((c) => `${c}=EXCLUDED.${c}`).join(",")},updated_at=utc_now()`,
  findAcceptedConnection:
    "SELECT 1 FROM connections WHERE participant_pair_key=? AND connection_status='accepted'",
};
