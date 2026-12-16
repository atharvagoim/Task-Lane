// The user's own picture, or the default one. The address changes with each new picture, so it is never stale.
export default function Avatar({ user }) {
  if (user.avatarAt) return <img className="avatar" src={`/api/auth/me/avatar?v=${user.id}-${user.avatarAt}`} alt="" />;
  return (
    <svg className="avatar" viewBox="0 0 1254 1254" aria-hidden="true">
      <rect width="1254" height="1254" fill="#cfcfcf" />
      <circle cx="627" cy="577" r="235" fill="#fff" />
      <circle cx="627" cy="1281" r="413" fill="#fff" />
    </svg>
  );
}
