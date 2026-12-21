export function canSelfClock(user) {
  return user?.role === 'operator' && user.is_active !== false;
}
