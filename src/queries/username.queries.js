export const usernameQueries = {
  findOtherUserByUsername:
    "SELECT id FROM users WHERE lower(username)=? AND id IS DISTINCT FROM ?",
};
