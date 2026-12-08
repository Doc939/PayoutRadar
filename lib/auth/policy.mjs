// Database roles are authoritative. Never grant admin by email or client claims.
export async function checkAdminSession(session, findProfile) {
  if (!session?.user?.id) throw new Error('Unauthorized');
  const expires = new Date(session.session?.expiresAt).getTime();
  if (!Number.isFinite(expires) || expires <= Date.now()) throw new Error('Unauthorized');
  const profile = await findProfile(session.user.id);
  if (!profile || profile.role !== 'admin') throw new Error('Forbidden');
  return { user: session.user, profile };
}
